import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();

  const [roleTab, setRoleTab] = useState('student'); // 'student' | 'staff' | 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your campus email and password.');
      return;
    }

    try {
      setLoading(true);
      await signIn(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Sign in error:', err);
      setErrorMsg(err.message || 'Invalid email or password. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setErrorMsg('Please enter your email above to receive a password reset link.');
      return;
    }
    try {
      setLoading(true);
      await authService.resetPassword(email);
      setResetSent(true);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full crypto-dashboard-bg flex items-center justify-center p-4 sm:p-6 select-text">
      <div className="w-full max-w-md bg-white rounded-4xl shadow-workspace p-8 sm:p-10 space-y-7 border border-white">
        
        {/* Top Header: Wordmark Logo ONLY */}
        <div className="text-center space-y-2">
          <span className="font-heading font-extrabold text-3xl tracking-tight text-[#171717] block">
            UniSolve
          </span>
          <p className="text-xs text-unisolve-secondary">
            Campus Issue Reporting & Resolution Platform
          </p>
        </div>

        {/* Role Tabs */}
        <div className="flex p-1 bg-unisolve-lightGrey rounded-2xl">
          <button
            type="button"
            onClick={() => { setRoleTab('student'); setErrorMsg(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              roleTab === 'student'
                ? 'bg-white text-[#171717] shadow-xs'
                : 'text-unisolve-secondary hover:text-[#171717]'
            }`}
          >
            Student
          </button>
          <button
            type="button"
            onClick={() => { setRoleTab('staff'); setErrorMsg(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              roleTab === 'staff'
                ? 'bg-white text-[#171717] shadow-xs'
                : 'text-unisolve-secondary hover:text-[#171717]'
            }`}
          >
            Staff
          </button>
          <button
            type="button"
            onClick={() => { setRoleTab('admin'); setErrorMsg(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              roleTab === 'admin'
                ? 'bg-white text-[#171717] shadow-xs'
                : 'text-unisolve-secondary hover:text-[#171717]'
            }`}
          >
            Administrator
          </button>
        </div>

        {/* Feedback Alerts */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 text-unisolve-error text-xs flex items-center gap-2 border border-red-100 animate-in fade-in">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {resetSent && (
          <div className="p-3.5 rounded-2xl bg-green-50 text-unisolve-success text-xs flex items-center gap-2 border border-green-100 animate-in fade-in">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>Password reset email dispatched to {email}.</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              {roleTab === 'student' ? 'Student Email' : roleTab === 'staff' ? 'Staff Email' : 'Administrator Email'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
                <Mail size={16} />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={roleTab === 'student' ? 'student@cusat.ac.in' : 'staff@cusat.ac.in'}
                className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-[#171717]">
                Password
              </label>
              <button
                type="button"
                onClick={handleResetPassword}
                className="text-[11px] text-unisolve-accent hover:underline font-medium"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
                <Lock size={16} />
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 rounded-2xl bg-[#171717] text-white font-heading font-bold text-xs sm:text-sm hover:bg-black transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Authenticating...' : `Sign In as ${roleTab.charAt(0).toUpperCase() + roleTab.slice(1)}`}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Link to Signup */}
        <div className="text-center pt-2 border-t border-gray-100">
          <p className="text-xs text-unisolve-secondary">
            Don't have an account yet?{' '}
            <Link to="/signup" className="font-bold text-[#171717] hover:underline">
              Register here
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
