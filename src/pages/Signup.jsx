import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Building2, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { departmentService } from '../services/departmentService';

export default function Signup() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    departmentService.getDepartments().then((data) => {
      setDepartments(data || []);
      if (data && data.length > 0) setDepartmentId(data[0].id);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters in length.');
      return;
    }

    try {
      setLoading(true);
      await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        departmentId: role === 'staff' ? departmentId : null,
      });

      setSuccessMsg('Account created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } catch (err) {
      console.error('Sign up error:', err);
      setErrorMsg(err.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full crypto-dashboard-bg flex items-center justify-center p-4 sm:p-6 select-text">
      <div className="w-full max-w-md bg-white rounded-4xl shadow-workspace p-8 sm:p-10 space-y-6 border border-white">
        
        {/* Top Header: Wordmark Logo ONLY */}
        <div className="text-center space-y-2">
          <span className="font-heading font-extrabold text-3xl tracking-tight text-[#171717] block">
            UniSolve
          </span>
          <p className="text-xs text-unisolve-secondary">
            Create your campus portal account
          </p>
        </div>

        {/* Feedback Alerts */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 text-unisolve-error text-xs flex items-center gap-2 border border-red-100 animate-in fade-in">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-2xl bg-green-50 text-unisolve-success text-xs flex items-center gap-2 border border-green-100 animate-in fade-in">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Full Name *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
                <User size={16} />
              </div>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Maya Suresh"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Campus Email *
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
                placeholder="name@cusat.ac.in"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Password (min. 6 characters) *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
                <Lock size={16} />
              </div>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#171717] mb-1.5">
              Role
            </label>
            <div className="flex p-1 bg-unisolve-lightGrey rounded-2xl">
              <button
                type="button"
                onClick={() => setRole('student')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  role === 'student'
                    ? 'bg-white text-[#171717] shadow-xs'
                    : 'text-unisolve-secondary hover:text-[#171717]'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setRole('staff')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  role === 'staff'
                    ? 'bg-white text-[#171717] shadow-xs'
                    : 'text-unisolve-secondary hover:text-[#171717]'
                }`}
              >
                Campus Staff
              </button>
            </div>
          </div>

          {role === 'staff' && (
            <div>
              <label className="block text-xs font-bold text-[#171717] mb-1.5">
                Assigned Department *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
                  <Building2 size={16} />
                </div>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 rounded-2xl bg-[#171717] text-white font-heading font-bold text-xs sm:text-sm hover:bg-black transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Creating Account...' : 'Complete Registration'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Link to Login */}
        <div className="text-center pt-2 border-t border-gray-100">
          <p className="text-xs text-unisolve-secondary">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#171717] hover:underline">
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
