import React, { useState } from 'react';
import { Sliders, Plus, Zap, Play, Check } from 'lucide-react';

interface AutomationBuilderProps {
  onSaveRule?: (rule: { name: string; trigger: string; action: string; isActive: boolean }) => void;
}

export const AutomationBuilder: React.FC<AutomationBuilderProps> = ({ onSaveRule }) => {
  const [name, setName] = useState('');
  const [trigger, setTrigger] = useState('user_registration');
  const [action, setAction] = useState('send_welcome_email');
  const [isActive, setIsActive] = useState(true);
  const [saved, setSaved] = useState(false);

  const triggers = [
    { value: 'user_registration', label: 'User Registration' },
    { value: 'skill_test_passed', label: 'Skill Test Passed' },
    { value: 'job_completed', label: 'Job Completed' },
    { value: 'milestone_submitted', label: 'Milestone Submitted' },
  ];

  const actions = [
    { value: 'send_welcome_email', label: 'Send Welcome Email' },
    { value: 'promote_tier', label: 'Promote Tier Profile' },
    { value: 'release_escrow', label: 'Release Escrow Payout' },
    { value: 'notify_channel', label: 'Notify Slack/Discord' },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (onSaveRule) {
      onSaveRule({ name, trigger, action, isActive });
    }

    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setName('');
    }, 2000);
  };

  return (
    <form onSubmit={handleSave} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl max-w-lg">
      <h3 className="text-base font-bold text-white flex items-center gap-2 mb-6">
        <Sliders className="w-5 h-5 text-indigo-400" />
        Create Automation Rule
      </h3>

      <div className="space-y-4">
        {/* Rule Name */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Rule Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Welcome onboard new workers"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-2 text-sm text-white outline-none transition-colors"
          />
        </div>

        {/* Trigger Select */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            When this happens (Trigger)
          </label>
          <select
            value={trigger}
            onChange={(e) => setTrigger(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors cursor-pointer"
          >
            {triggers.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        {/* Action Select */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
            <Play className="w-3.5 h-3.5 text-emerald-400" />
            Then execute this (Action)
          </label>
          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors cursor-pointer"
          >
            {actions.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
        </div>

        {/* Active Toggle */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-850 mt-4">
          <span className="text-xs text-slate-400 font-semibold">Enable rule immediately</span>
          <button
            type="button"
            onClick={() => setIsActive(!isActive)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
              isActive ? 'bg-indigo-600' : 'bg-slate-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                isActive ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={saved}
        className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 mt-6 flex items-center justify-center gap-2 ${
          saved
            ? 'bg-emerald-500 text-white'
            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/10'
        }`}
      >
        {saved ? (
          <>
            <Check className="w-4 h-4" />
            Rule Created Successfully
          </>
        ) : (
          <>
            <Plus className="w-4 h-4" />
            Create Rule
          </>
        )}
      </button>
    </form>
  );
};
export default AutomationBuilder;
