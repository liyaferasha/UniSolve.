import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  ArrowRight, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Zap, 
  Droplets, 
  Sparkles, 
  Wrench,
  Megaphone,
  FolderOpen,
  ArrowUpRight,
  TrendingUp
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';
import { announcementService } from '../services/announcementService';
import StatCard from '../components/StatCard';
import CategoryCard from '../components/CategoryCard';
import ReportDetailModal from '../components/ReportDetailModal';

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

export default function Dashboard({ searchQuery }) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    resolutionRate: 0,
    byCategory: { Electricity: 0, Cleanliness: 0, Water: 0, Infrastructure: 0 }
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [timeFilter, setTimeFilter] = useState('1W');

  const loadDashboardData = async () => {
    try {
      const [statsData, issuesData, ancData] = await Promise.all([
        issueService.getStats(user?.id),
        issueService.getIssues({ userId: user?.id, limit: 5 }),
        announcementService.getAnnouncements(2)
      ]);

      if (statsData) setStats(statsData);
      if (issuesData) setRecentIssues(issuesData);
      if (ancData) setAnnouncements(ancData);
    } catch (err) {
      console.error('Error loading dashboard:', err);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user?.id]);

  const displayedIssues = searchQuery
    ? recentIssues.filter(i => 
        i.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.location?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : recentIssues;

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-[1440px] mx-auto select-text">
      
      {/* Top Grid: Overview Card (Light Blue) & 3 Pastel Metric Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Large Light Blue Overview Card (Inspired by "Portfolio" Card in screenshot) */}
        <div className="lg:col-span-6 bg-unisolve-blue rounded-3xl p-6 sm:p-7 flex flex-col justify-between shadow-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#171717]/70 uppercase tracking-wider">
                My Reports Overview
              </span>
              <div className="flex items-baseline gap-3 mt-1.5">
                <span className="font-heading font-extrabold text-3xl sm:text-4xl text-[#171717] tracking-tight">
                  {stats.total} {stats.total === 1 ? 'Report' : 'Reports'}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/80 text-[11px] font-bold text-[#171717] flex items-center gap-1 shadow-2xs">
                  <TrendingUp size={12} className="text-unisolve-success" />
                  <span>{stats.resolutionRate}% Resolved</span>
                </span>
              </div>
            </div>

            {/* Time toggles (1H 24H 1W 1M 1Y ALL) */}
            <div className="flex p-1 bg-white/50 rounded-xl text-[11px] font-bold">
              {['1D', '1W', '1M', 'ALL'].map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeFilter(tf)}
                  className={`px-2 py-0.5 rounded-lg transition-all ${
                    timeFilter === tf 
                      ? 'bg-white text-[#171717] shadow-xs' 
                      : 'text-unisolve-secondary hover:text-[#171717]'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Smooth SVG Trendline Chart */}
          <div className="mt-6 pt-2">
            <svg className="w-full h-24 stroke-[#8CB8E8]" fill="none" viewBox="0 0 300 80">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8CB8E8" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#8CB8E8" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 0 55 Q 35 25 70 45 T 140 30 T 210 50 T 260 20 L 300 35 L 300 80 L 0 80 Z"
                fill="url(#chartGrad)"
              />
              <path
                d="M 0 55 Q 35 25 70 45 T 140 30 T 210 50 T 260 20 L 300 35"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* 3 Pastel Status Cards (Lavender, Pale Yellow, Mint Green) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
          <StatCard
            title="Pending Review"
            value={stats.pending}
            badgeText="Triage"
            bg="bg-unisolve-lavender"
            icon={AlertCircle}
            onClick={() => navigate('/my-reports?status=Pending')}
          />
          <StatCard
            title="In Progress"
            value={stats.inProgress}
            badgeText="Field Repair"
            bg="bg-unisolve-yellow"
            icon={Clock}
            onClick={() => navigate('/my-reports?status=In Progress')}
          />
          <StatCard
            title="Resolved"
            value={stats.resolved}
            badgeText={`${stats.resolutionRate}% Rate`}
            bg="bg-unisolve-mint"
            icon={CheckCircle2}
            onClick={() => navigate('/my-reports?status=Resolved')}
          />
        </div>

      </div>

      {/* Middle Section: 4 Issue Category Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading font-extrabold text-lg sm:text-xl text-[#171717] tracking-tight">
              Issue Categories
            </h2>
            <p className="text-xs text-unisolve-secondary">
              Open tickets categorized by campus infrastructure wings
            </p>
          </div>
          <button
            onClick={() => navigate('/my-reports')}
            className="text-xs font-bold text-unisolve-accent hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <CategoryCard
            category="Electricity"
            count={stats.byCategory.Electricity}
            onClick={() => navigate('/my-reports?category=Electricity')}
          />
          <CategoryCard
            category="Cleanliness"
            count={stats.byCategory.Cleanliness}
            onClick={() => navigate('/my-reports?category=Cleanliness')}
          />
          <CategoryCard
            category="Water"
            count={stats.byCategory.Water}
            onClick={() => navigate('/my-reports?category=Water')}
          />
          <CategoryCard
            category="Infrastructure"
            count={stats.byCategory.Infrastructure}
            onClick={() => navigate('/my-reports?category=Infrastructure')}
          />
        </div>
      </div>

      {/* Bottom Grid: Recent Activity (Crypto Market Table style) & Featured Dark Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left: Recent Activity / Submissions List (Inspired by crypto list in screenshot) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-7 shadow-card border border-gray-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="font-heading font-bold text-base sm:text-lg text-[#171717]">
                  Recent Activity
                </h3>
                <p className="text-xs text-unisolve-secondary mt-0.5">
                  Latest status updates on your reported campus issues
                </p>
              </div>

              <button
                onClick={() => navigate('/my-reports')}
                className="text-xs font-bold text-unisolve-secondary hover:text-[#171717] cursor-pointer"
              >
                All Reports →
              </button>
            </div>

            {/* List / Table of Reports */}
            {displayedIssues.length === 0 ? (
              <div className="py-12 text-center space-y-2.5">
                <div className="w-12 h-12 rounded-2xl bg-unisolve-lightGrey mx-auto flex items-center justify-center text-unisolve-secondary">
                  <FolderOpen size={22} />
                </div>
                <p className="font-heading font-bold text-sm text-[#171717]">
                  No reports yet. Your campus needs your voice.
                </p>
                <p className="text-xs text-unisolve-secondary max-w-sm mx-auto">
                  Notice any broken electrical points, water leakages, or cleanliness concerns? Submit a ticket to notify maintenance.
                </p>
                <button
                  onClick={() => navigate('/report')}
                  className="mt-3 px-4 py-2 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-black transition-colors cursor-pointer"
                >
                  Report an Issue
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-50 mt-1">
                {displayedIssues.map((issue) => {
                  const CatIcon = CATEGORY_ICONS[issue.category] || Wrench;
                  const statusInfo = STATUS_BADGES[issue.status] || STATUS_BADGES.pending;

                  return (
                    <div
                      key={issue.id}
                      onClick={() => setSelectedIssue(issue)}
                      className="py-3.5 flex items-center justify-between gap-4 hover:bg-unisolve-lightGrey/50 px-2 rounded-xl transition-colors cursor-pointer group"
                    >
                      {/* Left: Icon + Title & Location */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-unisolve-lightGrey flex items-center justify-center text-[#171717] shrink-0">
                          <CatIcon size={18} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-heading font-bold text-xs sm:text-sm text-[#171717] group-hover:text-unisolve-accent truncate">
                            {issue.title}
                          </h4>
                          <p className="text-xs text-unisolve-secondary truncate mt-0.5">
                            {issue.location} • #{issue.report_number || issue.id.slice(0, 8)}
                          </p>
                        </div>
                      </div>

                      {/* Right: Date & Status Badge */}
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-unisolve-secondary hidden sm:inline">
                          {new Date(issue.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${statusInfo.bg}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Featured Dark Charcoal Card (Inspired by "Earn free crypto" card in screenshot) */}
        <div className="lg:col-span-4 bg-[#171717] rounded-3xl p-6 sm:p-7 text-white flex flex-col justify-between shadow-card relative overflow-hidden">
          {/* Abstract background polygon wireframes */}
          <div className="absolute right-0 bottom-0 pointer-events-none opacity-10">
            <svg width="200" height="200" viewBox="0 0 200 200" fill="none">
              <polygon points="50,10 190,40 160,180 20,150" stroke="white" strokeWidth="2" />
              <polygon points="30,30 170,60 140,160 10,130" stroke="white" strokeWidth="1.5" />
            </svg>
          </div>

          <div className="space-y-3 z-10">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-white inline-block">
              {announcements && announcements.length > 0 ? 'Campus Notice' : 'Quick Action'}
            </span>

            <h3 className="font-heading font-extrabold text-xl sm:text-2xl tracking-tight leading-snug">
              {announcements && announcements.length > 0 ? announcements[0].title : 'Notice a Campus Hazard?'}
            </h3>

            <p className="text-xs text-gray-300 leading-relaxed line-clamp-3">
              {announcements && announcements.length > 0 ? announcements[0].content : 'Report electricity issues, sanitation concerns, or water leaks with photographic evidence. Engineering teams dispatch within 24 hours.'}
            </p>
          </div>

          <div className="mt-8 z-10">
            <button
              onClick={() => navigate('/report')}
              className="px-6 py-3 rounded-2xl bg-white text-[#171717] font-heading font-bold text-xs sm:text-sm hover:bg-gray-100 transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <span>+ Report an Issue</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

      </div>

      {/* Report Details Modal */}
      {selectedIssue && (
        <ReportDetailModal
          report={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onRefresh={loadDashboardData}
        />
      )}

    </div>
  );
}
