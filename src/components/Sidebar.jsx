import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutGrid, 
  PlusCircle, 
  FileText, 
  Building2, 
  Megaphone, 
  Settings, 
  LogOut, 
  ShieldAlert,
  Wrench,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAdmin, isStaff, signOut } = useAuth();

  const navItems = [
    { label: 'Overview', path: '/', icon: LayoutGrid },
    { label: 'Report Issue', path: '/report', icon: PlusCircle },
    { label: 'My Reports', path: '/my-reports', icon: FileText },
    { label: 'Announcements', path: '/announcements', icon: Megaphone },
    { label: 'Departments', path: '/departments', icon: Building2 },
    ...(isStaff ? [{ label: 'Staff Portal', path: '/staff', icon: Wrench }] : []),
    ...(isAdmin ? [{ label: 'Admin Console', path: '/admin', icon: ShieldAlert }] : []),
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const closeMobile = () => {
    if (setMobileOpen) setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          onClick={closeMobile}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sleek Dark Charcoal Rounded Sidebar */}
      <aside className={`
        fixed lg:static top-3 left-3 bottom-3 z-50
        w-[76px] lg:w-[84px] bg-[#171717] rounded-3xl lg:rounded-[28px]
        flex flex-col items-center justify-between py-6 select-none
        shadow-sidebar transition-transform duration-200 ease-in-out
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Top Wordmark Logo */}
        <div className="flex flex-col items-center gap-6 w-full">
          {/* Logo consists ONLY of the word "UniSolve" */}
          <div className="flex items-center justify-center px-2">
            <span className="font-heading font-extrabold text-[15px] tracking-tight text-white hover:opacity-90 transition-opacity">
              UniSolve
            </span>
          </div>

          {/* Close button for mobile drawer */}
          <button 
            onClick={closeMobile} 
            className="lg:hidden text-gray-400 hover:text-white p-1"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>

          {/* Navigation Icons Stack */}
          <nav className="flex flex-col items-center gap-3 w-full px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={closeMobile}
                  title={item.label}
                  className={`
                    relative group w-12 h-12 rounded-2xl flex items-center justify-center
                    transition-all duration-200
                    ${isActive 
                      ? 'bg-white text-[#171717] shadow-sm' 
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                    }
                  `}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />

                  {/* Tooltip on hover */}
                  <span className="hidden lg:group-hover:block absolute left-16 z-50 bg-[#171717] text-white text-xs font-medium py-1 px-2.5 rounded-lg whitespace-nowrap shadow-lg border border-white/10 pointer-events-none">
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions: Settings & Logout */}
        <div className="flex flex-col items-center gap-3 w-full px-2">
          <NavLink
            to="/settings"
            onClick={closeMobile}
            title="Settings"
            className={`
              relative group w-12 h-12 rounded-2xl flex items-center justify-center
              transition-all duration-200
              ${location.pathname === '/settings' 
                ? 'bg-white text-[#171717] shadow-sm' 
                : 'text-gray-400 hover:text-white hover:bg-white/10'
              }
            `}
          >
            <Settings size={20} strokeWidth={location.pathname === '/settings' ? 2.4 : 1.8} />
            <span className="hidden lg:group-hover:block absolute left-16 z-50 bg-[#171717] text-white text-xs font-medium py-1 px-2.5 rounded-lg whitespace-nowrap shadow-lg border border-white/10 pointer-events-none">
              Settings
            </span>
          </NavLink>

          <button
            onClick={handleSignOut}
            title="Sign Out"
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-gray-400 hover:text-[#D9828B] hover:bg-white/10 transition-colors cursor-pointer group relative"
          >
            <LogOut size={20} strokeWidth={1.8} />
            <span className="hidden lg:group-hover:block absolute left-16 z-50 bg-[#171717] text-white text-xs font-medium py-1 px-2.5 rounded-lg whitespace-nowrap shadow-lg border border-white/10 pointer-events-none">
              Sign Out
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
