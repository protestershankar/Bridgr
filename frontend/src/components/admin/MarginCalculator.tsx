import React from 'react';
import { DollarSign, Percent, Shield, Wallet } from 'lucide-react';

interface MarginCalculatorProps {
  clientBudget: number;
  marginPercentage: number;
  onClientBudgetChange: (val: number) => void;
  onMarginPercentageChange: (val: number) => void;
  platformMargin: number;
  workerBudget: number;
}

export const MarginCalculator: React.FC<MarginCalculatorProps> = ({
  clientBudget,
  marginPercentage,
  onClientBudgetChange,
  onMarginPercentageChange,
  platformMargin,
  workerBudget,
}) => {
  return (
    <div className="space-y-4 font-sans text-slate-100">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1">
            Client Budget (USD)
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="number"
              value={clientBudget || ''}
              onChange={(e) => onClientBudgetChange(Math.max(0, Number(e.target.value)))}
              className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-500 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white outline-none transition-colors"
              placeholder="0"
            />
          </div>
        </div>
        <div>
          <label className="block text-[9px] text-slate-500 font-bold uppercase tracking-wider mb-1">
            Margin Percentage (%)
          </label>
          <div className="relative">
            <Percent className="absolute left-3 top-3.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="number"
              max={100}
              min={0}
              value={marginPercentage || ''}
              onChange={(e) => onMarginPercentageChange(Math.min(100, Math.max(0, Number(e.target.value))))}
              className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-500 rounded-xl pl-8 pr-3 py-2.5 text-xs text-white outline-none transition-colors"
              placeholder="0"
            />
          </div>
        </div>
      </div>

      {/* Outputs */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 bg-slate-955 border border-slate-850 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[10px] text-slate-455 font-semibold">Platform Margin</span>
          </div>
          <span className="text-xs font-bold text-white">${platformMargin.toFixed(2)}</span>
        </div>
        <div className="p-3 bg-slate-955 border border-slate-850 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-emerald-450" />
            <span className="text-[10px] text-slate-455 font-semibold">Worker Budget</span>
          </div>
          <span className="text-xs font-bold text-emerald-455">${workerBudget.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default MarginCalculator;
