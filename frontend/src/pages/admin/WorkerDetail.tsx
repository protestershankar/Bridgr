import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  FileDown, 
  Calendar, 
  AlertCircle, 
  ShieldCheck, 
  Loader2 
} from 'lucide-react';

interface WorkerUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
}

interface Skill {
  id: string;
  name: string;
}

interface WorkerDocument {
  id: string;
  filename: string;
  file_url: string;
  created_at: string;
}

interface WorkerDetail {
  id: string;
  user: WorkerUser;
  phone: string | null;
  city: string | null;
  bio: string | null;
  experience: string | null;
  verification_status: 'approved' | 'pending' | 'rejected' | 'flagged' | 'suspended';
  verification_reason: string | null;
  created_at: string;
  updated_at: string;
  skills: Skill[];
  documents: WorkerDocument[];
}

export const WorkerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Modal triggers
  const [modalOpen, setModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<string>('');

  // Toast popups
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // 1. Fetch Worker Profile details
  const { data: worker, isLoading, isError } = useQuery<WorkerDetail>({
    queryKey: ['adminWorkerDetail', id],
    queryFn: async () => {
      const { data } = await apiClient.get<WorkerDetail>(`/admin/workers/${id}`);
      return data;
    },
    enabled: !!id,
  });

  // 2. Patch worker verification status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ status, reason }: { status: string; reason?: string }) => {
      const { data: res } = await apiClient.patch(`/admin/workers/${id}/verification`, {
        status,
        reason,
      });
      return res;
    },
    onSuccess: (updatedWorker) => {
      triggerToast(`Worker status successfully updated to ${updatedWorker.verification_status}!`, 'success');
      queryClient.invalidateQueries({ queryKey: ['adminWorkerDetail', id] });
      queryClient.invalidateQueries({ queryKey: ['adminWorkersList'] });
    },
    onError: (err: any) => {
      triggerToast(err.response?.data?.detail || 'Failed to update verification status.', 'error');
    },
  });

  const openConfirmation = (status: string) => {
    setTargetStatus(status);
    setModalOpen(true);
  };

  const handleConfirmStatusChange = (reason?: string) => {
    updateStatusMutation.mutate({
      status: targetStatus,
      reason,
    });
    setModalOpen(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-slate-500 font-sans">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <span className="text-xs font-semibold">Loading worker profile file details...</span>
      </div>
    );
  }

  if (isError || !worker) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 text-center font-sans">
        <AlertCircle className="w-10 h-10 text-rose-455" />
        <div>
          <h3 className="text-base font-bold text-white">Worker profile error</h3>
          <p className="text-xs text-slate-400 mt-1">This worker record was not found or has been removed.</p>
        </div>
        <button 
          onClick={() => navigate('/admin/workers')} 
          className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Directory
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans max-w-5xl relative">
      {/* Toast message container */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
          toastType === 'success' 
            ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-450' 
            : 'bg-rose-955/80 border-rose-500/30 text-rose-455'
        }`}>
          {toastType === 'success' ? (
            <ShieldCheck className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Back to workers button */}
      <div>
        <button
          onClick={() => navigate('/admin/workers')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Directory
        </button>
      </div>

      {/* Header Info Banner */}
      <div className="p-8 rounded-2xl border border-slate-850 bg-slate-900/60 backdrop-blur-md shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shrink-0 font-bold text-xl uppercase">
            {worker.user.first_name?.[0] || 'U'}{worker.user.last_name?.[0] || 'P'}
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-white">
              {worker.user.first_name && worker.user.last_name 
                ? `${worker.user.first_name} ${worker.user.last_name}` 
                : 'Uncompleted basic profile'}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-slate-550" /> {worker.user.email}</span>
              {worker.phone && <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-slate-550" /> {worker.phone}</span>}
              {worker.city && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-550" /> {worker.city}</span>}
            </div>
          </div>
        </div>

        {/* Verification Status controls */}
        <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-450 font-semibold">Verification status:</span>
            <StatusBadge status={worker.verification_status} />
          </div>
          {worker.verification_reason && (
            <div className="max-w-xs text-right bg-slate-950 p-2.5 rounded-lg border border-slate-850 text-[10px] text-slate-400 font-medium">
              <span className="font-bold text-rose-455 block mb-0.5">Audit Comment:</span>
              {worker.verification_reason}
            </div>
          )}
        </div>
      </div>

      {/* Main split details grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left main profile block */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Bio */}
          <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Worker Bio</h3>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              {worker.bio || 'This worker has not completed their biography statement.'}
            </p>
          </div>

          {/* Work Experience */}
          <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Professional Experience</h3>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
              {worker.experience || 'This worker has not entered experience details.'}
            </p>
          </div>

          {/* Uploaded Verification Documents */}
          <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Uploaded Verification Files</h3>
            {worker.documents.length === 0 ? (
              <div className="text-xs text-slate-500 italic p-4 border border-dashed border-slate-850 rounded-xl text-center">
                No verification files or resumes have been uploaded by this worker.
              </div>
            ) : (
              <div className="space-y-2">
                {worker.documents.map((doc) => (
                  <div key={doc.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">{doc.filename}</p>
                      <span className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-1 font-semibold">
                        <Calendar className="w-3.5 h-3.5" /> Uploaded {new Date(doc.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {/* Pre-signed URL secure download trigger */}
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-indigo-400 hover:text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all"
                    >
                      <FileDown className="w-3.5 h-3.5" /> Download Securely
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right side verification control board */}
        <div className="space-y-6">
          {/* Action buttons board */}
          <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Audit Verifications</h3>
            <p className="text-[10px] text-slate-500 leading-normal font-semibold">
              Select verification changes for this worker profile. Reject or Flag state modifications will prompt for reason inputs.
            </p>
            <div className="space-y-2.5 pt-2">
              <button
                onClick={() => openConfirmation('approved')}
                disabled={worker.verification_status === 'approved'}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-555 text-white font-semibold text-xs transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Approve Worker
              </button>
              <button
                onClick={() => openConfirmation('rejected')}
                disabled={worker.verification_status === 'rejected'}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-555 text-white font-semibold text-xs transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Reject Application
              </button>
              <button
                onClick={() => openConfirmation('flagged')}
                disabled={worker.verification_status === 'flagged'}
                className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-555 text-white font-semibold text-xs transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Flag Profile
              </button>
              <button
                onClick={() => openConfirmation('suspended')}
                disabled={worker.verification_status === 'suspended'}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-white font-semibold text-xs transition-colors disabled:opacity-30 disabled:pointer-events-none"
              >
                Suspend Account
              </button>
            </div>
          </div>

          {/* Skills Checklist tagger */}
          <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Skills Tags</h3>
            <div className="flex flex-wrap gap-2 pt-1.5">
              {worker.skills.length > 0 ? (
                worker.skills.map((s) => (
                  <span 
                    key={s.id} 
                    className="px-2.5 py-1 bg-slate-950 border border-slate-850 text-[10px] rounded-lg text-slate-350 font-bold"
                  >
                    {s.name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-600 italic">No skills listed</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action modal */}
      <ConfirmModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmStatusChange}
        title={`Set worker status to: ${targetStatus}?`}
        message={`Are you sure you want to change this worker's verification state to ${targetStatus}?`}
        confirmText="Confirm State Update"
        requireReason={targetStatus === 'rejected' || targetStatus === 'flagged'}
        placeholderReason={`Provide the auditing reason for ${targetStatus} status update...`}
      />
    </div>
  );
};

export default WorkerDetail;
