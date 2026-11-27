import React from 'react';
import { Zap, Sparkles, Droplets, Wrench, ArrowUpRight } from 'lucide-react';

const CATEGORY_MAP = {
  Electricity: {
    icon: Zap,
    bg: 'bg-unisolve-yellow',
    accentColor: '#D8AE68',
  },
  Cleanliness: {
    icon: Sparkles,
    bg: 'bg-unisolve-mint',
    accentColor: '#78B99B',
  },
  Water: {
    icon: Droplets,
    bg: 'bg-unisolve-blue',
    accentColor: '#8CB8E8',
  },
  Infrastructure: {
    icon: Wrench,
    bg: 'bg-unisolve-lavender',
    accentColor: '#B094D6',
  },
};

export default function CategoryCard({ category, count = 0, onClick }) {
  const config = CATEGORY_MAP[category] || {
    icon: Wrench,
    bg: 'bg-unisolve-lightGrey',
    accentColor: '#171717',
  };
  const Icon = config.icon;

  return (
    <div
      onClick={onClick}
      className={`
        ${config.bg} rounded-3xl p-5 flex flex-col justify-between
        transition-all duration-200 hover:-translate-y-0.5 shadow-card cursor-pointer group
      `}
    >
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#171717]">
          <Icon size={18} strokeWidth={2.2} />
        </div>
        <div className="w-6 h-6 rounded-full bg-white/40 flex items-center justify-center text-[#171717] opacity-0 group-hover:opacity-100 transition-opacity">
          <ArrowUpRight size={14} />
        </div>
      </div>

      <div className="mt-5">
        <h3 className="font-heading font-bold text-sm text-[#171717]">
          {category}
        </h3>
        <p className="text-xs text-[#171717]/70 mt-0.5">
          {count} {count === 1 ? 'open issue' : 'open issues'}
        </p>
      </div>
    </div>
  );
}
