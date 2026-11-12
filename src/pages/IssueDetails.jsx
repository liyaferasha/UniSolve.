import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import StatusBadge from '../components/StatusBadge';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Tag,
  Building,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileImage,
  Send,
  Loader2,
  ShieldCheck,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

export default function IssueDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isAdmin, isConfigured } = useAuth();

  const [issue, setIssue] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Admin form state
  const [newStatus, setNewStatus] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [updating, setUpdating] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  // Modal for full image
  const [showImageModal, setShowImageModal] = useState(false);

  const fetchIssueDetails = async () => {
    if (!id || !isConfigured) return;
    try {
      setLoading(true);
      setError(null);

      // Fetch issue
      const { data: issueData, error: issueError } = await supabase
        .from('issues')
        .select(`
          *,
          departments:assigned_department_id (id, name, description),
          student:student_id (id, full_name, email)
        `)
        .eq('id', id)
        .single();

      if (issueError) throw issueError;
      setIssue(issueData);
      setNewStatus(issueData.status);
      setSelectedDeptId(issueData.assigned_department_id || '');

      // Fetch updates timeline
      const { data: updatesData, error: updatesError } = await supabase
        .from('issue_updates')
        .select(`
          *,
          updater:updated_by (id, full_name, email, role)
        `)
        .eq('issue_id', id)
        .order('created_at', { ascending: true });

      if (updatesError) console.warn('Error fetching updates:', updatesError);
      setUpdates(updatesData || []);

      // If admin, load all departments
      if (isAdmin) {
        const { data: deptData } = await supabase
          .from('departments')
          .select('*')
          .order('name');
        setDepartments(deptData || []);
      }
    } catch (err) {
      console.error('Error fetching issue:', err);
      setError(err.message || 'Failed to load report details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssueDetails();
  }, [id, isAdmin, isConfigured]);

  const handleAdminUpdate = async (e) => {
    e.preventDefault();
    if (!isAdmin || !issue) return;

    try {
      setUpdating(true);
      setActionSuccess(null);

      const statusChanged = newStatus !== issue.status;
      const deptChanged = selectedDeptId !== (issue.assigned_department_id || '');

      if (!statusChanged && !deptChanged && !adminRemarks.trim()) {
        alert('Please change status, reassign department, or provide administrative remarks.');
        setUpdating(false);
        return;
      }

      // Update issue record
      const updatePayload = {
        status: newStatus,
        assigned_department_id: selectedDeptId || null,
        updated_at: new Date().toISOString(),
      };

      const { error: issueUpdateErr } = await supabase
        .from('issues')
        .update(updatePayload)
        .eq('id', issue.id);

      if (issueUpdateErr) throw issueUpdateErr;

      // Add to issue_updates audit log
      const { error: updateLogErr } = await supabase
        .from('issue_updates')
        .insert({
          issue_id: issue.id,
          previous_status: issue.status,
          new_status: newStatus,
          remarks: adminRemarks.trim() || `Status updated to ${newStatus.replace('_', ' ')}`,
          updated_by: user.id,
        });

      if (updateLogErr) console.warn('Error logging update:', updateLogErr);

      // Create notification for student
      await supabase.from('notifications').insert({
        user_id: issue.student_id,
        issue_id: issue.id,
        title: `Status Update: ${issue.report_number}`,
        message: adminRemarks.trim()
          ? `Admin remark: "${adminRemarks.trim()}" (Status: ${newStatus.replace('_', ' ').toUpperCase()})`
          : `Your report status was changed to ${newStatus.replace('_', ' ').toUpperCase()}.`,
      });

      setActionSuccess('Report status and administrative remarks saved successfully.');
      setAdminRemarks('');
      await fetchIssueDetails();
    } catch (err) {
      console.error('Admin update failed:', err);
      alert('Failed to update report: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#C96735]" />
        <p className="text-sm text-gray-600 font-medium">Loading report information...</p>
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 rounded-3xl bg-white border border-[#E8DCC4] shadow-warm text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="font-serif text-xl font-bold text-[#48152F]">Unable to Load Report</h2>
        <p className="text-sm text-gray-600 my-2">{error || 'This report may not exist or you lack authorization to view it.'}</p>
        <Link
          to={isAdmin ? '/admin' : '/my-reports'}
          className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-xl bg-[#48152F] text-white font-semibold text-xs"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Reports
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Back button & Report Badge */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#641B45] hover:text-[#48152F] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to List</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-[#FAF5EC] text-[#48152F] border border-[#E8DCC4]">
            {issue.report_number}
          </span>
          <StatusBadge status={issue.status} size="lg" />
        </div>
      </div>

      {location.state?.newlyCreated && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>
            <strong>Success!</strong> Your campus report has been recorded in the CUSAT database. You can track all future department updates on this page.
          </span>
        </div>
      )}

      {/* Main Grid: Details + Timeline / Admin Control */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Issue Information */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 sm:p-8 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C96735] flex items-center gap-1.5 mb-2">
                <Tag className="w-3.5 h-3.5" />
                {issue.category}
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#171316]">
                {issue.title}
              </h1>
            </div>

            {/* Description */}
            <div className="p-5 rounded-2xl bg-[#FAF5EC]/70 border border-[#E8DCC4] space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#48152F]">
                Issue Description
              </h3>
              <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                {issue.description}
              </p>
            </div>

            {/* Meta Attributes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C96735] mt-0.5" />
                <div>
                  <p className="text-gray-400 font-medium">Campus Location</p>
                  <p className="font-semibold text-gray-800 mt-0.5">{issue.location}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-start gap-3">
                <Building className="w-4 h-4 text-[#641B45] mt-0.5" />
                <div>
                  <p className="text-gray-400 font-medium">Assigned Department</p>
                  <p className="font-semibold text-[#641B45] mt-0.5">
                    {issue.departments?.name || 'Awaiting Department Assignment'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-gray-400 font-medium">Report Filed</p>
                  <p className="font-semibold text-gray-800 mt-0.5">
                    {new Date(issue.created_at).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-start gap-3">
                <Clock className="w-4 h-4 text-gray-500 mt-0.5" />
                <div>
                  <p className="text-gray-400 font-medium">Last Status Change</p>
                  <p className="font-semibold text-gray-800 mt-0.5">
                    {new Date(issue.updated_at).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Student Info (Visible to Admins) */}
            {isAdmin && issue.student && (
              <div className="p-4 rounded-2xl bg-[#48152F]/5 border border-[#48152F]/15 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#48152F] text-[#E6BD48] flex items-center justify-center font-bold">
                    {issue.student.full_name?.charAt(0) || 'S'}
                  </div>
                  <div>
                    <p className="font-semibold text-[#48152F]">
                      Submitted by: {issue.student.full_name}
                    </p>
                    <p className="text-gray-500">{issue.student.email}</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#FAF5EC] text-[#48152F] border border-[#E8DCC4] font-medium text-[10px]">
                  CUSAT Student
                </span>
              </div>
            )}

            {/* Photo Evidence */}
            {issue.image_url ? (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#48152F] flex items-center gap-1.5">
                  <FileImage className="w-4 h-4 text-[#C96735]" />
                  Uploaded Photo Evidence
                </h3>
                <div
                  onClick={() => setShowImageModal(true)}
                  className="cursor-pointer group relative rounded-2xl overflow-hidden border border-[#E8DCC4] max-h-80 bg-black flex items-center justify-center"
                >
                  <img
                    src={issue.image_url}
                    alt={issue.title}
                    className="max-h-80 w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5">
                    Click to view full photo
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Right Column: Audit Timeline & Admin Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Administrator Action Panel */}
          {isAdmin && (
            <div className="bg-white rounded-3xl border-2 border-[#E6BD48] shadow-warm p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-[#FAF5EC] pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#C96735]" />
                  <h3 className="font-serif font-bold text-base text-[#48152F]">
                    Administrator Actions
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#48152F] text-[#E6BD48]">
                  Authorized Admin
                </span>
              </div>

              {actionSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{actionSuccess}</span>
                </div>
              )}

              <form onSubmit={handleAdminUpdate} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1">
                    Update Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm bg-gray-50/50 font-medium"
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
                    value={selectedDeptId}
                    onChange={(e) => setSelectedDeptId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm bg-gray-50/50 font-medium"
                  >
                    <option value="">-- No Department Assigned --</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1">
                    Administrative Remarks
                  </label>
                  <textarea
                    rows={3}
                    value={adminRemarks}
                    onChange={(e) => setAdminRemarks(e.target.value)}
                    placeholder="Enter official notes on progress, dispatch details, or resolution notes visible to student..."
                    className="w-full p-3 rounded-xl border border-gray-300 text-sm bg-gray-50/50 resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full py-3 rounded-xl bg-[#48152F] text-white hover:bg-[#641B45] font-bold text-sm shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {updating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#E6BD48]" />
                      Saving to Database...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#E6BD48]" />
                      Submit Official Update
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Audit Trail Timeline */}
          <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-[#FAF5EC] pb-3">
              <Clock className="w-5 h-5 text-[#641B45]" />
              <h3 className="font-serif font-bold text-base text-[#48152F]">
                Resolution Timeline
              </h3>
            </div>

            {updates.length === 0 ? (
              <p className="text-xs text-gray-500 py-4 text-center">
                No formal updates recorded yet. Awaiting administrative action.
              </p>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E8DCC4]">
                {updates.map((upd, idx) => (
                  <div key={upd.id} className="relative space-y-1">
                    {/* Timeline dot */}
                    <span className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-[#C96735] border-2 border-white shadow-sm" />

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#48152F] uppercase">
                        {upd.new_status ? upd.new_status.replace('_', ' ') : 'Status Recorded'}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {new Date(upd.created_at).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        {new Date(upd.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {upd.remarks && (
                      <p className="text-xs text-gray-700 bg-[#FAF5EC]/60 p-3 rounded-xl border border-[#E8DCC4]/50 leading-relaxed">
                        {upd.remarks}
                      </p>
                    )}

                    {upd.updater?.full_name && (
                      <p className="text-[10px] text-gray-400">
                        Updated by: {upd.updater.full_name} ({upd.updater.role || 'Authority'})
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Full Image Modal */}
      {showImageModal && issue.image_url && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowImageModal(false)}
        >
          <div className="max-w-4xl max-h-[90vh] relative">
            <img
              src={issue.image_url}
              alt={issue.title}
              className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl object-contain"
            />
            <p className="text-white text-center text-xs mt-3">
              Click anywhere to close
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
