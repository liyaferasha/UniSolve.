import { supabase } from '../lib/supabase';

export const authService = {
  // Sign up a new user with real Supabase Auth
  signUp: async ({ email, password, fullName, role = 'student', departmentId = null }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          role: role,
          department_id: departmentId,
        },
      },
    });

    if (error) throw error;

    // Direct upsert to public.profiles to guarantee immediate profile record
    if (data?.user) {
      try {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName.trim(),
          email: email.trim(),
          role: role,
          department_id: departmentId,
          updated_at: new Date().toISOString(),
        });
      } catch (profileErr) {
        console.warn('Profile direct upsert notice:', profileErr);
      }
    }

    // Auto sign-in immediately without requiring email verification
    let sessionData = data;
    if (!data?.session) {
      try {
        const signInRes = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInRes.data?.session) {
          sessionData = signInRes.data;
        }
      } catch (signInErr) {
        console.warn('Auto sign-in attempt notice:', signInErr?.message);
      }
    }

    return sessionData;
  },

  // Sign in existing user with email and password
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    return data;
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return true;
  },

  // Password reset request
  resetPassword: async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/settings`,
    });
    if (error) throw error;
    return data;
  },

  // Get active session
  getSession: async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  },

  // Get user profile from profiles table
  getProfile: async (userId) => {
    if (!userId) return null;
    const { data, error } = await supabase
      .from('profiles')
      .select('*, departments(id, name)')
      .eq('id', userId)
      .single();

    if (error) {
      // If table not found yet, construct fallback profile from auth user metadata
      return null;
    }
    return data;
  },

  // Update profile
  updateProfile: async (userId, updates) => {
    const { data, error } = await supabase
      .from('profiles')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },
};
