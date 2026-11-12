import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Lock, Mail, AlertCircle, ArrowRight, Loader2, Info } from 'lucide-react';

export default function Login() {
  const { login, isConfigured } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please provide both your campus email and password.');
      return;
    }

    try {
      setLoading(true);
      const res = await login(email, password);
      // Determine destination based on user profile if available, or default to dashboard
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Failed to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#48152F] border-2 border-[#E6BD48] flex items-center justify-center shadow-warm mb-3">
            <ShieldCheck className="w-8 h-8 text-[#E6BD48]" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#48152F]">
            Sign In to UniSolve
          </h1>
          <p className="text-xs sm:text-sm text-[#68612B] mt-1">
            Cochin University of Science and Technology
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 sm:p-8 space-y-6">
          {!isConfigured && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-3">
              <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold">Supabase Credentials Needed</p>
                <p className="mt-0.5">Please add your Supabase URL & anon key into <code className="font-mono bg-amber-100 px-1 py-0.5 rounded">.env</code> to connect real live authentication.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
              <div className="flex-1">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Campus Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@cusat.ac.in"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F]">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#48152F] text-white hover:bg-[#641B45] focus:outline-none focus:ring-2 focus:ring-[#E6BD48] shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#E6BD48]" />
                  Verifying CUSAT Account...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4 text-[#E6BD48]" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-[#FAF5EC] text-center space-y-3">
            <p className="text-xs text-gray-600">
              New student at CUSAT?{' '}
              <Link to="/register" className="font-semibold text-[#C96735] hover:underline">
                Create a student account
              </Link>
            </p>

            <div className="p-3 rounded-xl bg-[#FAF5EC] text-left text-[11px] text-[#454516] border border-[#E8DCC4]/60">
              <p className="font-semibold text-[#48152F]">Note for Campus Administrators:</p>
              <p className="text-gray-600 mt-0.5">
                Admin roles are assigned through the university database authority. Sign in using your registered administrative credentials to access the Admin Console.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
