import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, AlertTriangle } from 'lucide-react';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, profile, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#48152F] border-2 border-[#E6BD48] flex items-center justify-center shadow-warm animate-pulse mb-4">
          <ShieldAlert className="w-8 h-8 text-[#E6BD48]" />
        </div>
        <h3 className="font-serif text-lg font-bold text-[#48152F]">Authenticating CUSAT Session...</h3>
        <p className="text-xs text-[#68612B] mt-1">Verifying university authorization</p>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 border border-amber-300 text-amber-700 flex items-center justify-center mb-4">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-serif font-bold text-[#48152F] mb-2">Supabase Configuration Required</h2>
        <p className="text-sm text-gray-600 mb-6">
          To connect UniSolve with your live CUSAT database, please set your Supabase environment variables in <code className="px-2 py-0.5 bg-gray-100 rounded text-rose-700 font-mono text-xs">.env</code>:
        </p>
        <div className="bg-[#171316] text-[#F5E8CF] text-left p-4 rounded-xl font-mono text-xs mb-6 overflow-x-auto">
          <p className="text-gray-400"># .env</p>
          <p>VITE_SUPABASE_URL=https://xyzcompany.supabase.co</p>
          <p>VITE_SUPABASE_ANON_KEY=eyJhbGciOi...</p>
        </div>
        <p className="text-xs text-gray-500">
          Once provided, refresh this page to begin logging in and filing real campus reports.
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && profile?.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto my-16 p-8 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-300 text-rose-700 flex items-center justify-center mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-serif font-bold text-[#48152F] mb-2">Administrator Access Required</h2>
        <p className="text-sm text-gray-600 mb-6">
          This section is strictly reserved for authorized CUSAT university administrators, estate officers, and department heads.
        </p>
        <div className="bg-[#FAF5EC] border border-[#E8DCC4] p-4 rounded-xl text-left text-xs text-[#38241F] mb-6">
          <p className="font-semibold text-[#48152F] mb-1">Signed in as:</p>
          <p className="font-mono text-gray-700">{user.email}</p>
          <p className="mt-1 text-gray-500">Assigned role: <span className="font-semibold capitalize text-[#C96735]">{profile?.role || 'student'}</span></p>
        </div>
        <a
          href="/dashboard"
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl font-semibold bg-[#48152F] text-white hover:bg-[#641B45] transition-colors text-sm"
        >
          Return to Student Dashboard
        </a>
      </div>
    );
  }

  return children;
}
