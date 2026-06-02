import React from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import WorkerCard from '../../components/worker/WorkerCard';
import { Briefcase, DollarSign, Users, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const stats = [
    { label: 'Active Projects', value: '2', icon: Briefcase, color: 'text-indigo-400' },
    { label: 'Total Invested', value: '$8,500.00', icon: DollarSign, color: 'text-emerald-400' },
    { label: 'Hired Partners', value: '4', icon: Users, color: 'text-blue-400' },
  ];

  const hiredWorkers = [
    { id: '1', name: 'John Doe', email: 'john@example.com', location: 'San Francisco, CA', tier: 'gold' as const, skills: ['React', 'TypeScript', 'Node.js'], bio: 'Senior Frontend Developer specializing in dashboard engineering and responsive designs.', jobCount: 15 },
    { id: '2', name: 'Sarah Connor', email: 'sarah.c@example.com', location: 'Austin, TX', tier: 'platinum' as const, skills: ['FastAPI', 'Python', 'PostgreSQL'], bio: 'Backend Developer passionate about database optimizations and workflow automations.', jobCount: 22 },
  ];

  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white">Client Portal</h2>
            <p className="text-sm text-slate-400 mt-1">Hire verified professionals and manage contract deliverables</p>
          </div>
          <Link 
            to="/c/submit-job" 
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-650/10 transition-all hover:scale-[1.01]"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            Post New Job
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold text-white mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 bg-slate-950 rounded-xl border border-slate-800 ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Hired Workers list */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Your Freelance Team</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {hiredWorkers.map((worker) => (
              <WorkerCard key={worker.id} profile={worker} />
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Dashboard;
