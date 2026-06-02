import React from 'react';
import { ShieldCheck, Calendar } from 'lucide-react';

interface CertBadgeProps {
  name: string;
  issuer: string;
  dateEarned: string;
  isVerified?: boolean;
}

export const CertBadge: React.FC<CertBadgeProps> = ({
  name,
  issuer,
  dateEarned,
  isVerified = true,
}) => {
  return (
    <div className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-800 bg-slate-900/40">
      <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
        <ShieldCheck className="w-6 h-6" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-semibold text-white truncate leading-none">{name}</p>
          {isVerified && (
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
              VERIFIED
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400 mt-1 truncate">{issuer}</p>
        <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-1.5">
          <Calendar className="w-3 h-3" />
          <span>Earned {new Date(dateEarned).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};
export default CertBadge;
