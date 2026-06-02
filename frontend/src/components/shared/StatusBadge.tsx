import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStyles = () => {
    switch (status.toLowerCase()) {
      case 'open':
      case 'active':
      case 'passed':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'in_progress':
      case 'started':
      case 'pending':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'completed':
      case 'payout_completed':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'failed':
      case 'cancelled':
      case 'rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  const formatText = (text: string) => {
    return text.replace('_', ' ').toUpperCase();
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getStyles()}`}>
      {formatText(status)}
    </span>
  );
};
export default StatusBadge;
