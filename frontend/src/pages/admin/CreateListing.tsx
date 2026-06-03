import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getAdminClientJobs, createWorkerListing, ClientJob } from '../../api/jobs';
import { MarginCalculator } from '../../components/admin/MarginCalculator';
import { 
  ArrowLeft, 
  DollarSign, 
  Calendar, 
  Check, 
  Loader2
} from 'lucide-react';

export const CreateListing: React.FC = () => {
  const navigate = useNavigate();
  const [selectedJobId, setSelectedJobId] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Builder states
  const [workerTitle, setWorkerTitle] = useState('');
  const [workerDescription, setWorkerDescription] = useState('');
  
  // Margin Calculator states
  const [clientBudget, setClientBudget] = useState(0);
  const [marginPercentage, setMarginPercentage] = useState(15);
  const [platformMargin, setPlatformMargin] = useState(0);
  const [workerBudget, setWorkerBudget] = useState(0);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Fetch client jobs
  const { data: jobs, isLoading } = useQuery<ClientJob[]>({
    queryKey: ['adminClientJobsForDropdown'],
    queryFn: getAdminClientJobs,
  });

  const selectedJob = jobs?.find(j => j.id === selectedJobId);

  // Sync inputs when selected job changes
  useEffect(() => {
    if (selectedJob) {
      setWorkerTitle(`[Verified Contract] ${selectedJob.title}`);
      setWorkerDescription(`Looking for certified specialists to deliver: ${selectedJob.description}`);
      setClientBudget(selectedJob.budget);
    } else {
      setWorkerTitle('');
      setWorkerDescription('');
      setClientBudget(0);
    }
  }, [selectedJob]);

  // Live calculation effect
  useEffect(() => {
    const margin = (clientBudget * marginPercentage) / 100;
    setPlatformMargin(margin);
    setWorkerBudget(clientBudget - margin);
  }, [clientBudget, marginPercentage]);

  // Publish Mutation
  const publishMutation = useMutation({
    mutationFn: (payload: any) => createWorkerListing(selectedJobId, payload),
    onSuccess: () => {
      triggerToast('Job listing published to worker pool successfully!');
      setTimeout(() => navigate('/admin/client-jobs'), 1500);
    },
    onError: (err: any) => {
      triggerToast(err.response?.data?.detail || 'Failed to publish worker listing.');
    }
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobId) {
      triggerToast('Please select a client job first.');
      return;
    }
    publishMutation.mutate({
      worker_title: workerTitle.trim(),
      worker_description: workerDescription.trim(),
      worker_budget: workerBudget,
      margin_percentage: marginPercentage,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-955 flex flex-col items-center justify-center gap-3 text-slate-100">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-xs text-slate-400">Loading client job briefs...</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6 text-slate-100 font-sans">
      {/* Toast banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 border border-slate-850 rounded-xl shadow-2xl animate-slide-in">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <p className="text-xs text-white font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Header back button */}
      <div>
        <button
          onClick={() => navigate('/admin/client-jobs')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-semibold mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Client Jobs
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            Create Worker Listing
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Manually convert a client project brief, calculate platform margins, and publish the listing.
          </p>
        </div>
      </div>

      <form onSubmit={handlePublish} className="bg-slate-900 border border-slate-850 rounded-2xl p-8 space-y-6 shadow-xl">
        {/* Select Job Brief */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Select Submitted Job Brief
          </label>
          <select
            value={selectedJobId}
            onChange={e => setSelectedJobId(e.target.value)}
            className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
            required
          >
            <option value="">-- Choose a Client Job Submission --</option>
            {jobs?.filter(j => j.status === 'submitted' || j.status === 'under_review').map(job => (
              <option key={job.id} value={job.id}>
                {job.title} (${job.budget} USD)
              </option>
            ))}
          </select>
        </div>

        {selectedJob && (
          <div className="space-y-6 pt-4 border-t border-slate-850">
            {/* Show brief summary */}
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850 space-y-3.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Job Brief Summary</h3>
              <p className="text-xs text-slate-350 leading-relaxed">{selectedJob.description}</p>
              <div className="flex flex-wrap gap-4 text-[10px] text-slate-450 font-bold uppercase">
                <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-emerald-500" /> Client Budget: {selectedJob.budget} USD</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-slate-550" /> Deadline: {new Date(selectedJob.deadline).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Worker facing fields */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Worker Facing Title
              </label>
              <input
                type="text"
                value={workerTitle}
                onChange={e => setWorkerTitle(e.target.value)}
                className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Worker Facing Description
              </label>
              <textarea
                value={workerDescription}
                onChange={e => setWorkerDescription(e.target.value)}
                rows={4}
                className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-500 rounded-xl p-4 text-xs text-white outline-none transition-colors resize-none"
                required
              />
            </div>

            {/* Margin calculations */}
            <div className="space-y-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-405">
                Margin Calculations
              </p>
              <MarginCalculator 
                clientBudget={clientBudget}
                marginPercentage={marginPercentage}
                onClientBudgetChange={setClientBudget}
                onMarginPercentageChange={setMarginPercentage}
                platformMargin={platformMargin}
                workerBudget={workerBudget}
              />
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="pt-4 border-t border-slate-850 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/client-jobs')}
            className="py-2.5 px-5 border border-slate-750 hover:border-slate-600 bg-slate-955 text-slate-350 text-xs font-bold rounded-xl transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!selectedJobId || publishMutation.isPending}
            className="py-2.5 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-550 hover:to-blue-550 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
          >
            {publishMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            Publish Listing
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateListing;
