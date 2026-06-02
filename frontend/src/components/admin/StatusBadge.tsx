import React from 'react';

interface StatusBadgeProps {
  status: 'approved' | 'pending' | 'rejected' | 'flagged' | 'suspended' | string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toLowerCase();

  let styles = '';
  switch (normalized) {
    case 'approved':
      styles = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-450';
      break;
    case 'pending':
      styles = 'bg-amber-500/10 border-amber-500/30 text-amber-400';
      break;
    case 'rejected':
      styles = 'bg-rose-500/10 border-rose-500/30 text-rose-455';
      break;
    case 'flagged':
      styles = 'bg-orange-500/10 border-orange-500/30 text-orange-400';
      break;
    case 'suspended':
      styles = 'bg-slate-500/10 border-slate-500/30 text-slate-400';
      break;
    default:
      styles = 'bg-slate-500/10 border-slate-500/30 text-slate-400';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border backdrop-blur-sm ${styles}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 animate-pulse" />
      {normalized}
    </span>
  );
};

export default StatusBadge;
