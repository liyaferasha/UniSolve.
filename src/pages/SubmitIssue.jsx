import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  PlusCircle,
  UploadCloud,
  X,
  AlertCircle,
  MapPin,
  Tag,
  FileText,
  Loader2,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

const CATEGORIES = [
  'Civil & Infrastructure Maintenance',
  'Electrical & Lighting',
  'Hostel & Mess Amenities',
  'Sanitation, Restrooms & Waste',
  'Campus WiFi & IT Labs',
  'Security & Campus Safety',
  'Classroom & Library Facilities',
  'Water Supply & Plumbing',
  'Other Campus Concern',
];

const CAMPUS_LOCATIONS = [
  'School of Engineering (SOE) Block I',
  'School of Engineering (SOE) Block II',
  'Department of Computer Science (DCS)',
  'School of Management Studies (SMS)',
  'Central Library CUSAT',
  'Administrative Bhavan',
  'Amenity Centre & Student Canteen',
  'Siberia Boys Hostel',
  'Sarovar Boys Hostel',
  'Sagar Boys Hostel',
  'Ananya Girls Hostel',
  'Anagha Girls Hostel',
  'Athulya Girls Hostel',
  'Lakeside Campus (Marine Sciences)',
  'CUSAT Main Sports Ground & Pavilion',
  'Other Campus Spot (Specify below)',
];

export default function SubmitIssue() {
  const { user, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [selectedLocation, setSelectedLocation] = useState(CAMPUS_LOCATIONS[0]);
  const [customLocation, setCustomLocation] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image file size must be less than 5MB.');
      return;
    }

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid image file (JPEG, PNG, WebP).');
      return;
    }

    setError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!isConfigured) {
      setError('Supabase is not configured yet. Please configure your .env file with your database credentials.');
      return;
    }

    if (!title.trim() || title.trim().length < 5) {
      setError('Please provide a descriptive title (at least 5 characters).');
      return;
    }

    if (!description.trim() || description.trim().length < 15) {
      setError('Please provide more detailed information in the description (at least 15 characters).');
      return;
    }

    const finalLocation = selectedLocation === 'Other Campus Spot (Specify below)'
      ? (customLocation.trim() || 'Unspecified Campus Spot')
      : selectedLocation;

    try {
      setSubmitting(true);
      setUploadProgress('Preparing report...');

      let imageUrl = null;

      // Upload image to Supabase Storage if provided
      if (imageFile) {
        setUploadProgress('Uploading evidence image...');
        const fileExt = imageFile.name.split('.').pop();
        const safeName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
        const filePath = `${user.id}/${safeName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('issue-images')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.warn('Storage upload error:', uploadError);
          // If bucket doesn't exist yet, we still proceed without breaking the issue filing
        } else {
          const { data: { publicUrl } } = supabase.storage
            .from('issue-images')
            .getPublicUrl(filePath);
          imageUrl = publicUrl;
        }
      }

      setUploadProgress('Generating official report number...');
      const year = new Date().getFullYear();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const reportNumber = `CUSAT-${year}-${randomSuffix}`;

      setUploadProgress('Saving to university database...');
      const { data: insertedIssue, error: insertError } = await supabase
        .from('issues')
        .insert({
          report_number: reportNumber,
          title: title.trim(),
          description: description.trim(),
          category,
          location: finalLocation,
          image_url: imageUrl,
          status: 'pending',
          student_id: user.id,
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Add initial record in issue_updates
      await supabase.from('issue_updates').insert({
        issue_id: insertedIssue.id,
        previous_status: null,
        new_status: 'pending',
        remarks: 'Report registered by student and queued for administrative review.',
        updated_by: user.id,
      });

      // Add student confirmation notification
      await supabase.from('notifications').insert({
        user_id: user.id,
        issue_id: insertedIssue.id,
        title: `Report Filed: ${reportNumber}`,
        message: `Your campus issue "${title.trim()}" has been recorded. Reference: ${reportNumber}.`,
      });

      // Navigate to details page
      navigate(`/issues/${insertedIssue.id}`, {
        state: { newlyCreated: true },
      });
    } catch (err) {
      console.error('Error submitting issue:', err);
      setError(err.message || 'Failed to submit report. Please check your connection.');
    } finally {
      setSubmitting(false);
      setUploadProgress('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C96735]/15 text-[#C96735] text-xs font-semibold mb-2">
          <ShieldAlert className="w-3.5 h-3.5" />
          Official Campus Reporting Form
        </div>
        <h1 className="font-serif text-2xl sm:text-4xl font-bold text-[#48152F]">
          Submit a Campus Issue
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Provide accurate details to ensure prompt assignment to the responsible CUSAT maintenance cell.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8DCC4] shadow-warm p-6 sm:p-10">
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1 font-medium">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Issue Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
              Issue Title <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Water leakage in SOE Block II 2nd floor washroom"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50"
              />
            </div>
            <p className="text-[11px] text-gray-400 mt-1">
              Be brief and specific about the problem.
            </p>
          </div>

          {/* Category & Location Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Issue Category <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Tag className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50 appearance-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Campus Location <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50 appearance-none"
                >
                  {CAMPUS_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {selectedLocation === 'Other Campus Spot (Specify below)' && (
            <div className="animate-in fade-in">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
                Specify Exact Campus Location
              </label>
              <input
                type="text"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                placeholder="e.g. Near CUSAT Post Office bus waiting shed"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] text-sm bg-gray-50/50"
              />
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
              Detailed Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue in detail: when did you notice it, how severe is it, and how does it affect students or campus safety?"
              required
              className="w-full p-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#C96735] focus:border-transparent text-sm bg-gray-50/50 resize-y"
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Minimum 15 characters. Clear descriptions help technicians respond faster.
            </p>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#48152F] mb-1.5">
              Photo Evidence (Optional, max 5MB)
            </label>

            {imagePreview ? (
              <div className="relative rounded-2xl border-2 border-dashed border-[#E6BD48] p-3 bg-[#FAF5EC]/50 flex items-center gap-4">
                <img
                  src={imagePreview}
                  alt="Upload preview"
                  className="w-24 h-24 object-cover rounded-xl border border-[#E8DCC4]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#48152F] truncate">
                    {imageFile?.name}
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {(imageFile.size / 1024).toFixed(1)} KB — Ready to upload to Supabase Storage
                  </p>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="mt-2 text-xs text-rose-700 hover:text-rose-900 font-medium flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Remove Photo
                  </button>
                </div>
              </div>
            ) : (
              <label className="border-2 border-dashed border-gray-300 hover:border-[#C96735] rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer bg-gray-50/50 hover:bg-[#FAF5EC]/30 transition-colors group">
                <UploadCloud className="w-8 h-8 text-gray-400 group-hover:text-[#C96735] transition-colors mb-2" />
                <span className="text-xs font-semibold text-[#48152F]">
                  Click to browse or drop an issue photo
                </span>
                <span className="text-[11px] text-gray-400 mt-0.5">
                  PNG, JPG, WebP up to 5MB
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Submit CTA */}
          <div className="pt-4 border-t border-[#FAF5EC] flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-500">
              Submitted reports are audited and visible to authorized CUSAT departments.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm bg-[#48152F] text-white hover:bg-[#641B45] focus:outline-none focus:ring-2 focus:ring-[#E6BD48] shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#E6BD48]" />
                  <span>{uploadProgress || 'Submitting...'}</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4 text-[#E6BD48]" />
                  <span>Submit Official Report</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
