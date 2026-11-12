import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  Building2,
  PlusCircle,
  ArrowLeft,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  FileText,
} from 'lucide-react';

export default function AdminDepartments() {
  const { user, isAdmin, isConfigured } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New Department Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);

  const fetchDepartments = async () => {
    if (!isConfigured) return;
    try {
      setLoading(true);
      const { data, error: fetchErr } = await supabase
        .from('departments')
        .select(`
          id,
          name,
          description,
          created_at,
          issues:issues(count)
        `)
        .order('name');

      if (fetchErr) throw fetchErr;
      setDepartments(data || []);
    } catch (err) {
      console.error('Error fetching departments:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [isConfigured]);

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const { data, error: insertErr } = await supabase
        .from('departments')
        .insert({
          name: name.trim(),
          description: description.trim() || null,
        })
        .select()
        .single();

      if (insertErr) throw insertErr;

      setSuccess(`Department "${name}" successfully registered.`);
      setName('');
      setDescription('');
      await fetchDepartments();
    } catch (err) {
      console.error('Failed to create department:', err);
      setError(err.message || 'Could not register department.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#641B45] hover:text-[#48152F] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Console
          </Link>
          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#48152F]">
            Campus Departments & Cells
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Maintain and configure the specialized university bodies responsible for issue resolution.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Department List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#FAF5EC] pb-3">
              <h2 className="font-serif font-bold text-base text-[#48152F] flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#C96735]" />
                Registered Departments ({departments.length})
              </h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-gray-500 flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-[#C96735]" />
                Loading departments...
              </div>
            ) : departments.length === 0 ? (
              <p className="p-6 text-center text-xs text-gray-500">
                No departments found in database.
              </p>
            ) : (
              <div className="divide-y divide-[#FAF5EC]">
                {departments.map((dept) => {
                  const issueCount = dept.issues?.[0]?.count ?? 0;
                  return (
                    <div key={dept.id} className="py-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-sm text-[#48152F]">{dept.name}</h3>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF5EC] text-[#641B45] border border-[#E8DCC4]">
                          {issueCount} {issueCount === 1 ? 'case' : 'cases'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {dept.description || 'No description specified.'}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Add Department Form */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 border-b border-[#FAF5EC] pb-3">
              <PlusCircle className="w-5 h-5 text-[#C96735]" />
              <h3 className="font-serif font-bold text-base text-[#48152F]">
                Add Campus Department
              </h3>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleCreateDepartment} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1">
                  Department Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sports & Gymnasium Maintenance"
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm bg-gray-50/50"
                />
              </div>

              <div>
                <label className="block font-bold uppercase tracking-wider text-[#48152F] mb-1">
                  Scope & Responsibilities
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what types of issues this department resolves..."
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm bg-gray-50/50 resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-[#48152F] text-white hover:bg-[#641B45] font-bold text-sm shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#E6BD48]" />
                    Registering Department...
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4 text-[#E6BD48]" />
                    Register Department
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
