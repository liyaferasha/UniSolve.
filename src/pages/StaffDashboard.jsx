import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Eye, 
  Building2, 
  FolderOpen,
  Calendar
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';
import StatCard from '../components/StatCard';
import ReportDetailModal from '../components/ReportDetailModal';

const STATUS_BADGES = {
  pending: { label: 'Pending', bg: 'bg-[#FEECEC] text-[#D9828B]' },
  in_progress: { label: 'In Progress', bg: 'bg-[#FEF7EC] text-[#D8AE68]' },
  resolved: { label: 'Resolved', bg: 'bg-[#ECFDF3] text-[#78B99B]' },
};

export default function StaffDashboard() {
  const { user, profile } = useAuth();

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const deptId = profile?.department_id;
  const deptName = profile?.departments?.name || 'Assigned Department';

  const loadStaffData = async () => {
    try {
      setLoading(true);
      const data = await issueService.getIssues({ departmentId: deptId || null, limit: 100 });
      setIssues(data || []);
    } catch (err) {
      console.error('Failed to load staff issues:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaffData();
  }, [deptId]);

  const total = issues.length;
  const pending = issues.filter(i => i.status === 'pending').length;
  const inProgress = issues.filter(i => i.status === 'in_progress').length;
  const resolved = issues.filter(i => ['resolved', 'closed'].includes(i.status)).length;

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      await issueService.updateIssueStatus(issueId, newStatus, `Staff updated status to ${newStatus}`, undefined, user);
      loadStaffData();
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const filteredIssues = issues.filter((i) => {
    const matchStatus = statusFilter === 'All' || i.status.toLowerCase() === statusFilter.toLowerCase().replace(' ', '_');
    const matchSearch = !searchTerm.trim() ||
      i.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.report_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      i.location?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1440px] mx-auto select-text">
      
      {/* Top Header */}
      <div>
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
          Staff Operations Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-unisolve-secondary mt-1">
          {deptName} • Assigned field maintenance tickets and progress logging.
        </p>
      </div>

      {/* Department Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Assigned"
          value={total}
          badgeText="Department"
          bg="bg-unisolve-blue"
          icon={FolderOpen}
        />
        <StatCard
          title="Pending Action"
          value={pending}
          badgeText="Needs Review"
          bg="bg-unisolve-lavender"
          icon={AlertCircle}
        />
        <StatCard
          title="In Progress"
          value={inProgress}
          badgeText="Active Repair"
          bg="bg-unisolve-yellow"
          icon={Clock}
        />
        <StatCard
          title="Resolved"
          value={resolved}
          badgeText="Completed"
          bg="bg-unisolve-mint"
          icon={CheckCircle2}
        />
      </div>

      {/* Issues Table */}
      <div className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 space-y-5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={15} className="absolute inset-y-0 left-3.5 my-auto text-unisolve-secondary" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search assigned tickets..."
              className="w-full pl-10 pr-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white text-[#171717]"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="py-12 text-center text-xs text-unisolve-secondary">
            No issues currently assigned matching your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-unisolve-lightGrey text-unisolve-secondary font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4 rounded-l-xl">Ticket # & Title</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Priority</th>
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

                      <td className="py-3.5 px-4 capitalize font-medium text-[#171717]">
                        {issue.priority || 'Medium'}
                      </td>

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
                          className="p-1.5 rounded-lg text-unisolve-secondary hover:text-[#171717] hover:bg-gray-100 transition-colors"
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

      {selectedIssue && (
        <ReportDetailModal
          report={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onRefresh={loadStaffData}
        />
      )}

    </div>
  );
}
