import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Eye, 
  Plus, 
  Building2, 
  FolderOpen,
  Calendar,
  Megaphone,
  User,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';
import { departmentService } from '../services/departmentService';
import { announcementService } from '../services/announcementService';
import StatCard from '../components/StatCard';
import ReportDetailModal from '../components/ReportDetailModal';

const STATUS_BADGES = {
  pending: { label: 'Pending', bg: 'bg-[#FEECEC] text-[#D9828B]' },
  in_progress: { label: 'In Progress', bg: 'bg-[#FEF7EC] text-[#D8AE68]' },
  resolved: { label: 'Resolved', bg: 'bg-[#ECFDF3] text-[#78B99B]' },
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [issues, setIssues] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    resolutionRate: 0,
    byCategory: {}
  });
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  // Announcement modal
  const [showAnnounceModal, setShowAnnounceModal] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState('General');
  const [annUrgent, setAnnUrgent] = useState(false);
  const [postingAnn, setPostingAnn] = useState(false);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [allIssues, allDepts, allStats] = await Promise.all([
        issueService.getIssues({ limit: 100 }),
        departmentService.getDepartments(),
        issueService.getStats()
      ]);

      setIssues(allIssues || []);
      setDepartments(allDepts || []);
      setStats(allStats);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      await issueService.updateIssueStatus(issueId, newStatus, `Administrator marked ticket as ${newStatus}`, undefined, user);
      loadAdminData();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDepartmentChange = async (issueId, deptId) => {
    try {
      await issueService.updateIssueStatus(issueId, undefined, 'Assigned to new department', deptId, user);
      loadAdminData();
    } catch (err) {
      console.error('Failed to update department:', err);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    try {
      setPostingAnn(true);
      await announcementService.createAnnouncement({
        title: annTitle.trim(),
        content: annContent.trim(),
        category: annCategory,
        is_urgent: annUrgent,
        created_by: user?.id,
      });

      setShowAnnounceModal(false);
      setAnnTitle('');
      setAnnContent('');
    } catch (err) {
      console.error('Failed to post announcement:', err);
    } finally {
      setPostingAnn(false);
    }
  };

  const filteredIssues = issues.filter((i) => {
    const matchStatus = statusFilter === 'All' || i.status.toLowerCase() === statusFilter.toLowerCase().replace(' ', '_');
    const matchDept = deptFilter === 'All' || i.department_id === deptFilter;
    const matchSearch = !searchTerm.trim() ||
      i.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.report_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.location?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchDept && matchSearch;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1440px] mx-auto select-text">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
            Administrator Console
          </h1>
          <p className="text-xs sm:text-sm text-unisolve-secondary mt-1">
            Dispatch tickets, manage department assignments, and publish campus announcements.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAnnounceModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-white text-[#171717] border border-gray-200 text-xs sm:text-sm font-bold hover:bg-gray-50 transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Megaphone size={15} />
            <span>Broadcast Notice</span>
          </button>

          <button
            onClick={() => navigate('/report')}
            className="px-5 py-2.5 rounded-2xl bg-[#171717] text-white text-xs sm:text-sm font-bold hover:bg-black transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <Plus size={16} />
            <span>New Ticket</span>
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Issues"
          value={stats.total}
          badgeText="All Time"
          bg="bg-unisolve-blue"
          icon={FolderOpen}
        />
        <StatCard
          title="Pending Triage"
          value={stats.pending}
          badgeText="Requires Action"
          bg="bg-unisolve-lavender"
          icon={AlertCircle}
        />
        <StatCard
          title="In Progress"
          value={stats.inProgress}
          badgeText="Active Work"
          bg="bg-unisolve-yellow"
          icon={Clock}
        />
        <StatCard
          title="Resolved"
          value={stats.resolved}
          badgeText={`${stats.resolutionRate}% Rate`}
          bg="bg-unisolve-mint"
          icon={CheckCircle2}
        />
      </div>

      {/* Issues Management Table */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 space-y-5">
        {/* Filter controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
              <Search size={15} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by report ID, title, or location..."
              className="w-full pl-10 pr-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending Only</option>
              <option value="In Progress">In Progress Only</option>
              <option value="Resolved">Resolved Only</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        {filteredIssues.length === 0 ? (
          <div className="py-12 text-center text-xs text-unisolve-secondary">
            No issues match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-unisolve-lightGrey text-unisolve-secondary font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Ticket # & Title</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Reporter</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-xl text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredIssues.map((issue) => {
                  const statusInfo = STATUS_BADGES[issue.status] || STATUS_BADGES.pending;

                  return (
                    <tr key={issue.id} className="hover:bg-unisolve-lightGrey/40 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-[#171717]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-unisolve-secondary">
                            #{issue.report_number || issue.id.slice(0, 8)}
                          </span>
                          <span className="truncate max-w-[220px] block font-heading font-bold">
                            {issue.title}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-unisolve-secondary truncate max-w-[150px]">
                        {issue.location}
                      </td>

                      <td className="py-3.5 px-4 text-[#171717]">
                        {issue.profiles?.full_name || 'Student'}
                      </td>

                      {/* Department Assignment Dropdown */}
                      <td className="py-3.5 px-4">
                        <select
                          value={issue.department_id || ''}
                          onChange={(e) => handleDepartmentChange(issue.id, e.target.value)}
                          className="px-2 py-1 text-xs rounded-lg bg-unisolve-lightGrey border border-gray-200 text-[#171717] focus:outline-none"
                        >
                          <option value="">Unassigned</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>{d.name}</option>
                          ))}
                        </select>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-4">
                        <select
                          value={issue.status}
                          onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                          className={`px-2.5 py-1 text-xs font-bold rounded-lg border-none focus:outline-none ${statusInfo.bg}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedIssue(issue)}
                          className="p-1.5 rounded-lg text-unisolve-secondary hover:text-[#171717] hover:bg-gray-100 transition-colors cursor-pointer"
                          title="Inspect details"
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Broadcast Announcement Modal */}
      {showAnnounceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 border border-gray-100">
            <div>
              <h3 className="font-heading font-extrabold text-lg text-[#171717]">
                Broadcast Campus Notice
              </h3>
              <p className="text-xs text-unisolve-secondary">
                Publish a maintenance or safety alert to all campus members.
              </p>
            </div>

            <form onSubmit={handlePostAnnouncement} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g. Planned Power Interruption in Block B"
                  className="w-full px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">
                  Category
                </label>
                <select
                  value={annCategory}
                  onChange={(e) => setAnnCategory(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white"
                >
                  <option value="General">General Campus Notice</option>
                  <option value="Electricity">Electricity Interruption</option>
                  <option value="Water">Water Supply Notice</option>
                  <option value="Civil">Civil Work Advisory</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">
                  Content *
                </label>
                <textarea
                  rows={3}
                  required
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="Provide affected blocks, timeframes, and guidance..."
                  className="w-full p-3 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="urg"
                  checked={annUrgent}
                  onChange={(e) => setAnnUrgent(e.target.checked)}
                  className="w-4 h-4 rounded-md accent-[#171717]"
                />
                <label htmlFor="urg" className="text-xs font-semibold text-[#171717] cursor-pointer">
                  Mark as urgent high-priority notice
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowAnnounceModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-unisolve-secondary hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postingAnn}
                  className="px-5 py-2 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-black transition-colors"
                >
                  {postingAnn ? 'Publishing...' : 'Publish Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedIssue && (
        <ReportDetailModal
          report={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onRefresh={loadAdminData}
        />
      )}

    </div>
  );
}
