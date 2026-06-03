import React, { useState } from 'react';
import { VerificationUpdatePayload } from '../../api/workers';
import { ShieldCheck, MessageSquare, AlertCircle } from 'lucide-react';

interface VerificationActionsProps {
  currentStatus: 'pending' | 'under_review' | 'approved' | 'rejected' | 'flagged' | 'suspended';
  onSubmit: (payload: VerificationUpdatePayload) => void;
  isSubmitting?: boolean;
}

export const VerificationActions: React.FC<VerificationActionsProps> = ({
  currentStatus,
  onSubmit,
  isSubmitting = false,
}) => {
  const [status, setStatus] = useState<VerificationUpdatePayload['verification_status']>(currentStatus);
  const [notes, setNotes] = useState('');
  const [reason, setReason] = useState('');

  const statuses: { value: VerificationUpdatePayload['verification_status']; label: string; color: string }[] = [
    { value: 'under_review', label: 'Under Review', color: 'bg-indigo-600 hover:bg-indigo-500 border-indigo-500' },
    { value: 'approved', label: 'Approve', color: 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500' },
    { value: 'rejected', label: 'Reject', color: 'bg-rose-600 hover:bg-rose-500 border-rose-500' },
    { value: 'flagged', label: 'Flag', color: 'bg-amber-600 hover:bg-amber-500 border-amber-500' },
    { value: 'suspended', label: 'Suspend', color: 'bg-slate-700 hover:bg-slate-605 border-slate-600' },
  ];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      verification_status: status,
      admin_notes: notes.trim() || undefined,
      rejection_reason: status === 'rejected' ? reason.trim() : undefined,
    });
  };

  return (
    <form onSubmit={handleFormSubmit} className="p-6 rounded-2xl border border-slate-850 bg-slate-900/50 space-y-5 font-sans">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-indigo-400" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Update Profile Status</h3>
      </div>

      {/* Status selection buttons */}
      <div className="space-y-2">
        <label className="text-[10px] text-slate-500 font-bold uppercase">Target Status</label>
        <div className="grid grid-cols-2 gap-2">
          {statuses.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setStatus(item.value)}
              className={`px-3 py-2 border rounded-xl text-xs font-semibold transition-all ${
                status === item.value
                  ? `${item.color} text-white border-transparent shadow-lg`
                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:bg-slate-850'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Admin Notes */}
      <div className="space-y-2">
        <label className="text-[10px] text-slate-500 font-bold uppercase flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5" /> Admin Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter private admin verification notes..."
          rows={3}
          className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors resize-none"
        />
      </div>

      {/* Rejection Reason (only shown if status is rejected) */}
      {status === 'rejected' && (
        <div className="space-y-2 animate-fade-in">
          <label className="text-[10px] text-rose-455 font-bold uppercase flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" /> Rejection Reason (Public-Facing)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why the profile was rejected..."
            required
            rows={3}
            className="w-full bg-slate-955 border border-rose-500/30 focus:border-rose-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors resize-none"
          />
        </div>
      )}

      {/* Action Submit */}
      <button
        type="submit"
        disabled={isSubmitting || status === currentStatus}
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-900/10 disabled:opacity-40 disabled:pointer-events-none"
      >
        {isSubmitting ? 'Updating Queue...' : 'Commit Status Modification'}
      </button>
    </form>
  );
};
