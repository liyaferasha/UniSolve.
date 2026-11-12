import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import {
  ShieldAlert,
  PlusCircle,
  LayoutDashboard,
  FileText,
  User,
  LogOut,
  Menu,
  X,
  Building2,
  SlidersHorizontal,
} from 'lucide-react';

export default function Navbar() {
  const { user, profile, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-[#48152F] text-[#F5E8CF] shadow-lg border-b border-[#641B45]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Campus Brand */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#641B45] to-[#32152D] border border-[#E6BD48]/40 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-6 h-6 text-[#E6BD48]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white group-hover:text-[#E6BD48] transition-colors">
                  UniSolve
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#E6BD48]/20 text-[#E6BD48] border border-[#E6BD48]/30">
                  CUSAT
                </span>
              </div>
              <p className="text-[11px] text-[#F5E8CF]/80 tracking-wide hidden sm:block">
                Campus Issue Resolution & Governance Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-3">
            {user ? (
              <>
                {!isAdmin ? (
                  <>
                    <Link
                      to="/dashboard"
                      className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        isActive('/dashboard')
                          ? 'bg-[#641B45] text-white shadow-inner'
                          : 'text-[#F5E8CF] hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#E6BD48]" />
                      Dashboard
                    </Link>

                    <Link
                      to="/submit"
                      className="px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 bg-[#C96735] text-white hover:bg-[#b0572a] shadow-sm hover:shadow"
                    >
                      <PlusCircle className="w-4 h-4" />
                      Report Issue
                    </Link>

                    <Link
                      to="/my-reports"
                      className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        isActive('/my-reports')
                          ? 'bg-[#641B45] text-white'
                          : 'text-[#F5E8CF] hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <FileText className="w-4 h-4 text-[#E6BD48]" />
                      My Reports
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/admin"
                      className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                        isActive('/admin')
                          ? 'bg-[#641B45] text-white shadow-inner'
                          : 'text-[#F5E8CF] hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <SlidersHorizontal className="w-4 h-4 text-[#E6BD48]" />
                      Admin Console
                    </Link>

                    <Link
                      to="/admin/departments"
                      className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        isActive('/admin/departments')
                          ? 'bg-[#641B45] text-white'
                          : 'text-[#F5E8CF] hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Building2 className="w-4 h-4 text-[#E6BD48]" />
                      Departments
                    </Link>
                  </>
                )}

                <div className="h-6 w-px bg-white/20 mx-1" />

                {/* Notifications */}
                <NotificationBell />

                {/* Profile & Logout */}
                <div className="flex items-center gap-2 pl-1">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#D2A62E] text-[#48152F] flex items-center justify-center font-bold text-xs uppercase shadow">
                      {profile?.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                    </div>
                    <div className="text-left hidden lg:block">
                      <p className="text-xs font-semibold text-white max-w-[120px] truncate">
                        {profile?.full_name || user.email}
                      </p>
                      <span className="text-[10px] inline-block font-medium px-1.5 rounded bg-[#641B45] text-[#E6BD48]">
                        {isAdmin ? 'Administrator' : 'Student'}
                      </span>
                    </div>
                  </Link>

                  <button
                    onClick={handleLogout}
                    title="Sign Out"
                    className="p-2 rounded-xl text-[#F5E8CF] hover:text-white hover:bg-rose-900/40 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-medium text-[#F5E8CF] hover:text-white hover:bg-white/10 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#E6BD48] text-[#48152F] hover:bg-[#d2a62e] shadow-md transition-all"
                >
                  Student Register
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile hamburger button */}
          <div className="flex md:hidden items-center gap-2">
            {user && <NotificationBell />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#F5E8CF] hover:text-white hover:bg-white/10"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#641B45] bg-[#32152D] px-4 pt-3 pb-6 space-y-2">
          {user ? (
            <>
              <div className="flex items-center gap-3 pb-3 mb-2 border-b border-white/10">
                <div className="w-10 h-10 rounded-full bg-[#D2A62E] text-[#48152F] flex items-center justify-center font-bold text-sm uppercase">
                  {profile?.full_name?.charAt(0) || user.email?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">{profile?.full_name || user.email}</p>
                  <p className="text-xs text-[#E6BD48] capitalize">{profile?.role || 'Student'}</p>
                </div>
              </div>

              {!isAdmin ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/10"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/submit"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-semibold bg-[#C96735] text-white"
                  >
                    Report Issue
                  </Link>
                  <Link
                    to="/my-reports"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/10"
                  >
                    My Reports
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-semibold bg-[#641B45] text-white"
                  >
                    Admin Console
                  </Link>
                  <Link
                    to="/admin/departments"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/10"
                  >
                    Departments
                  </Link>
                </>
              )}

              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-white/10"
              >
                Profile & Settings
              </Link>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-900/40"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="space-y-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center py-2.5 rounded-xl text-sm font-medium border border-white/20 text-white"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center py-2.5 rounded-xl text-sm font-semibold bg-[#E6BD48] text-[#48152F]"
              >
                Student Registration
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
