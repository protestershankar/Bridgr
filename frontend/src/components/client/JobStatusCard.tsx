import React from 'react';
import { ClientJob } from '../../api/jobs';
import { Calendar, DollarSign, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface JobStatusCardProps {
  job: ClientJob;
}

export const JobStatusCard: React.FC<JobStatusCardProps> = ({ job }) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-500/10 border-blue-500/20 text-blue-400';
      case 'under_review':
        return 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400';
      case 'worker_listing_created':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'assigned':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
      case 'in_progress':
        return 'bg-purple-500/10 border-purple-500/20 text-purple-400';
      case 'completed':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
      default:
        return 'bg-slate-500/10 border-slate-500/20 text-slate-400';
    }
  };

  const getStatusLabel = (status: string) => {
    return status.replace(/_/g, ' ');
  };

  return (
    <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 backdrop-blur-md shadow-lg hover:border-slate-800 transition-all flex flex-col justify-between h-full font-sans group">
      <div className="space-y-4">
        {/* Title and Badge */}
        <div className="flex justify-between items-start gap-4">
          <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
            {job.title}
          </h3>
          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border shrink-0 ${getStatusBadge(job.status)}`}>
            {getStatusLabel(job.status)}
          </span>
        </div>

        {/* Description Snippet */}
        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
          {job.description}
        </p>

        {/* Skills list */}
        <div className="flex flex-wrap gap-1">
          {(job.skills || job.required_skills || []).slice(0, 3).map((s, idx) => (
            <span key={idx} className="px-2 py-0.5 bg-slate-950/50 border border-slate-850 rounded text-[9px] font-semibold text-slate-350">
              {s}
            </span>
          ))}
          {(job.skills || job.required_skills || []).length > 3 && (
            <span className="text-[9px] text-slate-550 font-semibold self-center">
              +{(job.skills || job.required_skills).length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="border-t border-slate-850/60 mt-5 pt-4 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-550" />
          {new Date(job.created_at).toLocaleDateString()}
        </span>
        <span className="flex items-center gap-1.5 text-white font-bold">
          <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
          {job.budget} {job.currency}
        </span>
        <Link 
          to={`/c/jobs/${job.id}`} 
          className="text-indigo-455 hover:text-indigo-400 flex items-center gap-1 group/btn transition-colors"
        >
          View Details 
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};
