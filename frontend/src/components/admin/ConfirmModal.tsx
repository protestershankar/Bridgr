import React, { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => void;
  title: string;
  message: string;
  confirmText?: string;
  requireReason?: boolean;
  placeholderReason?: string;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  requireReason = false,
  placeholderReason = 'Please explain the reason for this decision...',
}) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setError('A justification reason is required.');
      return;
    }
    setError('');
    onConfirm(reason.trim());
    setReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-hidden animate-zoom-in font-sans">
        {/* Top Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-550 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-normal">{title}</h3>
              <p className="text-[11px] text-slate-450 mt-0.5">{message}</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-500 hover:text-slate-300 transition-colors rounded-lg p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Optional Reason Textarea */}
        {requireReason && (
          <div className="mt-4 mb-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Reason / Justification
            </label>
            <textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (e.target.value.trim()) setError('');
              }}
              placeholder={placeholderReason}
              rows={3}
              className="w-full bg-slate-955 border border-slate-800 focus:border-amber-500/40 rounded-xl p-3 text-xs text-white outline-none transition-colors resize-none placeholder:text-slate-600"
            />
            {error && (
              <p className="text-[10px] text-rose-455 font-bold mt-1">
                {error}
              </p>
            )}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-2.5 mt-6 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-550 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-amber-900/10"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
