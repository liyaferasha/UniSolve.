import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import StatusBadge from '../components/StatusBadge';
import {
  SlidersHorizontal,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building,
  User,
  MapPin,
  Tag,
  Calendar,
  ExternalLink,
  ChevronRight,
  Download,
  Send,
  Loader2,
  Layers,
  X,
  MessageSquare,
} from 'lucide-react';

export default function AdminDashboard() {
  const { user, profile, isConfigured } = useAuth();
  const [issues, setIssues] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Quick action modal
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [modalStatus, setModalStatus] = useState('');
  const [modalDeptId, setModalDeptId] = useState('');
  const [modalRemarks, setModalRemarks] = useState('');
  const [modalSubmitting, setModalSubmitting] = useState(false);

  const fetchData = async () => {
    if (!isConfigured) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch all campus issues with joined student and department
      const { data: issuesData, error: issuesErr } = await supabase
        .from('issues')
        .select(`
          id,
          report_number,
          title,
          description,
          category,
          location,
          image_url,
          status,
          created_at,
          updated_at,
          assigned_department_id,
          student_id,
          departments:assigned_department_id (id, name),
          student:student_id (id, full_name, email)
        `)
        .order('created_at', { ascending: false });

      if (issuesErr) throw issuesErr;
      setIssues(issuesData || []);

      // Fetch departments
      const { data: deptData, error: deptErr } = await supabase
        .from('departments')
        .select('*')
        .order('name');

      if (deptErr) console.warn('Error fetching departments:', deptErr);
      setDepartments(deptData || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isConfigured]);

  // Derived filter
  const filteredIssues = issues.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      item.title?.toLowerCase().includes(q) ||
      item.report_number?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q) ||
      item.student?.full_name?.toLowerCase().includes(q) ||
      item.student?.email?.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'all' || item.status.toLowerCase() === statusFilter.toLowerCase();

    const matchesDept =
      deptFilter === 'all' || item.assigned_department_id === deptFilter;

    const matchesCat =
      categoryFilter === 'all' || item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesDept && matchesCat;
  });

  // Calculate statistics
  const totalCount = issues.length;
  const pendingCount = issues.filter((i) => i.status === 'pending').length;
  const inProgressCount = issues.filter((i) =>
    ['under_review', 'assigned', 'in_progress'].includes(i.status)
  ).length;
  const resolvedCount = issues.filter((i) =>
    ['resolved', 'closed'].includes(i.status)
  ).length;

  const openQuickModal = (issue) => {
    setSelectedIssue(issue);
    setModalStatus(issue.status);
    setModalDeptId(issue.assigned_department_id || '');
    setModalRemarks('');
  };

  const closeQuickModal = () => {
    setSelectedIssue(null);
    setModalRemarks('');
  };

  const handleQuickUpdate = async (e) => {
    e.preventDefault();
    if (!selectedIssue) return;

    try {
      setModalSubmitting(true);

      const statusChanged = modalStatus !== selectedIssue.status;
      const deptChanged = modalDeptId !== (selectedIssue.assigned_department_id || '');

      // Update issue table
      const { error: updErr } = await supabase
        .from('issues')
        .update({
          status: modalStatus,
          assigned_department_id: modalDeptId || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedIssue.id);

      if (updErr) throw updErr;

      // Add to issue_updates audit log
      await supabase.from('issue_updates').insert({
        issue_id: selectedIssue.id,
        previous_status: selectedIssue.status,
        new_status: modalStatus,
        remarks: modalRemarks.trim() || `Status updated to ${modalStatus.replace('_', ' ')}`,
        updated_by: user.id,
      });

      // Notify the student
      await supabase.from('notifications').insert({
        user_id: selectedIssue.student_id,
        issue_id: selectedIssue.id,
        title: `Status Update: ${selectedIssue.report_number}`,
        message: modalRemarks.trim()
          ? `Admin remark: "${modalRemarks.trim()}" (Status: ${modalStatus.replace('_', ' ').toUpperCase()})`
          : `Your report status was changed to ${modalStatus.replace('_', ' ').toUpperCase()}.`,
      });

      closeQuickModal();
      await fetchData();
    } catch (err) {
      console.error('Quick update failed:', err);
      alert('Failed to update issue: ' + err.message);
    } finally {
      setModalSubmitting(false);
    }
  };

  const exportCSV = () => {
    if (issues.length === 0) return;
    const headers = ['Report Number', 'Title', 'Category', 'Location', 'Status', 'Department', 'Student', 'Created At'];
    const rows = filteredIssues.map((i) => [
      `"${i.report_number}"`,
      `"${i.title?.replace(/"/g, '""')}"`,
      `"${i.category}"`,
      `"${i.location}"`,
      `"${i.status}"`,
      `"${i.departments?.name || 'Unassigned'}"`,
      `"${i.student?.full_name || i.student?.email || 'Unknown'}"`,
      `"${new Date(i.created_at).toISOString()}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CUSAT_UniSolve_Reports_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#641B45]/15 text-[#641B45] text-xs font-semibold mb-2">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            CUSAT Estate & Maintenance Command
          </div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#48152F]">
            Administrator Console
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Review all registered campus issues, assign specialized departments, and provide audit updates.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8DCC4] bg-white text-xs font-semibold text-[#48152F] hover:bg-gray-50 shadow-sm"
          >
            <Download className="w-4 h-4 text-[#C96735]" /> Export CSV
          </button>
          <Link
            to="/admin/departments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#48152F] hover:bg-[#641B45] text-white text-xs font-bold shadow-md transition-colors"
          >
            <Building className="w-4 h-4 text-[#E6BD48]" /> Manage Departments
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">All Reports</span>
            <Layers className="w-4 h-4 text-[#48152F]" />
          </div>
          <p className="text-3xl font-serif font-bold text-[#48152F]">{totalCount}</p>
          <p className="text-[11px] text-gray-400">Across all campus cells</p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Pending Review</span>
            <Clock className="w-4 h-4 text-[#D2A62E]" />
          </div>
          <p className="text-3xl font-serif font-bold text-[#D2A62E]">{pendingCount}</p>
          <p className="text-[11px] text-gray-400">Requires triage/department</p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">In Resolution</span>
            <AlertTriangle className="w-4 h-4 text-[#C96735]" />
          </div>
          <p className="text-3xl font-serif font-bold text-[#C96735]">{inProgressCount}</p>
          <p className="text-[11px] text-gray-400">Active maintenance jobs</p>
        </div>

        <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Resolved Cases</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-3xl font-serif font-bold text-emerald-700">{resolvedCount}</p>
          <p className="text-[11px] text-gray-400">Verified & closed</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
          <div className="sm:col-span-4 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, student, report #, or location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] text-xs sm:text-sm bg-gray-50/50"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs sm:text-sm bg-gray-50/50"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="under_review">Under Review</option>
              <option value="assigned">Department Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs sm:text-sm bg-gray-50/50"
            >
              <option value="all">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setDeptFilter('all');
                setCategoryFilter('all');
              }}
              className="w-full py-2.5 rounded-xl border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-gray-600"
            >
              Reset Filters
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-[#FAF5EC]">
          <span>
            Showing <strong className="text-[#48152F]">{filteredIssues.length}</strong> of {issues.length} campus reports
          </span>
        </div>
      </div>

      {/* Issues Table */}
      <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-sm text-gray-500 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-[#C96735]" />
            Loading all campus reports...
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="p-16 text-center text-sm text-gray-500">
            No campus issues matched the current search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF5EC] border-b border-[#E8DCC4] text-[#48152F] uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-4 px-6">Ref & Title</th>
                  <th className="py-4 px-4">Student</th>
                  <th className="py-4 px-4">Location & Category</th>
                  <th className="py-4 px-4">Department</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Date</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#FAF5EC]">
                {filteredIssues.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF5EC]/30 transition-colors">
                    {/* Ref & Title */}
                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FAF5EC] text-[#48152F] border border-[#E8DCC4]">
                          {item.report_number}
                        </span>
                        <Link
                          to={`/issues/${item.id}`}
                          className="block font-semibold text-sm text-[#171316] hover:text-[#641B45] transition-colors max-w-xs truncate"
                        >
                          {item.title}
                        </Link>
                      </div>
                    </td>

                    {/* Student */}
                    <td className="py-4 px-4">
                      <p className="font-semibold text-gray-800">
                        {item.student?.full_name || 'Student'}
                      </p>
                      <p className="text-[11px] text-gray-400 max-w-[140px] truncate">
                        {item.student?.email}
                      </p>
                    </td>

                    {/* Location & Category */}
                    <td className="py-4 px-4">
                      <div className="space-y-1">
                        <p className="text-gray-700 font-medium flex items-center gap-1 max-w-[180px] truncate">
                          <MapPin className="w-3 h-3 text-[#C96735] flex-shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </p>
                        <p className="text-[11px] text-gray-400 flex items-center gap-1 max-w-[180px] truncate">
                          <Tag className="w-3 h-3 text-gray-400 flex-shrink-0" />
                          <span className="truncate">{item.category}</span>
                        </p>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="py-4 px-4">
                      {item.departments?.name ? (
                        <span className="font-medium text-[#641B45] bg-[#641B45]/10 px-2 py-1 rounded-md text-[11px]">
                          {item.departments.name}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Unassigned</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      <StatusBadge status={item.status} size="sm" />
                    </td>

                    {/* Date */}
                    <td className="py-4 px-4 text-gray-400 text-[11px] whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openQuickModal(item)}
                          className="px-3 py-1.5 rounded-lg bg-[#FAF5EC] hover:bg-[#F5E8CF] text-[#48152F] font-bold border border-[#E8DCC4] transition-colors"
                        >
                          Triage / Update
                        </button>
                        <Link
                          to={`/issues/${item.id}`}
                          title="Open Full Details"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-[#48152F] hover:bg-gray-100"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Action Modal */}
      {selectedIssue && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-[#FAF5EC] pb-3">
              <div>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FAF5EC] text-[#48152F] border border-[#E8DCC4]">
                  {selectedIssue.report_number}
                </span>
                <h3 className="font-serif font-bold text-lg text-[#48152F] mt-1 line-clamp-1">
                  {selectedIssue.title}
                </h3>
              </div>
              <button
                onClick={closeQuickModal}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickUpdate} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1">
                  Change Issue Status
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm font-medium bg-gray-50/50"
                >
                  <option value="pending">Pending Review</option>
                  <option value="under_review">Under Review</option>
                  <option value="assigned">Department Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Mark as Resolved</option>
                  <option value="closed">Close Report</option>
                  <option value="rejected">Reject Report</option>
                </select>
              </div>

              <div>
                <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1">
                  Assign Campus Department
                </label>
                <select
                  value={modalDeptId}
                  onChange={(e) => setModalDeptId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm font-medium bg-gray-50/50"
                >
                  <option value="">-- No Department Assigned --</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1">
                  Administrative Remark
                </label>
                <textarea
                  rows={3}
                  value={modalRemarks}
                  onChange={(e) => setModalRemarks(e.target.value)}
                  placeholder="Notes explaining this action to the student..."
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm bg-gray-50/50 resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#FAF5EC]">
                <button
                  type="button"
                  onClick={closeQuickModal}
                  className="px-4 py-2 rounded-xl border border-gray-300 text-gray-600 font-semibold text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="px-6 py-2 rounded-xl bg-[#48152F] text-white font-bold text-xs hover:bg-[#641B45] shadow flex items-center gap-1.5 disabled:opacity-50"
                >
                  {modalSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E6BD48]" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5 text-[#E6BD48]" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
