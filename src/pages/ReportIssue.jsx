import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Zap, 
  Droplets, 
  Sparkles, 
  Wrench, 
  Upload, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  MapPin,
  Building2,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { issueService } from '../services/issueService';
import { departmentService } from '../services/departmentService';

const CATEGORIES = [
  { id: 'Electricity', label: 'Electricity', icon: Zap, bg: 'bg-unisolve-yellow', deptName: 'Electrical & Power Supply' },
  { id: 'Cleanliness', label: 'Cleanliness', icon: Sparkles, bg: 'bg-unisolve-mint', deptName: 'Sanitation & Housekeeping' },
  { id: 'Water', label: 'Water', icon: Droplets, bg: 'bg-unisolve-blue', deptName: 'Plumbing & Water Works' },
  { id: 'Infrastructure', label: 'Infrastructure', icon: Wrench, bg: 'bg-unisolve-lavender', deptName: 'Civil & Infrastructure' },
];

const LOCATIONS = [
  'School of Engineering - Block A',
  'School of Engineering - Block B',
  'School of Engineering - Block C',
  'Admin Block & Syndicate Hall',
  'Main Campus Library',
  'Hostel Complex (Sahara / Siberia)',
  'Student Amenity Centre',
  'CUSAT Central Computing Facility',
  'University Health Centre & Canteen',
  'Sports Pavilion & Grounds',
];

