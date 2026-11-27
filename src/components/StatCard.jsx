import React from 'react';
import { MoreHorizontal } from 'lucide-react';

export default function StatCard({ 
  title, 
  value, 
  badgeText, 
  bg = 'bg-unisolve-lavender', 
  icon: Icon,
  onClick
}) {
  return (
    <div 
      onClick={onClick}
      className={`
        ${bg} rounded-3xl p-5 sm:p-6 flex flex-col justify-between
        transition-all duration-200 hover:-translate-y-0.5 shadow-card
        ${onClick ? 'cursor-pointer' : ''}
      `}
    >
      {/* Top line: Value + 3-dots */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-heading font-extrabold text-2xl sm:text-3xl text-[#171717] tracking-tight">
            {value}
          </div>
          <p className="text-xs font-semibold text-[#171717]/80 mt-0.5">
            {title}
          </p>
        </div>
        
        <div className="w-7 h-7 rounded-full bg-white/40 flex items-center justify-center text-[#171717]/70">
          <MoreHorizontal size={16} />
        </div>
      </div>

      {/* Bottom line: Icon badge + Subtitle badge */}
      <div className="flex items-center justify-between gap-2 mt-6 pt-2">
        <div className="w-8 h-8 rounded-full bg-white shadow-xs flex items-center justify-center text-[#171717]">
          {Icon ? <Icon size={16} strokeWidth={2.2} /> : null}
        </div>

        {badgeText && (
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/70 text-[#171717]">
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );
}
