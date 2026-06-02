import React, { useState, useEffect } from 'react';
import { Calculator, Percent, DollarSign, Wallet, Shield } from 'lucide-react';

export const MarginCalculator: React.FC = () => {
  const [budget, setBudget] = useState<number>(1000);
  const [feePercentage, setFeePercentage] = useState<number>(15); // Platform fee default 15%
  const [workerPayout, setWorkerPayout] = useState<number>(850);
  const [platformMargin, setPlatformMargin] = useState<number>(150);

  useEffect(() => {
    const margin = (budget * feePercentage) / 100;
    setPlatformMargin(margin);
    setWorkerPayout(budget - margin);
  }, [budget, feePercentage]);

  return (
    <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl max-w-md">
      <h3 className="text-base font-bold text-white flex items-center gap-2 mb-6">
        <Calculator className="w-5 h-5 text-indigo-400" />
        Margin & Fee Calculator
      </h3>

      <div className="space-y-4">
        {/* Budget Input */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Project Budget (USD)</label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-9 pr-4 py-2 text-sm text-white outline-none transition-colors"
            />
          </div>
        </div>

        {/* Fee Percentage Input */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Platform Fee Percentage</label>
          <div className="relative">
            <Percent className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
            <input
              type="number"
              max={100}
              min={0}
              value={feePercentage}
              onChange={(e) => setFeePercentage(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-9 pr-4 py-2 text-sm text-white outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Breakdowns */}
      <div className="mt-6 space-y-3">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-400" />
            <span className="text-xs text-slate-400">Platform Margin ({feePercentage}%)</span>
          </div>
          <span className="text-sm font-bold text-white">${platformMargin.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-slate-400">Worker Payout</span>
          </div>
          <span className="text-sm font-bold text-emerald-400">${workerPayout.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
      </div>
    </div>
  );
};
export default MarginCalculator;
