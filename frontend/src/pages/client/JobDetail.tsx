import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getClientJobDetail, ClientJob } from '../../api/jobs';
import { ArrowLeft, Loader2, AlertCircle, Calendar, DollarSign, Clock, Users, Award } from 'lucide-react';
import PageWrapper from '../../components/layout/PageWrapper';

export const JobDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: job, isLoading, isError } = useQuery<ClientJob>({
    queryKey: ['clientJobDetail', id],
    queryFn: () => getClientJobDetail(id!),
    enabled: !!id,
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-500/10 border-blue-500/20 text-blue-400';
      case 'under_review':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'worker_listing_created':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'assigned':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450';
      case 'in_progress':
        return 'bg-purple-500/10 border-purple-500/20 text-purple-400';
      case 'completed':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450';
      default:
        return 'bg-slate-500/10 border-slate-500/20 text-slate-400';
    }
  };

  if (isLoading) {
    return (
      <PageWrapper>
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3 text-slate-550">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-xs font-semibold">Loading job details...</p>
        </div>
      </PageWrapper>
    );
  }

  if (isError || !job) {
    return (
      <PageWrapper>
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 text-center">
          <AlertCircle className="w-10 h-10 text-rose-500" />
          <div>
            <h3 className="text-base font-bold text-white">Job Detail Error</h3>
            <p className="text-xs text-slate-400 mt-1">This job was not found or is restricted.</p>
          </div>
          <button 
            onClick={() => navigate('/c/jobs')} 
            className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Jobs
          </button>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="space-y-6 font-sans text-slate-100 max-w-4xl">
        {/* Back Link */}
        <div>
          <button
            onClick={() => navigate('/c/jobs')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to My Jobs
          </button>
        </div>

        {/* Header Block */}
        <div className="p-8 rounded-2xl border border-slate-850 bg-slate-900/60 backdrop-blur-md shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${getStatusBadge(job.status)}`}>
                {job.status.replace(/_/g, ' ')}
              </span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                Priority: {job.priority}
              </span>
            </div>
            <h1 className="text-xl font-bold text-white">{job.title}</h1>
            <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-550" /> 
              Submitted on {new Date(job.created_at).toLocaleDateString()}
            </p>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-850/60 shrink-0 space-y-1">
            <span className="text-[9px] text-slate-500 font-bold uppercase block tracking-wider">Allocated Budget</span>
            <span className="text-xl font-bold text-white flex items-center gap-0.5">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              {job.budget.toLocaleString()} <span className="text-xs text-slate-400 font-normal ml-0.5">{job.currency}</span>
            </span>
          </div>
        </div>

        {/* Content Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Detailed Description</h3>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {/* Deliverables */}
            {job.deliverables && (
              <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Key Deliverables</h3>
                <p className="text-xs text-slate-350 leading-relaxed whitespace-pre-line">
                  {job.deliverables}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar parameters */}
          <div className="space-y-6">
            {/* Job Metadata */}
            <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project Parameters</h3>
              
              <div className="space-y-3.5">
                {job.timeline && (
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Clock className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Estimated Timeline</p>
                      <p className="font-semibold text-white mt-0.5">{job.timeline}</p>
                    </div>
                  </div>
                )}

                {job.team_size && (
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Users className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Suggested Team Size</p>
                      <p className="font-semibold text-white mt-0.5">{job.team_size}</p>
                    </div>
                  </div>
                )}

                {job.payment_type && (
                  <div className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Award className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Payment Type</p>
                      <p className="font-semibold text-white mt-0.5">{job.payment_type}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <Calendar className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Target Deadline</p>
                    <p className="font-semibold text-white mt-0.5">
                      {new Date(job.deadline).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Required Skills</h3>
              <div className="flex flex-wrap gap-2 pt-1">
                {(job.skills || job.required_skills || []).map((s, idx) => (
                  <span 
                    key={idx} 
                    className="px-2.5 py-1 bg-slate-950 border border-slate-850 text-[10px] rounded-lg text-slate-300 font-bold"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default JobDetail;
