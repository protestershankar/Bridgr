import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { submitClientJob } from '../../api/jobs';
import { JobBriefForm } from '../../components/client/JobBriefForm';
import { ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';

export const SubmitJob: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const mutation = useMutation({
    mutationFn: submitClientJob,
    onSuccess: () => {
      triggerToast('Job brief submitted successfully! Redirection in progress...');
      queryClient.invalidateQueries({ queryKey: ['clientJobsList'] });
      queryClient.invalidateQueries({ queryKey: ['clientJobsDashboard'] });
      setTimeout(() => {
        navigate('/c/jobs');
      }, 1500);
    },
    onError: (err: any) => {
      triggerToast(err.response?.data?.detail || 'Failed to submit job brief.', 'error');
    }
  });

  return (
    <PageWrapper>
      <div className="space-y-6 font-sans text-slate-100 max-w-4xl relative">
        {toast && (
          <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
            toast.type === 'success' 
              ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-450' 
              : 'bg-rose-955/80 border-rose-500/30 text-rose-455'
          }`}>
            {toast.type === 'success' ? <ShieldCheck className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        )}

        <div>
          <button
            onClick={() => navigate('/c/jobs')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Jobs
          </button>
        </div>

        <div className="max-w-3xl">
          <JobBriefForm 
            onSubmit={(data) => mutation.mutate(data)} 
            isSubmitting={mutation.isPending} 
          />
        </div>
      </div>
    </PageWrapper>
  );
};

export default SubmitJob;
