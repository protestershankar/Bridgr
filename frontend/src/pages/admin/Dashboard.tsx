import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import AnalyticsChart from '../../components/admin/AnalyticsChart';
import MarginCalculator from '../../components/admin/MarginCalculator';
import AutomationBuilder from '../../components/admin/AutomationBuilder';
import { Users, ShieldAlert, FolderGit2, Landmark } from 'lucide-react';

interface StatsData {
  total_workers: number;
  pending_verification_count: number;
  active_projects: number;
  total_revenue_mtd: number;
}

export const Dashboard: React.FC = () => {
  const [clientBudget, setClientBudget] = React.useState(1000);
  const [marginPercentage, setMarginPercentage] = React.useState(20);
  
  const platformMargin = (clientBudget * marginPercentage) / 100;
  const workerBudget = clientBudget - platformMargin;

  // Query dashboard statistics via TanStack Query
  const { data: stats, isLoading, isError } = useQuery<StatsData>({
    queryKey: ['adminDashboardStats'],
    queryFn: async () => {
      const { data } = await apiClient.get<StatsData>('/admin/dashboard/stats');
      return data;
    },
  });

  const chartData = [
    { label: 'Jan', value: 100 },
    { label: 'Feb', value: 180 },
    { label: 'Mar', value: 150 },
    { label: 'Apr', value: 240 },
    { label: 'May', value: 310 },
  ];

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-bold text-white font-sans">Admin Console</h2>
        <p className="text-sm text-slate-400 mt-1">
          Monitor platform onboarding pipelines, verify worker documents, and audit revenue margins.
        </p>
      </div>

      {/* 4 Stat Cards Grid with Loading Skeletons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Workers */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md shadow-lg flex flex-col justify-between h-[120px] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Workers</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-7 w-16 bg-slate-800 rounded animate-pulse" />
            ) : isError ? (
              <span className="text-xs text-rose-500 font-bold">Error loading</span>
            ) : (
              <span className="text-2xl font-bold text-white">{stats?.total_workers}</span>
            )}
            <p className="text-[9px] text-slate-500 mt-1 font-semibold">Registered platform freelancers</p>
          </div>
        </div>

        {/* Pending Verification */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md shadow-lg flex flex-col justify-between h-[120px] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Verifications</span>
            <ShieldAlert className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-7 w-16 bg-slate-800 rounded animate-pulse" />
            ) : isError ? (
              <span className="text-xs text-rose-500 font-bold">Error loading</span>
            ) : (
              <span className="text-2xl font-bold text-white">{stats?.pending_verification_count}</span>
            )}
            <p className="text-[9px] text-slate-500 mt-1 font-semibold">Awaiting admin profile review</p>
          </div>
        </div>

        {/* Active Projects */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md shadow-lg flex flex-col justify-between h-[120px] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Projects</span>
            <FolderGit2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-7 w-16 bg-slate-800 rounded animate-pulse" />
            ) : isError ? (
              <span className="text-xs text-rose-500 font-bold">Error loading</span>
            ) : (
              <span className="text-2xl font-bold text-white">{stats?.active_projects}</span>
            )}
            <p className="text-[9px] text-slate-500 mt-1 font-semibold">US client to Indian worker jobs</p>
          </div>
        </div>

        {/* Revenue MTD */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md shadow-lg flex flex-col justify-between h-[120px] relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Revenue MTD</span>
            <Landmark className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-4">
            {isLoading ? (
              <div className="h-7 w-24 bg-slate-800 rounded animate-pulse" />
            ) : isError ? (
              <span className="text-xs text-rose-500 font-bold">Error loading</span>
            ) : (
              <span className="text-2xl font-bold text-white">
                ${stats?.total_revenue_mtd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            )}
            <p className="text-[9px] text-slate-500 mt-1 font-semibold">33% platform escrow margin MTD</p>
          </div>
        </div>
      </div>

      {/* Analytics Graph Row */}
      <div className="max-w-2xl">
        <AnalyticsChart title="Platform Gross Revenue (USD)" data={chartData} color="blue" prefix="$" />
      </div>

      {/* Calculator & Workflow Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <MarginCalculator 
          clientBudget={clientBudget}
          marginPercentage={marginPercentage}
          onClientBudgetChange={setClientBudget}
          onMarginPercentageChange={setMarginPercentage}
          platformMargin={platformMargin}
          workerBudget={workerBudget}
        />
        <AutomationBuilder />
      </div>
    </div>
  );
};

export default Dashboard;