export default function ReportIssue() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electricity');
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [building, setBuilding] = useState('');
  const [room, setRoom] = useState('');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [departments, setDepartments] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);

  useEffect(() => {
    departmentService.getDepartments().then(setDepartments);
  }, []);

  const handleFileSelect = (file) => {
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Please upload a valid image file (JPEG, PNG, WEBP, or GIF).');
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Image size exceeds 10MB limit.');
      return;
    }

    setErrorMsg('');
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('Please enter an issue title.');
      return;
    }

    if (!description.trim() || description.trim().length < 10) {
      setErrorMsg('Please describe the issue in more detail (at least 10 characters).');
      return;
    }

    try {
      setSubmitting(true);

      // Match category to department
      const matchedDept = departments.find(d => d.name.toLowerCase().includes(category.toLowerCase())) || departments[0];

      const newIssue = await issueService.createIssue(
        {
          title: title.trim(),
          category,
          location,
          building: building.trim() || null,
          room: room.trim() || null,
          priority,
          description: description.trim(),
          department_id: matchedDept?.id || null,
        },
        imageFile,
        user
      );

      setSuccessData(newIssue);

      setTimeout(() => {
        navigate('/my-reports');
      }, 1500);
    } catch (err) {
      console.error('Submission error:', err);
      setErrorMsg(err.message || 'Failed to submit issue. Please verify database connectivity.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto space-y-7 select-text">
      <div>
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
          Report an Issue
        </h1>
        <p className="text-xs sm:text-sm text-unisolve-secondary mt-1">
          Submit details and photos of any campus facility breakdown for prompt dispatch.
        </p>
      </div>

      {/* Success Notification Banner */}
      {successData && (
        <div className="p-5 rounded-3xl bg-green-50 border border-green-100 flex items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={22} className="text-unisolve-success shrink-0" />
            <div>
              <p className="font-heading font-bold text-sm text-[#171717]">
                Ticket #{successData.report_number || successData.id.slice(0, 8)} Created!
              </p>
              <p className="text-xs text-unisolve-secondary">
                Dispatched to campus maintenance. Redirecting to My Reports...
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/my-reports')}
            className="px-3.5 py-1.5 rounded-xl bg-[#171717] text-white text-xs font-bold hover:bg-black transition-colors"
          >
            View
          </button>
        </div>
      )}

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-100 text-unisolve-error text-xs flex items-center gap-2 animate-in fade-in">
          <AlertCircle size={16} className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-card p-6 sm:p-8 space-y-6 border border-gray-100">
        
        {/* 1. Category Selection */}
        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-2.5">
            1. Issue Category *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.id;

              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`
                    p-3.5 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer
                    transition-all text-center border-2
                    ${isSelected 
                      ? `${cat.bg} border-[#171717] shadow-sm` 
                      : 'bg-unisolve-lightGrey border-transparent hover:border-gray-200'
                    }
                  `}
                >
                  <div className="w-8 h-8 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#171717]">
                    <Icon size={16} strokeWidth={2.2} />
                  </div>
                  <span className="font-heading font-bold text-xs text-[#171717]">
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Title */}
        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-1.5">
            2. Issue Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Broken water tap causing leakage in 1st floor washroom"
            className="w-full px-4 py-2.5 text-xs sm:text-sm font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
          />
        </div>

        {/* 3. Location, Building, Room */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-1.5">
              3. Campus Zone *
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            >
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-1">
            <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-1.5">
              Building / Block
            </label>
            <input
              type="text"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
              placeholder="e.g. Block B"
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            />
          </div>

          <div className="sm:col-span-1">
            <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-1.5">
              Specific Room / Lab
            </label>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="e.g. Lab 204"
              className="w-full px-3.5 py-2.5 text-xs font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717]"
            />
          </div>
        </div>

        {/* 4. Priority */}
        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-2">
            4. Priority Level
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            {[
              { id: 'low', label: 'Low' },
              { id: 'medium', label: 'Medium' },
              { id: 'high', label: 'High' },
              { id: 'critical', label: 'Critical / Hazard' },
            ].map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => setPriority(p.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  priority === p.id
                    ? 'bg-[#171717] text-white shadow-xs'
                    : 'bg-unisolve-lightGrey text-unisolve-secondary hover:text-[#171717]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5. Detailed Description */}
        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-1.5">
            5. Detailed Description *
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please detail the location, severity, when it started, and if it poses immediate danger to students..."
            className="w-full p-4 text-xs sm:text-sm font-medium bg-unisolve-lightGrey rounded-xl border border-transparent focus:outline-none focus:bg-white focus:border-unisolve-accent transition-all text-[#171717] leading-relaxed"
          />
        </div>

        {/* 6. Photo Attachments */}
        <div>
          <label className="block text-xs font-bold text-[#171717] uppercase tracking-wider mb-1.5">
            6. Photo Attachment (Optional)
          </label>

          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors relative cursor-pointer ${
              isDragging ? 'bg-[#DCEBFA]/40 border-unisolve-accent' : 'bg-unisolve-lightGrey/60 border-gray-200'
            }`}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            
            <div className="flex flex-col items-center justify-center gap-1 pointer-events-none">
              <div className="w-10 h-10 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#171717]">
                <Upload size={18} />
              </div>
              <p className="font-heading font-bold text-xs text-[#171717] mt-1.5">
                Drop your photo here, or browse files
              </p>
              <p className="text-[11px] text-unisolve-secondary">
                PNG, JPG, WEBP or GIF up to 10MB
              </p>
            </div>
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="mt-3 p-2 rounded-2xl bg-unisolve-lightGrey flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={imagePreview}
                  alt="Attachment preview"
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <span className="text-xs font-medium text-[#171717] truncate max-w-xs">
                  {imageFile?.name || 'Evidence photo ready'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => { setImageFile(null); setImagePreview(null); }}
                className="p-1 rounded-lg text-unisolve-error hover:bg-red-50 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between flex-wrap gap-4">
          <p className="text-xs text-unisolve-secondary">
            Your report will be automatically logged and routed in real time.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-7 py-3 rounded-2xl bg-[#171717] text-white font-heading font-bold text-xs sm:text-sm hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
          >
            <span>{submitting ? 'Submitting Report...' : 'Submit Report'}</span>
            <ArrowRight size={16} />
          </button>
        </div>

      </form>
    </div>
  );
}
