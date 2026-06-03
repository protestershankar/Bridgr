import React from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import { 
  Briefcase, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  PlusCircle, 
  ArrowRight,
  FileText,
  Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { listClientJobs } from '../../api/jobs';

export const Dashboard: React.FC = () => {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['clientJobsDashboard'],
    queryFn: listClientJobs,
  });

  const activeCount = jobs?.filter(j => j.status === 'assigned' || j.status === 'in_progress').length || 0;
  const completedCount = jobs?.filter(j => j.status === 'completed').length || 0;
  const pendingCount = jobs?.filter(j => j.status === 'submitted' || j.status === 'under_review' || j.status === 'worker_listing_created').length || 0;
  const totalSpend = jobs?.reduce((sum, j) => sum + j.budget, 0) || 0;

  const stats = [
    { label: 'Active Jobs', value: activeCount.toString(), icon: Briefcase, bg: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400', desc: 'Running contracts' },
    { label: 'Completed Jobs', value: completedCount.toString(), icon: CheckCircle, bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450', desc: 'Settle escrows' },
    { label: 'Pending Jobs', value: pendingCount.toString(), icon: Clock, bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400', desc: 'Awaiting matches' },
    { label: 'Total Spend', value: `$${totalSpend.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, icon: DollarSign, bg: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400', desc: 'Lifetime payments' },
  ];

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

  return (
    <PageWrapper>
      <div className="space-y-8 font-sans text-slate-100">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Client Workspace</h2>
            <p className="text-xs text-slate-400 mt-1">Submit escrows, track engineer sprints, and manage contracts.</p>
          </div>
          <Link 
            to="/c/jobs/new" 
            className="px-5 py-2.5 bg-gradient-to-tr from-cyan-600 to-blue-600 hover:from-cyan-550 hover:to-blue-550 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-900/15 transition-all hover:scale-[1.01]"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            Post New Job
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="p-6 rounded-2xl border border-slate-850 bg-slate-900/40 backdrop-blur-md shadow-xl flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] text-slate-450 font-bold uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-[10px] text-slate-505">{stat.desc}</p>
                </div>
                <div className={`p-3 rounded-xl border ${stat.bg}`}>
                  <Icon className="w-5.5 h-5.5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Job Activity Section */}
        <div className="bg-slate-900 border border-slate-850 rounded-2xl shadow-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-855 bg-slate-950/20 flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Recent Job Activity</h3>
              <p className="text-[10px] text-slate-500 mt-0.5">Audit recent hires, contract budgets, and progress statuses</p>
            </div>
            <Link 
              to="/c/jobs" 
              className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            >
              Manage Jobs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                <p className="text-[10px] text-slate-500 font-semibold">Loading activities...</p>
              </div>
            ) : !jobs || jobs.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-xs text-slate-400 font-semibold">No recent job activity found.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-855 bg-slate-950/40">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Job Title</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Allocated Budget</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Status</th>
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/80">
                  {jobs.slice(0, 5).map((job) => (
                    <tr key={job.id} className="hover:bg-slate-955 transition-colors">
                      <td className="px-6 py-4.5">
                        <Link to={`/c/jobs/${job.id}`} className="font-semibold text-white text-xs flex items-center gap-2 hover:text-indigo-400 transition-colors">
                          <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                          {job.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4.5 text-xs text-white font-bold">
                        ${job.budget.toLocaleString()} {job.currency}
                      </td>
                      <td className="px-6 py-4.5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${getStatusBadge(job.status)}`}>
                          {job.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-xs text-slate-400">
                        {new Date(job.updated_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Dashboard;
