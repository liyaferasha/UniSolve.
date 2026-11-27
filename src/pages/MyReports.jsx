import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  FolderOpen,
  Calendar,
  MapPin,
  Clock,
  ArrowUpDown,
  ChevronRight,
  Zap,
  Droplets,
  Sparkles,
  Wrench
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';
import ReportDetailModal from '../components/ReportDetailModal';

const STATUS_TABS = ['All', 'Pending', 'In Progress', 'Resolved'];
const CATEGORIES = ['All Categories', 'Electricity', 'Cleanliness', 'Water', 'Infrastructure'];

const STATUS_BADGES = {
  pending: { label: 'Pending', bg: 'bg-[#FEECEC] text-[#D9828B]' },
  in_progress: { label: 'In Progress', bg: 'bg-[#FEF7EC] text-[#D8AE68]' },
  resolved: { label: 'Resolved', bg: 'bg-[#ECFDF3] text-[#78B99B]' },
};

const CATEGORY_ICONS = {
  Electricity: Zap,
  Cleanliness: Sparkles,
  Water: Droplets,
  Infrastructure: Wrench,
};

export default function MyReports() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  const activeTab = searchParams.get('status') || 'All';
  const activeCategory = searchParams.get('category') || 'All Categories';
  const querySearch = searchParams.get('q') || '';
  const queryId = searchParams.get('id') || '';

  const [localSearch, setLocalSearch] = useState(querySearch);
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest'

  const loadReports = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const data = await issueService.getIssues({ userId: user.id });
      setReports(data || []);

      if (queryId) {
        const match = data.find(r => r.id === queryId || r.report_number === queryId);
        if (match) setSelectedReport(match);
      }
    } catch (err) {
      console.error('Failed to load my reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [user?.id, queryId]);

  const handleTabChange = (tab) => {
    const newParams = new URLSearchParams(searchParams);
    if (tab === 'All') newParams.delete('status');
    else newParams.set('status', tab);
    setSearchParams(newParams);
  };

  const handleCategoryChange = (cat) => {
    const newParams = new URLSearchParams(searchParams);
    if (cat === 'All Categories') newParams.delete('category');
    else newParams.set('category', cat);
    setSearchParams(newParams);
  };

  const handleSearchChange = (val) => {
    setLocalSearch(val);
    const newParams = new URLSearchParams(searchParams);
    if (val.trim()) newParams.set('q', val.trim());
    else newParams.delete('q');
    setSearchParams(newParams);
  };

  // Filter & Sort
  const filteredReports = reports.filter((r) => {
    const matchStatus = activeTab === 'All' || r.status.toLowerCase() === activeTab.toLowerCase().replace(' ', '_');
    const matchCategory = activeCategory === 'All Categories' || r.category === activeCategory;
    const matchSearch = !localSearch.trim() ||
      r.title?.toLowerCase().includes(localSearch.toLowerCase()) ||
      r.location?.toLowerCase().includes(localSearch.toLowerCase()) ||
      r.report_number?.toLowerCase().includes(localSearch.toLowerCase());
    return matchStatus && matchCategory && matchSearch;
  }).sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at);
    return new Date(a.created_at) - new Date(b.created_at);
  });

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-[1440px] mx-auto select-text">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
            My Reports
          </h1>
          <p className="text-xs sm:text-sm text-unisolve-secondary mt-1">
            Track real-time progress and maintenance actions on your campus tickets.
          </p>
        </div>

        <button
          onClick={() => navigate('/report')}
          className="px-5 py-2.5 rounded-2xl bg-[#171717] text-white text-xs sm:text-sm font-bold hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Report New Issue</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-3xl p-5 shadow-card border border-gray-100 space-y-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-unisolve-secondary uppercase mr-1 hidden sm:inline">
            Status:
          </span>
          {STATUS_TABS.map((tab) => {
            const isActive = activeTab === tab;
            const count = tab === 'All' 
              ? reports.length 
              : reports.filter(r => r.status.toLowerCase() === tab.toLowerCase().replace(' ', '_')).length;

            return (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`
                  px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5
                  ${isActive 
                    ? 'bg-[#171717] text-white shadow-xs' 
                    : 'bg-unisolve-lightGrey text-unisolve-secondary hover:text-[#171717]'
                  }
                `}
              >
                <span>{tab}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-white/20 text-white' : 'bg-white text-unisolve-secondary'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search, Category, Sorting Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-3 border-t border-gray-100">
          <div className="sm:col-span-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-unisolve-secondary">
              <Search size={15} />
            </div>
            <input
              type="text"
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search reports by keyword, building, or ticket #..."
              className="w-full pl-10 pr-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={activeCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Grid / List */}
      {filteredReports.length === 0 ? (
        <div className="p-12 sm:p-16 bg-white rounded-3xl shadow-card border border-gray-100 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-unisolve-lightGrey mx-auto flex items-center justify-center text-unisolve-secondary">
            <FolderOpen size={24} />
          </div>
          <h3 className="font-heading font-extrabold text-base text-[#171717]">
            {reports.length === 0 ? 'No reports yet. Your campus needs your voice.' : 'No reports matching criteria'}
          </h3>
          <p className="text-xs text-unisolve-secondary max-w-sm mx-auto">
            {reports.length === 0
              ? 'Submit your first issue ticket to track repairs and ensure campus facilities remain safe.'
              : 'Try clearing your search query or selecting a different status filter.'}
          </p>
          {reports.length === 0 ? (
            <button
              onClick={() => navigate('/report')}
              className="mt-2 px-5 py-2.5 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-black transition-colors"
            >
              Report an Issue
            </button>
          ) : (
            <button
              onClick={() => { setSearchParams(new URLSearchParams()); setLocalSearch(''); }}
              className="mt-2 px-4 py-2 rounded-xl bg-unisolve-lightGrey text-xs font-bold text-[#171717] hover:bg-gray-200"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredReports.map((report) => {
            const CatIcon = CATEGORY_ICONS[report.category] || Wrench;
            const statusInfo = STATUS_BADGES[report.status] || STATUS_BADGES.pending;

            return (
              <div
                key={report.id}
                onClick={() => setSelectedReport(report)}
                className="bg-white rounded-3xl p-5 sm:p-6 shadow-card border border-gray-100 hover:-translate-y-0.5 transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  {/* Top line: Report ID & Status pill */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-unisolve-lightGrey text-[#171717]">
                      #{report.report_number || report.id.slice(0, 8)}
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${statusInfo.bg}`}>
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* Title & Category */}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-unisolve-lightGrey flex items-center justify-center text-[#171717] shrink-0 mt-0.5">
                      <CatIcon size={18} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading font-bold text-sm text-[#171717] group-hover:text-unisolve-accent leading-snug line-clamp-2">
                        {report.title}
                      </h3>
                      <p className="text-xs text-unisolve-secondary mt-1 line-clamp-2 leading-relaxed">
                        {report.description}
                      </p>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-unisolve-secondary">
                    <MapPin size={13} className="shrink-0" />
                    <span className="truncate">{report.location}</span>
                  </div>
                </div>

                {/* Footer: Date & Chevron */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-unisolve-secondary">
                  <div className="flex items-center gap-1.5">
                    <Calendar size={12} />
                    <span>{new Date(report.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>

                  <span className="text-unisolve-secondary group-hover:translate-x-1 transition-transform">
                    <ChevronRight size={16} />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {selectedReport && (
        <ReportDetailModal
          report={selectedReport}
          onClose={() => {
            setSelectedReport(null);
            if (queryId) {
              const newParams = new URLSearchParams(searchParams);
              newParams.delete('id');
              setSearchParams(newParams);
            }
          }}
          onRefresh={loadReports}
        />
      )}
    </div>
  );
}
