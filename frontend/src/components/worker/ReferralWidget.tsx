import React, { useState } from 'react';
import { Copy, Check, Users, Gift } from 'lucide-react';

interface ReferralWidgetProps {
  referralCode: string;
  totalEarned: number;
  totalReferrals: number;
}

export const ReferralWidget: React.FC<ReferralWidgetProps> = ({
  referralCode,
  totalEarned,
  totalReferrals,
}) => {
  const [copied, setCopied] = useState(false);
  const referralLink = `${window.location.origin}/register?ref=${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl overflow-hidden relative">
      {/* Background glow decorator */}
      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />

      <h3 className="text-lg font-bold text-white flex items-center gap-2">
        <Gift className="w-5 h-5 text-indigo-400" />
        Invite Friends, Earn Rewards
      </h3>
      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
        Share your unique referral link with others. You will get a $10 bonus once they register and complete their first task.
      </p>

      {/* Stats display */}
      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Referred</p>
          <div className="flex items-center gap-2 mt-1">
            <Users className="w-4 h-4 text-indigo-400" />
            <span className="text-xl font-bold text-white">{totalReferrals}</span>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Earned</p>
          <div className="flex items-center gap-2 mt-1">
            <Gift className="w-4 h-4 text-emerald-400" />
            <span className="text-xl font-bold text-white">${totalEarned}</span>
          </div>
        </div>
      </div>

      {/* Copy link bar */}
      <div className="mt-6">
        <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Share Link</label>
        <div className="flex gap-2 mt-1.5">
          <input
            type="text"
            readOnly
            value={referralLink}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            onClick={copyToClipboard}
            className={`px-4 rounded-lg flex items-center justify-center gap-2 text-xs font-semibold transition-all duration-200 ${
              copied
                ? 'bg-emerald-500 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
export default ReferralWidget;
