import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { getAdminClientJobById, createWorkerListing } from '../../api/jobs';
import { MarginCalculator } from '../../components/admin/MarginCalculator';
import { 
  ArrowLeft, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  Check, 
  Eye, 
  Loader2, 
  AlertCircle
} from 'lucide-react';

interface ClientJob {
  id: string;
  title: string;
  description: string;
  required_skills: string[];
  skills?: string[];
  budget: number;
  currency: string;
  deadline: string;
  priority: string;
  status: string;
}

export const JobConversion: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Worker facing builder states
  const [workerTitle, setWorkerTitle] = useState('');
  const [workerDescription, setWorkerDescription] = useState('');
  const [visibility, setVisibility] = useState('public');
  
  // Margin Calculator states
  const [clientBudget, setClientBudget] = useState(1500);
  const [marginPercentage, setMarginPercentage] = useState(15);
  const [platformMargin, setPlatformMargin] = useState(225);
  const [workerBudget, setWorkerBudget] = useState(1275);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Fetch client job details
  const { data: job, isLoading, isError } = useQuery<ClientJob>({
    queryKey: ['adminJobDetailForConversion', id],
    queryFn: () => getAdminClientJobById(id!) as any,
    enabled: !!id,
  });

  // Sync inputs when client job loads
  useEffect(() => {
    if (job) {
      setWorkerTitle(`[Verified Contract] ${job.title}`);
      setWorkerDescription(`Looking for certified specialists to deliver: ${job.description}`);
      setClientBudget(job.budget || 1500);
    }
  }, [job]);

  // Live calculation effect
  useEffect(() => {
    const margin = (clientBudget * marginPercentage) / 100;
    setPlatformMargin(margin);
    setWorkerBudget(clientBudget - margin);
  }, [clientBudget, marginPercentage]);

  // Publish Listing Mutation
  const publishMutation = useMutation({
    mutationFn: (payload: any) => createWorkerListing(id!, payload),
    onSuccess: () => {
      triggerToast('Job listing published to worker pool successfully!');
      setTimeout(() => navigate('/admin/client-jobs'), 1500);
    },
    onError: (err: any) => {
      triggerToast(err.response?.data?.detail || 'Failed to publish worker listing.');
    }
  });

  const handlePublish = () => {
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
        <p className="text-xs text-slate-400">Loading client job specs...</p>
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center space-y-4 text-slate-100">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Client job listing not found</h2>
        <button onClick={() => navigate('/admin/client-jobs')} className="px-4 py-2 bg-slate-800 rounded-xl text-xs">
          Back to client jobs
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 text-slate-100 font-sans">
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
            Client Job Conversion
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Convert client project briefs into premium worker listings, configure margins, and establish visibility gates.
          </p>
        </div>
      </div>

      {/* Main split layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Side: Original Client Job */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-400" /> Original Project Brief
              </h3>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-350 border border-slate-700">
                {job.status}
              </span>
            </div>

            {/* Title */}
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Project Title</p>
              <p className="text-sm font-bold text-white mt-1.5">{job.title}</p>
            </div>

            {/* Description */}
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Description Scope</p>
              <p className="text-xs text-slate-305 leading-relaxed mt-2 bg-slate-950/20 border border-slate-850 rounded-xl p-3.5">
                {job.description}
              </p>
            </div>

            {/* Skills */}
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Required Skills</p>
              <div className="flex flex-wrap gap-2">
                {(job.skills || job.required_skills || []).map((skill, idx) => (
                  <span 
                    key={idx} 
                    className="px-3 py-1 bg-slate-950/40 text-slate-300 border border-slate-850 rounded-xl text-xs font-semibold"
                  >
                    {skill}
                  </span>
                )) || <span className="text-xs text-slate-500 italic">No skills specified</span>}
              </div>
            </div>

            {/* Budget & Deadline Info Grid */}
            <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4.5">
              <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-3">
                <p className="text-[9px] font-bold text-slate-550 uppercase tracking-wider">Client Budget</p>
                <p className="text-xs font-bold text-white flex items-center gap-1 mt-1">
                  <DollarSign className="w-4 h-4 text-slate-500" />
                  {job.budget?.toLocaleString()} {job.currency}
                </p>
              </div>
              <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-3">
                <p className="text-[9px] font-bold text-slate-550 uppercase tracking-wider">Client Deadline</p>
                <p className="text-xs font-bold text-white flex items-center gap-1.5 mt-1">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  {new Date(job.deadline).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Right Side: Worker Listing Builder */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-5 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" /> Worker Listing Builder
            </h3>

            {/* Facing Title */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Worker Facing Title
              </label>
              <input
                type="text"
                value={workerTitle}
                onChange={e => setWorkerTitle(e.target.value)}
                className="w-full bg-slate-955 border border-slate-800 focus:border-cyan-550 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
                placeholder="Title seen by applicants..."
              />
            </div>

            {/* Facing Description */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Worker Facing Description
              </label>
              <textarea
                value={workerDescription}
                onChange={e => setWorkerDescription(e.target.value)}
                rows={4}
                className="w-full bg-slate-955 border border-slate-800 focus:border-cyan-550 rounded-xl p-4 text-xs text-white outline-none transition-colors resize-none"
                placeholder="Description seen by applicants..."
              />
            </div>

            {/* Visibility & Gate limits */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Listing Visibility
              </label>
              <select
                value={visibility}
                onChange={e => setVisibility(e.target.value)}
                className="w-full bg-slate-955 border border-slate-800 focus:border-cyan-550 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
              >
                <option value="public">Public (All verified workers)</option>
                <option value="invite_only">Invite Only (Selected tier match)</option>
                <option value="internal">Internal Arbitrage Network Only</option>
              </select>
            </div>

            {/* Reusable Interactive Margin Calculator */}
            <div className="border-t border-slate-800 pt-4 space-y-3.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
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

            {/* Submission Stack */}
            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate('/admin/client-jobs')}
                className="py-2.5 px-5 border border-slate-750 hover:border-slate-600 bg-slate-950/20 text-slate-300 text-xs font-bold rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishMutation.isPending}
                className="py-2.5 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-550 hover:to-blue-550 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                {publishMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Publish Listing
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default JobConversion;
