import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Lock, Mail, User, AlertCircle, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

export default function Register() {
  const { signUp, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const res = await signUp(email, password, fullName);

      // If Supabase has email confirmation disabled, user session is automatically ready
      if (res.session) {
        navigate('/dashboard');
      } else {
        // Confirmation email might be required
        setSuccess(true);
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Failed to complete registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Card Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#48152F] border-2 border-[#E6BD48] flex items-center justify-center shadow-warm mb-3">
            <GraduationCap className="w-8 h-8 text-[#E6BD48]" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#48152F]">
            Student Registration
          </h1>
          <p className="text-xs sm:text-sm text-[#68612B] mt-1">
            Join the UniSolve CUSAT student community
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 sm:p-8 space-y-6">
          {success ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="font-serif text-xl font-bold text-[#48152F]">
                Registration Initiated!
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Your student profile has been created for <strong className="text-[#32152D]">{email}</strong>. If email confirmation is enabled for your project, please verify your email before logging in.
              </p>
              <div className="pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm bg-[#48152F] text-white hover:bg-[#641B45] transition-colors"
                >
                  Proceed to Sign In <ArrowRight className="w-4 h-4 text-[#E6BD48]" />
                </Link>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">{error}</div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                    Full Legal Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                    Student / Campus Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@cusat.ac.in"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      required
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#FAF5EC] border border-[#E8DCC4] text-[11px] text-[#454516]">
                  <p>
                    <strong>Security Policy:</strong> Accounts registered via this portal are designated as student profiles. Administrative privileges are provisioned strictly via database administrators.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-[#E6BD48] text-[#48152F] hover:bg-[#d2a62e] focus:outline-none focus:ring-2 focus:ring-[#48152F] shadow-gold transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#48152F]" />
                      Registering Account...
                    </>
                  ) : (
                    <>
                      Complete Registration
                      <ArrowRight className="w-4 h-4 text-[#48152F]" />
                    </>
                  )}
                </button>
              </form>

              <div className="pt-4 border-t border-[#FAF5EC] text-center">
                <p className="text-xs text-gray-600">
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-[#48152F] hover:underline">
                    Sign in here
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
