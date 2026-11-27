import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  ArrowRight, 
  Plus, 
  Zap, 
  Droplets, 
  Sparkles, 
  Wrench, 
  Cpu,
  ShieldCheck
} from 'lucide-react';
import { departmentService } from '../services/departmentService';

const DEPT_ICONS = {
  'Electrical & Power Supply': Zap,
  'Plumbing & Water Works': Droplets,
  'Sanitation & Housekeeping': Sparkles,
  'Civil & Infrastructure': Wrench,
  'IT & Network Services': Cpu,
};

export default function Departments() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    departmentService.getDepartments().then((data) => {
      setDepartments(data || []);
    });
  }, []);

  return (
    <div className="p-6 lg:p-8 space-y-7 max-w-[1440px] mx-auto select-text">
      
      {/* Header */}
      <div>
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
          Campus Departments
        </h1>
        <p className="text-xs sm:text-sm text-unisolve-secondary mt-1">
          Engineering wings responsible for campus facility maintenance and student infrastructure.
        </p>
      </div>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const Icon = DEPT_ICONS[dept.name] || Building2;

          return (
            <div
              key={dept.id}
              className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 flex flex-col justify-between hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-unisolve-lightGrey flex items-center justify-center text-[#171717] mb-4">
                  <Icon size={22} strokeWidth={2} />
                </div>

                <h3 className="font-heading font-extrabold text-lg text-[#171717]">
                  {dept.name}
                </h3>

                <p className="text-xs text-unisolve-secondary mt-2 leading-relaxed">
                  {dept.description || 'Facility maintenance and engineering operations.'}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
                <button
                  onClick={() => navigate(`/my-reports?category=${encodeURIComponent(dept.name.split(' ')[0])}`)}
                  className="text-xs font-bold text-[#171717] hover:text-unisolve-accent flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>View Issues</span>
                  <ArrowRight size={14} />
                </button>

                <button
                  onClick={() => navigate('/report')}
                  className="px-3.5 py-1.5 rounded-xl bg-unisolve-lightGrey text-xs font-bold text-[#171717] hover:bg-[#171717] hover:text-white transition-all cursor-pointer"
                >
                  Report Here
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
