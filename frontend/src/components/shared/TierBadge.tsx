import React from 'react';
import { Award } from 'lucide-react';

interface TierBadgeProps {
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | string;
}

export const TierBadge: React.FC<TierBadgeProps> = ({ tier }) => {
  const getStyles = () => {
    switch (tier.toLowerCase()) {
      case 'bronze':
        return {
          bg: 'bg-amber-800/10 border-amber-700/30 text-amber-500',
          gradient: 'from-amber-700 to-amber-900',
          label: 'Bronze',
        };
      case 'silver':
        return {
          bg: 'bg-slate-400/10 border-slate-400/30 text-slate-300',
          gradient: 'from-slate-400 to-slate-600',
          label: 'Silver',
        };
      case 'gold':
        return {
          bg: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
          gradient: 'from-yellow-400 to-amber-500',
          label: 'Gold',
        };
      case 'platinum':
        return {
          bg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
          gradient: 'from-cyan-400 to-blue-500',
          label: 'Platinum',
        };
      default:
        return {
          bg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
          gradient: 'from-indigo-400 to-indigo-600',
          label: tier.charAt(0).toUpperCase() + tier.slice(1),
        };
    }
  };

  const style = getStyles();

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${style.bg}`}>
      <Award className="w-3.5 h-3.5" />
      <span className="tracking-wide">{style.label}</span>
    </span>
  );
};
export default TierBadge;
