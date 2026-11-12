import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import StatusBadge from '../components/StatusBadge';
import {
  FileText,
  Search,
  Filter,
  PlusCircle,
  MapPin,
  Tag,
  Calendar,
  Building,
  ChevronRight,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';

export default function MyReports() {
  const { user, isConfigured } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const fetchReports = async () => {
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
          description,
          category,
          location,
          image_url,
          status,
          created_at,
          assigned_department_id,
          departments:assigned_department_id (name)
        `)
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (err) {
      console.error('Error fetching student reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [user?.id, isConfigured]);

  // Derived filter
  const filteredReports = reports.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.report_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || item.status.toLowerCase() === statusFilter.toLowerCase();

    const matchesCategory =
      categoryFilter === 'all' || item.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categoriesList = Array.from(new Set(reports.map((r) => r.category))).filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#48152F]">
            My Submitted Reports
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Review and track all issues you have registered with the university administration.
          </p>
        </div>

        <Link
          to="/submit"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#C96735] hover:bg-[#b0572a] text-white font-bold text-sm shadow-md transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Submit New Issue
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
          {/* Search Box */}
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by report # (e.g. CUSAT-2026), title, or location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] text-sm bg-gray-50/50"
            />
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] text-sm bg-gray-50/50"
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

          {/* Category Filter */}
          <div className="sm:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] text-sm bg-gray-50/50"
            >
              <option value="all">All Categories</option>
              {categoriesList.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Count Tag */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-[#FAF5EC]">
          <span>
            Showing <strong className="text-[#48152F]">{filteredReports.length}</strong> of{' '}
            {reports.length} reports
          </span>
          {(searchQuery || statusFilter !== 'all' || categoryFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setCategoryFilter('all');
              }}
              className="text-[#C96735] hover:underline font-semibold"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="p-16 text-center text-sm text-gray-500 flex flex-col items-center justify-center gap-2">
          <Loader2 className="w-8 h-8 animate-spin text-[#C96735]" />
          Loading reports from database...
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8DCC4] p-12 sm:p-16 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FAF5EC] border border-[#E8DCC4] flex items-center justify-center text-[#48152F]">
            <FileText className="w-8 h-8" />
          </div>
          <h2 className="font-serif text-xl font-bold text-[#48152F]">No Reports Found</h2>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
            {reports.length === 0
              ? "You haven't submitted any campus reports yet. Notice an issue? File a report now."
              : 'No reports matched your current search filters. Try adjusting your query or resetting filters.'}
          </p>
          {reports.length === 0 && (
            <div className="pt-2">
              <Link
                to="/submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm bg-[#48152F] text-white hover:bg-[#641B45] transition-colors"
              >
                <PlusCircle className="w-4 h-4 text-[#E6BD48]" />
                Report An Issue
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((item) => (
            <Link
              key={item.id}
              to={`/issues/${item.id}`}
              className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 flex flex-col justify-between hover:shadow-warm-lg hover:border-[#C96735]/40 transition-all group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FAF5EC] text-[#48152F] border border-[#E8DCC4]">
                    {item.report_number}
                  </span>
                  <StatusBadge status={item.status} size="sm" />
                </div>

                <div>
                  <h3 className="font-bold text-base text-[#171316] group-hover:text-[#641B45] transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-600 line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#FAF5EC] text-xs text-gray-500">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-[#C96735] flex-shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <Tag className="w-3.5 h-3.5 text-[#D2A62E] flex-shrink-0" />
                    <span className="truncate">{item.category}</span>
                  </div>
                  {item.departments?.name && (
                    <div className="flex items-center gap-1.5 text-[#641B45] font-semibold truncate">
                      <Building className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{item.departments.name}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-[#FAF5EC] flex items-center justify-between text-xs">
                <span className="text-gray-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(item.created_at).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span className="font-bold text-[#641B45] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  View Timeline <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
