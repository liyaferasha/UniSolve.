import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Bell, Menu, User, ChevronDown, LogOut, Shield, Wrench, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';

export default function Header({ onToggleSidebar, title = 'Overview', searchQuery, setSearchQuery }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, role, isAdmin, isStaff, signOut } = useAuth();
  
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const fetchNotifs = async () => {
    if (user?.id) {
      const data = await notificationService.getNotifications(user.id);
      setNotifications(data || []);
    }
  };

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 15000);
    return () => clearInterval(interval);
  }, [user?.id]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkAllRead = async () => {
    if (user?.id) {
      await notificationService.markAllAsRead(user.id);
      fetchNotifs();
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (location.pathname !== '/my-reports' && location.pathname !== '/admin') {
        navigate('/my-reports?q=' + encodeURIComponent(searchQuery || ''));
      }
    }
  };

  // User's actual display name
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
  const displayRole = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <header className="px-6 lg:px-8 py-5 flex items-center justify-between gap-4 select-none">
      {/* Left: Mobile Menu & Clean Heading */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl bg-unisolve-lightGrey text-[#171717] hover:bg-[#DCEBFA] transition-colors"
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="font-heading font-extrabold text-2xl lg:text-3xl text-[#171717] tracking-tight">
            {title}
          </h1>
          <p className="text-xs text-unisolve-secondary mt-0.5">
            Welcome back, <span className="font-semibold text-[#171717]">{displayName}</span>
          </p>
        </div>
      </div>

      {/* Right: Search, Notifications, User Avatar Pill */}
      <div className="flex items-center gap-3">
        {/* Minimal Search Bar (crypto style) */}
        <div className="relative hidden md:block w-48 lg:w-64">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
            <Search size={15} />
          </div>
          <input
            type="text"
            value={searchQuery || ''}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search issues, blocks..."
            className="w-full pl-9 pr-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717] placeholder:text-unisolve-secondary"
          />
        </div>

        {/* Notifications Icon Button */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="w-10 h-10 rounded-xl bg-unisolve-lightGrey hover:bg-[#DCEBFA] flex items-center justify-center text-[#171717] transition-colors relative cursor-pointer"
            aria-label="Notifications"
          >
            <Bell size={18} strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-unisolve-error ring-2 ring-white" />
            )}
          </button>

          {/* Notifications Dropdown */}
          {notifOpen && (
            <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden animate-in fade-in duration-150">
              <div className="p-4 bg-unisolve-lightGrey border-b border-gray-100 flex items-center justify-between">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-[#171717]">
                  Notifications ({unreadCount} new)
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs text-unisolve-accent hover:underline flex items-center gap-1 font-medium"
                  >
                    <CheckCheck size={14} />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs text-unisolve-secondary">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3.5 hover:bg-unisolve-lightGrey transition-colors ${
                        !n.is_read ? 'bg-[#DCEBFA]/30' : ''
                      }`}
                    >
                      <p className="font-heading font-bold text-xs text-[#171717]">
                        {n.title}
                      </p>
                      <p className="text-xs text-unisolve-secondary mt-0.5 leading-relaxed">
                        {n.message}
                      </p>
                      <span className="text-[10px] text-gray-400 mt-1 block">
                        {new Date(n.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill (inspired by reference "Zoia M. v") */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full bg-unisolve-lightGrey hover:bg-[#DCEBFA] transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-unisolve-accent text-white flex items-center justify-center font-bold text-xs">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div className="text-left hidden sm:block">
              <p className="font-heading font-bold text-xs text-[#171717] leading-tight max-w-[120px] truncate">
                {displayName}
              </p>
              <span className="text-[10px] text-unisolve-secondary leading-tight block">
                {displayRole}
              </span>
            </div>
            <ChevronDown size={14} className="text-unisolve-secondary ml-0.5" />
          </button>

          {/* User Dropdown Menu */}
          {profileMenuOpen && (
            <div className="absolute right-0 top-12 z-50 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-1.5 animate-in fade-in duration-150">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="font-bold text-xs text-[#171717] truncate">{displayName}</p>
                <p className="text-[11px] text-unisolve-secondary truncate">{user?.email}</p>
              </div>

              <button
                onClick={() => { setProfileMenuOpen(false); navigate('/settings'); }}
                className="w-full px-4 py-2 text-left text-xs text-[#171717] hover:bg-unisolve-lightGrey flex items-center gap-2"
              >
                <User size={14} className="text-unisolve-secondary" />
                <span>Account Profile</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => { setProfileMenuOpen(false); navigate('/admin'); }}
                  className="w-full px-4 py-2 text-left text-xs text-[#171717] hover:bg-unisolve-lightGrey flex items-center gap-2"
                >
                  <Shield size={14} className="text-unisolve-secondary" />
                  <span>Admin Console</span>
                </button>
              )}

              {isStaff && (
                <button
                  onClick={() => { setProfileMenuOpen(false); navigate('/staff'); }}
                  className="w-full px-4 py-2 text-left text-xs text-[#171717] hover:bg-unisolve-lightGrey flex items-center gap-2"
                >
                  <Wrench size={14} className="text-unisolve-secondary" />
                  <span>Staff Dashboard</span>
                </button>
              )}

              <div className="my-1 border-t border-gray-100" />

              <button
                onClick={() => { setProfileMenuOpen(false); signOut(); navigate('/login'); }}
                className="w-full px-4 py-2 text-left text-xs text-unisolve-error hover:bg-red-50 flex items-center gap-2 font-medium"
              >
                <LogOut size={14} />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
