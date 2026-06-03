import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import { Briefcase, Calendar, DollarSign, ArrowRight, Loader2, AlertCircle, Sparkles } from 'lucide-react';

interface ClientJob {
  id: string;
  title: string;
  description: string;
  required_skills: string[];
  budget: number;
  currency: string;
  deadline: string;
  priority: string;
  status: string;
  created_at: string;
}

export const AdminClientJobs: React.FC = () => {
  const navigate = useNavigate();

  const { data: jobs, isLoading, error } = useQuery<ClientJob[]>({
    queryKey: ['adminClientJobsList'],
    queryFn: async () => {
      const { data } = await apiClient.get<ClientJob[]>('/admin/client-jobs');
      return data;
    }
  });

  if (isLoading) {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[400px] text-slate-100">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-3" />
        <p className="text-xs text-slate-400">Fetching client job briefs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center space-y-4 text-slate-100">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Failed to load client job briefs</h2>
        <p className="text-xs text-slate-400">Please make sure the backend is active.</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 text-slate-100 font-sans max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <Briefcase className="w-6 h-6 text-indigo-400" />
          Client Job Submissions
        </h1>
        <p className="text-slate-400 text-xs mt-1">
          Review inbound client project specs, structure platforms markups, and post verified assignments to the worker marketplace.
        </p>
      </div>

      {!jobs || jobs.length === 0 ? (
        <div className="border border-dashed border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          <Sparkles className="w-10 h-10 text-slate-500 mx-auto mb-3" />
          <p className="text-sm">No client jobs submitted yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobs.map((job) => (
            <div 
              key={job.id} 
              className="bg-slate-900/60 border border-slate-850 hover:border-indigo-500/50 rounded-2xl p-5 shadow-xl transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex justify-between items-start">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-slate-800 text-slate-350 border border-slate-700">
                    {job.status}
                  </span>
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${
                    job.priority === 'high' ? 'text-rose-455' : job.priority === 'medium' ? 'text-amber-455' : 'text-slate-400'
                  }`}>
                    {job.priority} priority
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-snug">{job.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                    {job.description}
                  </p>
                </div>
                
                {/* Skills tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.required_skills?.slice(0, 3).map((skill, idx) => (
                    <span 
                      key={idx} 
                      className="px-2 py-0.5 bg-slate-950/40 text-slate-300 border border-slate-850 rounded text-[10px] font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                  {job.required_skills?.length > 3 && (
                    <span className="text-[10px] text-slate-500 font-semibold align-middle self-center">
                      +{job.required_skills.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-850 pt-4 flex items-center justify-between">
                <div className="flex gap-4">
                  <div>
                    <p className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Budget</p>
                    <p className="text-xs font-bold text-white flex items-center gap-0.5 mt-0.5">
                      <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                      {job.budget} {job.currency}
                    </p>
                  </div>
                  <div>
                    <p className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Deadline</p>
                    <p className="text-xs font-bold text-slate-300 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(job.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/admin/client-jobs/${job.id}/convert`)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-550 text-white text-[10px] font-bold rounded-xl shadow-lg transition-colors flex items-center gap-1.5"
                >
                  Convert <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminClientJobs;
