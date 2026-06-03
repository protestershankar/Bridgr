import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getWorkerById, patchWorkerVerification, WorkerProfile } from '../../api/workers';
import { VerificationActions } from '../../components/admin/VerificationActions';
import StatusBadge from '../../components/admin/StatusBadge';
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
import PageWrapper from '../../components/layout/PageWrapper';

export const WorkerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const { data: worker, isLoading, isError } = useQuery<WorkerProfile>({
    queryKey: ['workerDetail', id],
    queryFn: () => getWorkerById(id!),
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (payload: { status: any; reason?: string; notes?: string }) => {
      return patchWorkerVerification(id!, {
        verification_status: payload.status,
        rejection_reason: payload.reason,
        admin_notes: payload.notes,
      });
    },
    onSuccess: (updatedWorker) => {
      triggerToast(`Worker status updated to ${updatedWorker.verification_status}!`, 'success');
      queryClient.invalidateQueries({ queryKey: ['workerDetail', id] });
      queryClient.invalidateQueries({ queryKey: ['pendingWorkersQueue'] });
    },
    onError: (err: any) => {
      triggerToast(err.response?.data?.detail || 'Failed to update verification status.', 'error');
    },
  });

  if (isLoading) {
    return (
      <PageWrapper>
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-slate-500 font-sans">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <span className="text-xs font-semibold">Loading worker profile dossier...</span>
        </div>
      </PageWrapper>
    );
  }

  if (isError || !worker) {
    return (
      <PageWrapper>
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 text-center font-sans">
          <AlertCircle className="w-10 h-10 text-rose-455" />
          <div>
            <h3 className="text-base font-bold text-white">Worker Profile Not Found</h3>
            <p className="text-xs text-slate-400 mt-1">This worker record does not exist or has been removed.</p>
          </div>
          <button 
            onClick={() => navigate('/admin/verify')} 
            className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Queue
          </button>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="space-y-6 font-sans max-w-5xl relative text-slate-100">
        {toastMessage && (
          <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
            toastType === 'success' 
              ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-400' 
              : 'bg-rose-955/80 border-rose-500/30 text-rose-455'
          }`}>
            {toastType === 'success' ? <ShieldCheck className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span className="text-xs font-semibold">{toastMessage}</span>
          </div>
        )}

        <div>
          <button
            onClick={() => navigate('/admin/verify')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Verification Queue
          </button>
        </div>

        <div className="p-8 rounded-2xl border border-slate-850 bg-slate-900/60 backdrop-blur-md shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shrink-0 font-bold text-xl uppercase">
              {worker.user?.first_name?.[0] || 'W'}{worker.user?.last_name?.[0] || 'P'}
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-white">
                {worker.full_name || `${worker.user?.first_name || ''} ${worker.user?.last_name || ''}`}
              </h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><Mail className="w-4 h-4 text-slate-550" /> {worker.user?.email}</span>
                {worker.phone && <span className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-slate-550" /> {worker.phone}</span>}
                {worker.city && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-slate-550" /> {worker.city}</span>}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-450 font-semibold">Verification status:</span>
              <StatusBadge status={worker.verification_status} />
            </div>
            {worker.rejection_reason && (
              <div className="max-w-xs text-right bg-slate-950 p-2.5 rounded-lg border border-slate-850 text-[10px] text-slate-400 font-medium">
                <span className="font-bold text-rose-455 block mb-0.5">Rejection Reason:</span>
                {worker.rejection_reason}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Worker Bio</h3>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                {worker.bio || 'This worker has not completed their biography.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Professional Experience</h3>
              <p className="text-xs text-slate-350">
                <span className="text-[10px] text-slate-500 uppercase tracking-wide block font-bold">Years of Experience</span>
                {worker.experience_years || 'Not provided'}
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Credentials & Files</h3>
              {worker.documents?.length === 0 ? (
                <div className="text-xs text-slate-550 italic p-4 border border-dashed border-slate-850 rounded-xl text-center">
                  No verification documents or resume uploaded.
                </div>
              ) : (
                <div className="space-y-2">
                  {worker.documents?.map((doc) => (
                    <div key={doc.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">{doc.filename}</p>
                        <span className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-1 font-semibold">
                          <Calendar className="w-3.5 h-3.5" /> Uploaded {new Date(doc.uploaded_at).toLocaleDateString()}
                        </span>
                      </div>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-indigo-400 hover:text-white rounded-xl text-[10px] font-bold flex items-center gap-1.5 transition-all"
                      >
                        <FileDown className="w-3.5 h-3.5" /> View / Download
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <VerificationActions
              currentStatus={worker.verification_status}
              isSubmitting={updateStatusMutation.isPending}
              onSubmit={(payload) => updateStatusMutation.mutate({
                status: payload.verification_status,
                reason: payload.rejection_reason,
                notes: payload.admin_notes,
              })}
            />

            <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Skills Profile</h3>
              <div className="flex flex-wrap gap-2 pt-1.5">
                {worker.skills?.length > 0 ? (
                  worker.skills.map((s, idx) => (
                    <span 
                      key={idx} 
                      className="px-2.5 py-1 bg-slate-950 border border-slate-850 text-[10px] rounded-lg text-slate-350 font-bold"
                    >
                      {s.skill?.name} ({s.proficiency_level})
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-550 italic">No skills listed</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default WorkerDetail;
