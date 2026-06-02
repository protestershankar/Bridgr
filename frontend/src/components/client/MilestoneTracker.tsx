import React from 'react';
import { CheckCircle2, Circle, Clock, DollarSign } from 'lucide-react';

export interface Milestone {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'submitted' | 'approved' | 'paid';
}

interface MilestoneTrackerProps {
  milestones: Milestone[];
  onApproveMilestone?: (id: string) => void;
}

export const MilestoneTracker: React.FC<MilestoneTrackerProps> = ({
  milestones,
  onApproveMilestone,
}) => {
  const getStatusIcon = (status: Milestone['status']) => {
    switch (status) {
      case 'paid':
      case 'approved':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'submitted':
        return <Clock className="w-5 h-5 text-blue-400 shrink-0 animate-pulse" />;
      case 'in_progress':
        return <Circle className="w-5 h-5 text-amber-400 fill-amber-500/10 shrink-0" />;
      default:
        return <Circle className="w-5 h-5 text-slate-600 shrink-0" />;
    }
  };

  const getStatusLabel = (status: Milestone['status']) => {
    return status.replace('_', ' ').toUpperCase();
  };

  const getStatusColor = (status: Milestone['status']) => {
    switch (status) {
      case 'paid':
      case 'approved':
        return 'text-emerald-400';
      case 'submitted':
        return 'text-blue-400';
      case 'in_progress':
        return 'text-amber-400';
      default:
        return 'text-slate-500';
    }
  };

  return (
    <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
      <h3 className="text-base font-bold text-white mb-6">Project Milestones</h3>
      <div className="space-y-6 relative before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
        {milestones.map((milestone) => (
          <div key={milestone.id} className="relative pl-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Timeline icon */}
            <div className="absolute left-0.5 top-0.5 bg-slate-950 rounded-full p-0.5">
              {getStatusIcon(milestone.status)}
            </div>

            {/* Info */}
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-white truncate leading-tight">{milestone.title}</h4>
              <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                <span className="flex items-center text-slate-300 font-medium">
                  <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                  {milestone.amount}
                </span>
                <span>•</span>
                <span>Due: {new Date(milestone.dueDate).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Action / Badge */}
            <div className="flex items-center gap-3 shrink-0 self-start md:self-center">
              <span className={`text-[10px] font-bold tracking-wider px-2 py-0.5 rounded border bg-slate-950 border-slate-800 ${getStatusColor(milestone.status)}`}>
                {getStatusLabel(milestone.status)}
              </span>

              {milestone.status === 'submitted' && onApproveMilestone && (
                <button
                  onClick={() => onApproveMilestone(milestone.id)}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold transition-colors"
                >
                  Approve & Pay
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default MilestoneTracker;
