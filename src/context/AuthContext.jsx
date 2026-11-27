import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { authService } from '../services/authService';

const AuthContext = createContext({
  user: null,
  profile: null,
  session: null,
  loading: true,
  role: 'student',
  isAdmin: false,
  isStaff: false,
  isStudent: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId, userMetadata = null) => {
    if (!userId) return null;
    try {
      const dbProfile = await authService.getProfile(userId);
      if (dbProfile) return dbProfile;

      // Fallback if table not queried or newly signed up: construct from auth user metadata
      return {
        id: userId,
        full_name: userMetadata?.full_name || 'Campus Member',
        email: userMetadata?.email || '',
        role: userMetadata?.role || 'student',
        department_id: userMetadata?.department_id || null,
      };
    } catch (err) {
      console.warn('Profile fetch note:', err);
      return null;
    }
  };

  useEffect(() => {
    let isMounted = true;

    // 1. Initial session load
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!isMounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        const prof = await fetchProfile(session.user.id, session.user.user_metadata);
        if (isMounted) setProfile(prof);
      }
      setLoading(false);
    });

    // 2. Auth state subscription
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        if (!isMounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        if (currentSession?.user) {
          const prof = await fetchProfile(currentSession.user.id, currentSession.user.user_metadata);
          if (isMounted) setProfile(prof);
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    const res = await authService.signIn(email, password);
    if (res?.user) {
      const prof = await fetchProfile(res.user.id, res.user.user_metadata);
      setProfile(prof);
    }
    return res;
  };

  const signUp = async (signupData) => {
    const res = await authService.signUp(signupData);
    if (res?.user) {
      setUser(res.user);
      if (res.session) setSession(res.session);
      const prof = await fetchProfile(res.user.id, res.user.user_metadata);
      setProfile(prof);
    }
    return res;
  };

  const signOut = async () => {
    await authService.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user?.id) {
      const prof = await fetchProfile(user.id, user.user_metadata);
      setProfile(prof);
    }
  };

  const role = profile?.role || user?.user_metadata?.role || 'student';
  const isAdmin = role === 'admin';
  const isStaff = role === 'staff';
  const isStudent = role === 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        role,
        isAdmin,
        isStaff,
        isStudent,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
