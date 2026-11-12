import React from 'react';
import { Clock, Eye, Send, Wrench, CheckCircle2, XCircle, Archive } from 'lucide-react';

const statusConfigs = {
  pending: {
    label: 'Pending Review',
    icon: Clock,
    bg: 'bg-[#D2A62E]/15 text-[#684c06] border-[#D2A62E]/40',
    dot: 'bg-[#D2A62E]',
  },
  under_review: {
    label: 'Under Review',
    icon: Eye,
    bg: 'bg-[#C96735]/15 text-[#8f3a0f] border-[#C96735]/40',
    dot: 'bg-[#C96735]',
  },
  assigned: {
    label: 'Dept. Assigned',
    icon: Send,
    bg: 'bg-[#641B45]/15 text-[#641B45] border-[#641B45]/30',
    dot: 'bg-[#641B45]',
  },
  in_progress: {
    label: 'In Progress',
    icon: Wrench,
    bg: 'bg-[#68612B]/15 text-[#454516] border-[#68612B]/40',
    dot: 'bg-[#68612B]',
  },
  resolved: {
    label: 'Resolved',
    icon: CheckCircle2,
    bg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-600',
  },
  closed: {
    label: 'Closed',
    icon: Archive,
    bg: 'bg-[#32152D]/15 text-[#32152D] border-[#32152D]/30',
    dot: 'bg-[#32152D]',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    bg: 'bg-rose-100 text-rose-800 border-rose-300',
    dot: 'bg-rose-600',
  },
};

export default function StatusBadge({ status, size = 'md' }) {
  const normStatus = (status || 'pending').toLowerCase();
  const config = statusConfigs[normStatus] || statusConfigs.pending;
  const Icon = config.icon;

  const sizeClasses = size === 'sm'
    ? 'text-xs px-2.5 py-0.5 gap-1.5'
    : size === 'lg'
    ? 'text-sm px-4 py-1.5 gap-2 font-semibold'
    : 'text-xs px-3 py-1 gap-1.5 font-medium';

  return (
    <span
      className={`inline-flex items-center rounded-full border transition-all duration-200 ${config.bg} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} animate-pulse`} />
      <Icon className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      <span>{config.label}</span>
    </span>
  );
}
