import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import {
  User,
  Mail,
  Shield,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  LogOut,
  Edit2,
  Save,
} from 'lucide-react';

export default function Profile() {
  const { user, profile, isAdmin, refreshProfile, logout } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !user) return;

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const { error: updErr } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim() })
        .eq('id', user.id);

      if (updErr) throw updErr;

      await refreshProfile();
      setSuccess('Profile name updated successfully.');
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating name:', err);
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#48152F]">
          User Profile & Credentials
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Manage your CUSAT portal identity and account settings.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 sm:p-10 space-y-8">
        {/* Profile Avatar & Primary Details */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-[#FAF5EC]">
          <div className="w-20 h-20 rounded-3xl bg-[#48152F] border-2 border-[#E6BD48] text-[#E6BD48] flex items-center justify-center font-serif font-bold text-3xl shadow-warm">
            {profile?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
          </div>

          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-2xl font-bold text-[#171316]">
                {profile?.full_name || 'Campus User'}
              </h2>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  isAdmin
                    ? 'bg-[#641B45] text-[#E6BD48] border border-[#E6BD48]/30'
                    : 'bg-[#D2A62E]/15 text-[#684c06] border border-[#D2A62E]/30'
                }`}
              >
                {isAdmin ? 'Administrator' : 'Student'}
              </span>
            </div>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Profile Details Form */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            {/* Full Name */}
            <div>
              <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Full Legal Name
              </label>
              {isEditing ? (
                <form onSubmit={handleUpdateName} className="flex gap-2">
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-sm bg-gray-50/50"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-2 rounded-xl bg-[#48152F] text-white font-bold text-xs hover:bg-[#641B45] flex items-center gap-1"
                  >
                    {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setFullName(profile?.full_name || '');
                    }}
                    className="px-3 py-2 rounded-xl border border-gray-300 text-gray-600 text-xs hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF5EC]/50 border border-[#E8DCC4]">
                  <span className="text-sm font-semibold text-gray-800">
                    {profile?.full_name || 'Not provided'}
                  </span>
                  <button
                    onClick={() => {
                      setFullName(profile?.full_name || '');
                      setIsEditing(true);
                    }}
                    className="text-xs text-[#C96735] hover:text-[#b0572a] font-semibold flex items-center gap-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
              )}
            </div>

            {/* Email (Read only) */}
            <div>
              <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Campus Email Address
              </label>
              <div className="p-3 rounded-xl bg-gray-100 border border-gray-200 text-sm text-gray-700 flex items-center justify-between">
                <span>{user?.email}</span>
                <Lock className="w-3.5 h-3.5 text-gray-400" />
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Authorized Role
              </label>
              <div className="p-3 rounded-xl bg-gray-100 border border-gray-200 text-sm capitalize text-gray-700">
                {profile?.role || 'Student'} (Fixed by University Policy)
              </div>
            </div>

            {/* Joined Date */}
            <div>
              <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Registration Date
              </label>
              <div className="p-3 rounded-xl bg-gray-100 border border-gray-200 text-sm text-gray-700">
                {profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString([], {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : 'Active Session'}
              </div>
            </div>
          </div>

          {/* Security Information Box */}
          <div className="p-5 rounded-2xl bg-[#FAF5EC] border border-[#E8DCC4] text-xs text-[#454516] space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#48152F]">
              <Shield className="w-4 h-4 text-[#C96735]" />
              Role-Based Access Control (RBAC) & Security Policy
            </div>
            <p className="leading-relaxed text-gray-700">
              UniSolve strictly verifies authorization via Supabase Row-Level Security policies. Student users cannot escalate roles to administrator. All status modifications and department assignments are permanently recorded in the university audit trail.
            </p>
          </div>

          {/* Logout Action */}
          <div className="pt-4 border-t border-[#FAF5EC] flex justify-end">
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out from Device
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
