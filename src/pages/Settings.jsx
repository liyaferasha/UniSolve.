import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Shield, 
  Building2, 
  Save, 
  Lock, 
  LogOut, 
  CheckCircle2, 
  AlertCircle,
  Database,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function Settings() {
  const navigate = useNavigate();
  const { user, profile, role, refreshProfile, signOut } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || user?.user_metadata?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user?.id) return;

    try {
      setSaving(true);
      await authService.updateProfile(user.id, {
        full_name: fullName.trim(),
        phone: phone.trim() || null,
      });
      await refreshProfile();
      setMsg('Profile updated successfully.');
      setTimeout(() => setMsg(''), 2500);
    } catch (error) {
      setErr(error.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;
    try {
      await authService.resetPassword(user.email);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 4000);
    } catch (error) {
      setErr(error.message || 'Failed to send password reset link.');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-7 select-text">
      
      {/* Header */}
      <div>
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
          Account Settings
        </h1>
        <p className="text-xs sm:text-sm text-unisolve-secondary mt-1">
          Manage your personal profile, credentials, and campus preferences.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl bg-green-50 text-unisolve-success text-xs font-semibold flex items-center gap-2 border border-green-100">
          <CheckCircle2 size={16} />
          <span>{msg}</span>
        </div>
      )}

      {err && (
        <div className="p-4 rounded-2xl bg-red-50 text-unisolve-error text-xs font-semibold flex items-center gap-2 border border-red-100">
          <AlertCircle size={16} />
          <span>{err}</span>
        </div>
      )}

      {resetSent && (
        <div className="p-4 rounded-2xl bg-blue-50 text-unisolve-accent text-xs font-semibold flex items-center gap-2 border border-blue-100">
          <CheckCircle2 size={16} />
          <span>Password reset instructions dispatched to your email.</span>
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-gray-100 space-y-5">
        <h3 className="font-heading font-bold text-base text-[#171717] pb-3 border-b border-gray-100">
          Personal Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Campus Email
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-4 py-2.5 text-xs font-medium bg-gray-100 rounded-xl text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Role
            </label>
            <div className="px-4 py-2.5 text-xs font-bold bg-unisolve-lightGrey rounded-xl capitalize text-[#171717]">
              {role}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98470 00000"
              className="w-full px-4 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-2xl bg-[#171717] text-white text-xs font-bold hover:bg-black transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save size={14} />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>

      {/* Security & Password */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-gray-100 space-y-4">
        <h3 className="font-heading font-bold text-base text-[#171717] pb-3 border-b border-gray-100">
          Security & Access
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-heading font-bold text-xs text-[#171717]">
              Change Password
            </p>
            <p className="text-xs text-unisolve-secondary mt-0.5">
              Send a secure password reset link to your registered email.
            </p>
          </div>

          <button
            onClick={handlePasswordReset}
            className="px-4 py-2 rounded-xl bg-unisolve-lightGrey text-xs font-bold text-[#171717] hover:bg-gray-200 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Lock size={14} />
            <span>Reset Password</span>
          </button>
        </div>
      </div>

      {/* Supabase Database Connection & Migration Guide */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-card border border-gray-100 space-y-3">
        <div className="flex items-center gap-2">
          <Database size={18} className="text-unisolve-accent" />
          <h3 className="font-heading font-bold text-base text-[#171717]">
            Supabase Project Integration
          </h3>
        </div>

        <p className="text-xs text-unisolve-secondary leading-relaxed">
          UniSolve is integrated with your real Supabase project:
          <code className="mx-1 px-2 py-0.5 rounded bg-unisolve-lightGrey text-[#171717] font-mono text-[11px]">
            wbekiwlmhfeitefxeauz.supabase.co
          </code>
        </p>

        <div className="p-3.5 rounded-2xl bg-unisolve-lightGrey/70 text-xs text-unisolve-secondary space-y-1">
          <p className="font-bold text-[#171717]">Need to execute database tables?</p>
          <p>
            Run the SQL migration script in{' '}
            <code className="text-[#171717] font-bold">supabase/migrations/20261114000000_complete_platform_schema.sql</code>{' '}
            in your Supabase SQL Editor.
          </p>
        </div>
      </div>

      {/* Sign Out Card */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 flex items-center justify-between">
        <div>
          <p className="font-heading font-bold text-xs text-[#171717]">
            Sign Out of Session
          </p>
          <p className="text-xs text-unisolve-secondary mt-0.5">
            Safely end your session on this device.
          </p>
        </div>

        <button
          onClick={handleSignOut}
          className="px-4 py-2 rounded-xl bg-red-50 text-unisolve-error hover:bg-red-100 transition-colors text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>

    </div>
  );
}
