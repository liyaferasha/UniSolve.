import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Clock, 
  Building2, 
  User, 
  CheckCircle2, 
  AlertCircle,
  Send,
  Shield,
  Calendar,
  Tag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';

const STATUS_BADGES = {
  pending: { label: 'Pending', bg: 'bg-[#FEECEC] text-[#D9828B] border border-[#D9828B]/30' },
  in_progress: { label: 'In Progress', bg: 'bg-[#FEF7EC] text-[#D8AE68] border border-[#D8AE68]/30' },
  resolved: { label: 'Resolved', bg: 'bg-[#ECFDF3] text-[#78B99B] border border-[#78B99B]/30' },
  closed: { label: 'Closed', bg: 'bg-gray-100 text-gray-600 border border-gray-200' },
  rejected: { label: 'Rejected', bg: 'bg-red-50 text-red-600 border border-red-200' },
};

export default function ReportDetailModal({ report, onClose, onRefresh }) {
  const { user, isAdmin, isStaff } = useAuth();
  const [currentReport, setCurrentReport] = useState(report);
  const [statusUpdateNote, setStatusUpdateNote] = useState('');
  const [updating, setUpdating] = useState(false);

  if (!currentReport) return null;

  const statusInfo = STATUS_BADGES[currentReport.status] || STATUS_BADGES.pending;

  const handleStatusChange = async (newStatus) => {
    try {
      setUpdating(true);
      const updated = await issueService.updateIssueStatus(
        currentReport.id, 
        newStatus, 
        statusUpdateNote || `Status changed to ${newStatus}`,
        undefined,
        user
      );
      if (updated) {
        // Refresh local details
        const refreshed = await issueService.getIssueById(currentReport.id);
        setCurrentReport(refreshed || { ...currentReport, status: newStatus });
        setStatusUpdateNote('');
        if (onRefresh) onRefresh();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div 
        className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-unisolve-lightGrey text-[#171717]">
              #{currentReport.report_number || currentReport.id?.slice(0, 8)}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusInfo.bg}`}>
              {statusInfo.label}
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-unisolve-blue/60 text-[#171717]">
              {currentReport.category}
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-unisolve-lightGrey hover:bg-gray-200 flex items-center justify-center text-[#171717] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Title & Date */}
          <div>
            <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#171717] leading-snug">
              {currentReport.title}
            </h2>
            <div className="flex items-center gap-2 mt-1.5 text-xs text-unisolve-secondary">
              <Calendar size={13} />
              <span>Submitted on {new Date(currentReport.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              {currentReport.profiles?.full_name && (
                <>
                  <span>•</span>
                  <span>By {currentReport.profiles.full_name}</span>
                </>
              )}
            </div>
          </div>

          {/* Photo Attachment if available */}
          {currentReport.image_url && (
            <div className="rounded-2xl overflow-hidden bg-unisolve-lightGrey border border-gray-100 max-h-72 flex items-center justify-center">
              <img
                src={currentReport.image_url}
                alt={currentReport.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Detailed Description */}
          <div className="p-4 rounded-2xl bg-unisolve-lightGrey/60 border border-gray-100">
            <h4 className="text-xs font-bold text-unisolve-secondary uppercase tracking-wider mb-1.5">
              Description
            </h4>
            <p className="text-sm text-[#171717] leading-relaxed whitespace-pre-wrap">
              {currentReport.description}
            </p>
          </div>

          {/* Location & Department Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-unisolve-lightGrey/60 border border-gray-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#171717]">
                <MapPin size={16} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-unisolve-secondary block">Location</span>
                <span className="text-xs font-bold text-[#171717] truncate block">
                  {currentReport.location} {currentReport.building ? `(${currentReport.building})` : ''}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-unisolve-lightGrey/60 border border-gray-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#171717]">
                <Building2 size={16} />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-unisolve-secondary block">Assigned Wing</span>
                <span className="text-xs font-bold text-[#171717] truncate block">
                  {currentReport.departments?.name || 'Under Triage'}
                </span>
              </div>
            </div>
          </div>

          {/* Staff & Admin Actions */}
          {(isAdmin || isStaff) && (
            <div className="p-4 rounded-2xl bg-unisolve-lavender/40 border border-unisolve-lavender space-y-3">
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-[#171717]" />
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-[#171717]">
                  Manage Issue Status
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={statusUpdateNote}
                  onChange={(e) => setStatusUpdateNote(e.target.value)}
                  placeholder="Optional note for this update..."
                  className="flex-1 px-3 py-1.5 text-xs bg-white rounded-xl border border-gray-200 focus:outline-none focus:border-unisolve-accent"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap pt-1">
                {['pending', 'in_progress', 'resolved'].map((st) => (
                  <button
                    key={st}
                    disabled={updating}
                    onClick={() => handleStatusChange(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      currentReport.status === st 
                        ? 'bg-[#171717] text-white shadow-xs' 
                        : 'bg-white text-[#171717] hover:bg-gray-100 border border-gray-200'
                    }`}
                  >
                    Mark as {st === 'in_progress' ? 'In Progress' : st.charAt(0).toUpperCase() + st.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Audit Trail & Status History */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-unisolve-secondary flex items-center gap-1.5">
              <Clock size={14} />
              <span>Progress Log</span>
            </h4>

            {currentReport.issue_updates && currentReport.issue_updates.length > 0 ? (
              <div className="space-y-2.5">
                {currentReport.issue_updates.map((update) => (
                  <div key={update.id} className="p-3 rounded-xl bg-unisolve-lightGrey/60 text-xs space-y-0.5">
                    <div className="flex items-center justify-between font-semibold text-[#171717]">
                      <span>{update.message || `Status changed to ${update.new_status}`}</span>
                      <span className="text-[10px] text-unisolve-secondary">
                        {new Date(update.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-unisolve-secondary italic">
                Report logged. Awaiting campus engineering team review.
              </p>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-unisolve-lightGrey/40 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-black transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
