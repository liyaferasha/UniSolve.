import React, { useState, useEffect } from 'react';
import { Megaphone, Calendar, Tag, AlertTriangle, Plus, Trash2, FolderOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { announcementService } from '../services/announcementService';

export default function Announcements() {
  const { user, isAdmin } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General');
  const [isUrgent, setIsUrgent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await announcementService.getAnnouncements(50);
      setAnnouncements(data || []);
    } catch (err) {
      console.error('Failed to load announcements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    try {
      setSubmitting(true);
      await announcementService.createAnnouncement({
        title: title.trim(),
        content: content.trim(),
        category,
        is_urgent: isUrgent,
        created_by: user?.id,
      });

      setShowModal(false);
      setTitle('');
      setContent('');
      loadAnnouncements();
    } catch (err) {
      console.error('Failed to post announcement:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this announcement?')) {
      await announcementService.deleteAnnouncement(id);
      loadAnnouncements();
    }
  };

  const categories = ['All', 'General', 'Electricity', 'Water', 'Cleanliness', 'Infrastructure'];

  const filtered = categoryFilter === 'All'
    ? announcements
    : announcements.filter(a => a.category === categoryFilter);

  return (
    <div className="p-6 lg:p-8 space-y-7 max-w-[1440px] mx-auto select-text">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
            Campus Announcements
          </h1>
          <p className="text-xs sm:text-sm text-unisolve-secondary mt-1">
            Official public notices, scheduled maintenance interruptions, and safety advisories.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowModal(true)}
            className="px-5 py-2.5 rounded-2xl bg-[#171717] text-white text-xs sm:text-sm font-bold hover:bg-black transition-colors flex items-center gap-2 shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <Plus size={16} />
            <span>Post Notice</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              categoryFilter === cat
                ? 'bg-[#171717] text-white shadow-xs'
                : 'bg-white text-unisolve-secondary hover:text-[#171717] border border-gray-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Announcements List */}
      {filtered.length === 0 ? (
        <div className="p-12 sm:p-16 bg-white rounded-3xl shadow-card border border-gray-100 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-unisolve-lightGrey mx-auto flex items-center justify-center text-unisolve-secondary">
            <Megaphone size={24} />
          </div>
          <h3 className="font-heading font-extrabold text-base text-[#171717]">
            No announcements yet
          </h3>
          <p className="text-xs text-unisolve-secondary max-w-sm mx-auto">
            Check back later for campus facility updates and maintenance schedules.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((anc) => (
            <div
              key={anc.id}
              className={`bg-white rounded-3xl p-6 shadow-card border transition-all ${
                anc.is_urgent ? 'border-unisolve-error/40 bg-red-50/20' : 'border-gray-100'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {anc.is_urgent && (
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-unisolve-error flex items-center gap-1">
                      <AlertTriangle size={12} />
                      <span>URGENT</span>
                    </span>
                  )}
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-unisolve-blue text-[#171717]">
                    {anc.category || 'General'}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-unisolve-secondary flex items-center gap-1">
                    <Calendar size={13} />
                    <span>{new Date(anc.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </span>

                  {isAdmin && (
                    <button
                      onClick={() => handleDelete(anc.id)}
                      className="p-1 text-gray-400 hover:text-unisolve-error transition-colors"
                      title="Delete notice"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              <h3 className="font-heading font-bold text-base sm:text-lg text-[#171717] mt-1">
                {anc.title}
              </h3>

              <p className="text-xs sm:text-sm text-unisolve-secondary mt-2 leading-relaxed whitespace-pre-wrap">
                {anc.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Post Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 shadow-2xl space-y-4 border border-gray-100">
            <h3 className="font-heading font-extrabold text-lg text-[#171717]">
              Post Campus Notice
            </h3>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Overhead Water Tank Cleaning in Hostel Sahara"
                  className="w-full px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white"
                >
                  <option value="General">General</option>
                  <option value="Electricity">Electricity</option>
                  <option value="Water">Water</option>
                  <option value="Cleanliness">Cleanliness</option>
                  <option value="Infrastructure">Infrastructure</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171717] mb-1">
                  Content *
                </label>
                <textarea
                  rows={4}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Details of the schedule, affected areas, and guidance..."
                  className="w-full p-3 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="urgModal"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="w-4 h-4 rounded-md accent-[#171717]"
                />
                <label htmlFor="urgModal" className="text-xs font-semibold text-[#171717] cursor-pointer">
                  High Priority Notice
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-unisolve-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-black transition-colors"
                >
                  {submitting ? 'Publishing...' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
