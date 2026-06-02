import React from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import useOnboarding from '../../hooks/useOnboarding';
import { Wallet, Briefcase, FileCheck, ArrowUpRight, Loader2, CheckCircle, Clock, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { profile, isLoading } = useOnboarding();

  const stats = [
    { label: 'Available Balance', value: '$1,250.00', icon: Wallet, color: 'text-indigo-400' },
    { label: 'Active Jobs', value: '3', icon: Briefcase, color: 'text-blue-400' },
    { label: 'Skills Verified', value: '4', icon: FileCheck, color: 'text-emerald-400' },
  ];

  const recentJobs = [
    { id: '1', title: 'React Hooks Refactoring', budget: 450, status: 'in_progress', client: 'Alpha Corp' },
    { id: '2', title: 'API Integration (Axios/JWT)', budget: 300, status: 'completed', client: 'Bridgr Devs' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-500 font-sans">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <span className="text-xs font-semibold">Loading your workspace...</span>
      </div>
    );
  }

  const status = profile?.verification_status || 'under_review';
  const isApproved = status === 'approved';

  return (
    <PageWrapper>
      <div className="space-y-8 font-sans">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-6 rounded-2xl border border-slate-900 bg-slate-900/40">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Welcome, {profile?.full_name || profile?.user.email}!
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Your profile verification status is: {' '}
              <strong className={`uppercase font-bold tracking-wider ${isApproved ? 'text-emerald-450' : 'text-amber-500'}`}>
                {status.replace('_', ' ')}
              </strong>
            </p>
          </div>
          {isApproved ? (
            <button
              onClick={() => navigate('/w/jobs')}
              className="px-5 py-2.5 bg-emerald-650 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-emerald-900/10 flex items-center gap-1.5"
            >
              You're approved! Browse jobs <ArrowUpRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="px-4 py-2 bg-slate-950 border border-slate-850 rounded-xl flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">KYC Verification Active</span>
            </div>
          )}
        </div>

        {/* If PENDING or UNDER_REVIEW: show status tracker */}
        {!isApproved && (
          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/30 space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-450">Verification Status Tracker</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
              {/* Connection Line */}
              <div className="hidden md:block absolute left-12 right-12 top-6 h-[2px] bg-slate-850 -z-10" />

              {/* Step 1: Submitted */}
              <div className="flex items-center md:flex-col md:text-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-450 shrink-0">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">1. Submitted</h4>
                  <p className="text-[10px] text-slate-500 mt-1">Profile step validations uploaded</p>
                </div>
              </div>

              {/* Step 2: Under Review */}
              <div className="flex items-center md:flex-col md:text-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                  status === 'pending' || status === 'under_review'
                    ? 'bg-amber-500/10 border border-amber-500/30 text-amber-500 animate-pulse'
                    : 'bg-slate-950 border border-slate-850 text-slate-600'
                }`}>
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={`text-xs font-bold ${status === 'pending' || status === 'under_review' ? 'text-amber-500' : 'text-slate-500'}`}>
                    2. Under Review
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-1">S3 document audits and credentials checks</p>
                </div>
              </div>

              {/* Step 3: Approved */}
              <div className="flex items-center md:flex-col md:text-center gap-4 opacity-40">
                <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-850 text-slate-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-500">3. Approved</h4>
                  <p className="text-[10px] text-slate-500 mt-1">Full dashboard client matching unlocked</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* If APPROVED: show full stats & details */}
        {isApproved && (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className="p-6 rounded-2xl border border-slate-850 bg-slate-900/60 flex items-center justify-between shadow-lg">
                    <div>
                      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">{stat.label}</p>
                      <p className="text-2xl font-bold text-white mt-2">{stat.value}</p>
                    </div>
                    <div className={`p-3 bg-slate-950 rounded-xl border border-slate-850 ${stat.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Two Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Jobs */}
              <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/60">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-base font-bold text-white">Recent Work Contracts</h3>
                  <button className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
                    View all <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-4">
                  {recentJobs.map((job) => (
                    <div key={job.id} className="p-4 rounded-xl bg-slate-950/60 border border-slate-850 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-white">{job.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{job.client} • ${job.budget}</p>
                      </div>
                      <span className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                        {job.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verification Center */}
              <div className="p-6 rounded-2xl border border-slate-850 bg-slate-900/60 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-white mb-2">Verification Center</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Take skill tests to verify your competency. Verified badges increase your chance of securing high-budget enterprise contracts by 85%.
                  </p>
                  <div className="mt-6 p-4 rounded-xl bg-slate-950/65 border border-slate-850 flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-white">Next Available Assessment</h4>
                      <p className="text-xs text-slate-400 mt-1">TypeScript Core Proficiency • 20 mins</p>
                    </div>
                    <button className="px-3.5 py-1.5 bg-indigo-650 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors">
                      Start Test
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </PageWrapper>
  );
};

export default Dashboard;
