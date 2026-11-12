import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import StatusBadge from '../components/StatusBadge';
import {
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ChevronRight,
  MapPin,
  Tag,
  Calendar,
  Layers,
  Sparkles,
  Loader2,
} from 'lucide-react';

export default function StudentDashboard() {
  const { user, profile, isConfigured } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });

  const loadStudentData = async () => {
    if (!user || !isConfigured) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('issues')
        .select(`
          id,
          report_number,
          title,
          category,
          location,
          status,
          created_at,
          assigned_department_id,
          departments:assigned_department_id (name)
        `)
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const items = data || [];
      setReports(items);

      const total = items.length;
      const resolved = items.filter((r) => r.status === 'resolved' || r.status === 'closed').length;
      const inProgress = items.filter((r) =>
        ['under_review', 'assigned', 'in_progress'].includes(r.status)
      ).length;
      const pending = items.filter((r) => r.status === 'pending').length;

      setStats({ total, resolved, inProgress, pending });
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentData();
  }, [user?.id, isConfigured]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#48152F] via-[#641B45] to-[#32152D] text-white p-6 sm:p-10 shadow-warm relative overflow-hidden border border-[#E6BD48]/30">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-[#E6BD48]/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6BD48]/20 text-[#E6BD48] text-xs font-semibold border border-[#E6BD48]/30">
              <Sparkles className="w-3.5 h-3.5" />
              CUSAT Student Portal
            </div>
            <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight">
              Welcome, {profile?.full_name || user?.email?.split('@')[0]}
            </h1>
            <p className="text-sm text-[#F5E8CF]/80 max-w-xl">
              Track the live resolution status of your submitted campus infrastructure, hostel, and academic reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/submit"
              className="px-5 py-3 rounded-2xl bg-[#C96735] hover:bg-[#b0572a] text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              Report New Issue
            </Link>
            <Link
              to="/my-reports"
              className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-all border border-white/20"
            >
              All My Reports
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Total Reports
            </span>
            <div className="p-2 rounded-xl bg-[#48152F]/10 text-[#48152F]">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-[#48152F]">{stats.total}</p>
          <p className="text-[11px] text-gray-500">Issues submitted by you</p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Pending Review
            </span>
            <div className="p-2 rounded-xl bg-[#D2A62E]/10 text-[#D2A62E]">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-[#D2A62E]">{stats.pending}</p>
          <p className="text-[11px] text-gray-500">Awaiting admin assessment</p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              In Resolution
            </span>
            <div className="p-2 rounded-xl bg-[#C96735]/10 text-[#C96735]">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-[#C96735]">{stats.inProgress}</p>
          <p className="text-[11px] text-gray-500">Assigned / In progress</p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Resolved Cases
            </span>
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-serif font-bold text-emerald-700">{stats.resolved}</p>
          <p className="text-[11px] text-gray-500">Completed & closed</p>
        </div>
      </div>

      {/* Recent Reports Section */}
      <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm overflow-hidden">
        <div className="p-6 border-b border-[#FAF5EC] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#48152F]">
              Recent Campus Submissions
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Live updates directly synchronized with Supabase database
            </p>
          </div>
          <Link
            to="/my-reports"
            className="text-xs font-bold text-[#C96735] hover:text-[#b0572a] flex items-center gap-1"
          >
            View All Reports <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#C96735]" />
            Loading your campus reports...
          </div>
        ) : reports.length === 0 ? (
          <div className="p-12 sm:p-16 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FAF5EC] border border-[#E8DCC4] flex items-center justify-center text-[#641B45]">
              <FileText className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#48152F]">No Issues Submitted Yet</h3>
            <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto">
              Notice a maintenance, electrical, hostel or hygiene issue on campus? Submit a report to initiate resolution.
            </p>
            <div className="pt-2">
              <Link
                to="/submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm bg-[#48152F] text-white hover:bg-[#641B45] transition-colors"
              >
                <PlusCircle className="w-4 h-4 text-[#E6BD48]" />
                Submit Your First Issue
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#FAF5EC]">
            {reports.slice(0, 5).map((item) => (
              <Link
                key={item.id}
                to={`/issues/${item.id}`}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF5EC]/40 transition-colors group"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#FAF5EC] text-[#48152F] border border-[#E8DCC4]">
                      {item.report_number}
                    </span>
                    <StatusBadge status={item.status} />
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Tag className="w-3 h-3 text-[#C96735]" />
                      {item.category}
                    </span>
                  </div>

                  <h3 className="font-semibold text-base text-[#171316] group-hover:text-[#641B45] transition-colors">
                    {item.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C96735]" />
                      {item.location}
                    </span>
                    {item.departments?.name && (
                      <span className="text-[#641B45] font-medium">
                        Dept: {item.departments.name}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(item.created_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-[#641B45] group-hover:translate-x-1 transition-transform self-end sm:self-center">
                  <span>Track Status</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
