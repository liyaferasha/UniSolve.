import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

import Dashboard from './pages/Dashboard';
import ReportIssue from './pages/ReportIssue';
import MyReports from './pages/MyReports';
import Departments from './pages/Departments';
import Announcements from './pages/Announcements';
import Settings from './pages/Settings';
import AdminDashboard from './pages/AdminDashboard';
import StaffDashboard from './pages/StaffDashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

  // Determine current page title
  const getPageTitle = (pathname) => {
    switch (pathname) {
      case '/': return 'Overview';
      case '/report': return 'Report an Issue';
      case '/my-reports': return 'My Reports';
      case '/departments': return 'Departments';
      case '/announcements': return 'Announcements';
      case '/settings': return 'Settings';
      case '/admin': return 'Admin Console';
      case '/staff': return 'Staff Operations';
      default: return 'Overview';
    }
  };

  return (
    <div className="crypto-dashboard-bg min-h-screen w-full flex items-center justify-center p-2 sm:p-4 md:p-6 lg:p-8 select-text">
      
      {/* Central White Dashboard Workspace (with soft rounded corners & subtle shadow) */}
      <div className="w-full max-w-[1520px] min-h-[92vh] max-h-[96vh] bg-white rounded-3xl lg:rounded-[36px] shadow-workspace flex overflow-hidden border border-white relative p-2 sm:p-3 lg:p-3.5 gap-2 lg:gap-3">
        
        {/* Sleek Dark Charcoal Rounded Sidebar */}
        <Sidebar 
          mobileOpen={sidebarOpen} 
          setMobileOpen={setSidebarOpen} 
        />

        {/* Main Content Workspace */}
        <div className="flex-1 flex flex-col min-w-0 bg-white rounded-2xl lg:rounded-3xl overflow-hidden">
          
          {/* Top Navigation */}
          <Header 
            onToggleSidebar={() => setSidebarOpen(true)}
            title={getPageTitle(location.pathname)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />

          {/* Scrollable Content Body */}
          <main className="flex-1 overflow-y-auto bg-white">
            <Routes>
              <Route path="/" element={<Dashboard searchQuery={searchQuery} />} />
              <Route path="/report" element={<ReportIssue />} />
              <Route path="/my-reports" element={<MyReports />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/announcements" element={<Announcements />} />
              <Route path="/settings" element={<Settings />} />
              
              {/* Staff Portal */}
              <Route 
                path="/staff" 
                element={
                  <ProtectedRoute allowedRoles={['staff', 'admin']}>
                    <StaffDashboard />
                  </ProtectedRoute>
                } 
              />

              {/* Admin Console */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
