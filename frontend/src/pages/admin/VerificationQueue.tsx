import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPendingWorkers, patchWorkerVerification, WorkerProfile } from '../../api/workers';
import { VerificationTable } from '../../components/admin/VerificationTable';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';

export const VerificationQueue: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedWorker, setSelectedWorker] = useState<WorkerProfile | null>(null);
  const [targetStatus, setTargetStatus] = useState<'approved' | 'rejected' | 'flagged' | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const { data: pendingWorkers, isLoading } = useQuery<WorkerProfile[]>({
    queryKey: ['pendingWorkersQueue'],
    queryFn: getPendingWorkers,
  });

  const mutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: any; reason?: string }) => {
      return patchWorkerVerification(id, {
        verification_status: status,
        rejection_reason: reason,
        admin_notes: `Processed from verification queue.`,
      });
    },
    onSuccess: (updated) => {
      triggerToast(`Worker status updated to ${updated.verification_status} successfully!`);
      queryClient.invalidateQueries({ queryKey: ['pendingWorkersQueue'] });
    },
    onError: (err: any) => {
      triggerToast(err.response?.data?.detail || 'Failed to update status.', 'error');
    }
  });

  const handleApprove = (worker: WorkerProfile) => {
    setSelectedWorker(worker);
    setTargetStatus('approved');
    setModalOpen(true);
  };

  const handleReject = (worker: WorkerProfile) => {
    setSelectedWorker(worker);
    setTargetStatus('rejected');
    setModalOpen(true);
  };

  const handleFlag = (worker: WorkerProfile) => {
    setSelectedWorker(worker);
    setTargetStatus('flagged');
    setModalOpen(true);
  };

  const handleConfirmAction = (reason?: string) => {
    if (!selectedWorker || !targetStatus) return;
    mutation.mutate({
      id: selectedWorker.id,
      status: targetStatus,
      reason,
    });
    setModalOpen(false);
  };

  return (
    <PageWrapper>
      <div className="space-y-6 font-sans text-slate-100 relative">
        {toast && (
          <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
            toast.type === 'success' 
              ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-400' 
              : 'bg-rose-955/80 border-rose-500/30 text-rose-455'
          }`}>
            {toast.type === 'success' ? <ShieldCheck className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Verification Queue
              <span className="text-[10px] px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full font-bold uppercase tracking-wider">
                {pendingWorkers?.length || 0} Pending
              </span>
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Audit onboarding profiles, skill sets, and ID credentials of new candidates.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-xs text-slate-400">Fetching candidates...</p>
          </div>
        ) : (
          <VerificationTable
            data={pendingWorkers || []}
            onView={(id) => navigate(`/admin/workers/${id}`)}
            onApprove={handleApprove}
            onReject={handleReject}
            onFlag={handleFlag}
          />
        )}

        {selectedWorker && targetStatus && (
          <ConfirmModal
            isOpen={modalOpen}
            onClose={() => setModalOpen(false)}
            onConfirm={handleConfirmAction}
            title={`${targetStatus === 'approved' ? 'Approve' : targetStatus === 'rejected' ? 'Reject' : 'Flag'} Candidate`}
            message={`Are you sure you want to change ${selectedWorker.full_name}'s status to ${targetStatus}?`}
            confirmText="Confirm"
            requireReason={targetStatus === 'rejected' || targetStatus === 'flagged'}
            placeholderReason={`Explain why the profile is being ${targetStatus}...`}
          />
        )}
      </div>
    </PageWrapper>
  );
};

export default VerificationQueue;
