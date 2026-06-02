import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient } from '../../api/client';
import StatusBadge from '../../components/admin/StatusBadge';
import ConfirmModal from '../../components/admin/ConfirmModal';
import { 
  Search, 
  Eye, 
  UserCog, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle, 
  ShieldCheck, 
  Loader2,
  Filter
} from 'lucide-react';

interface WorkerUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
}

interface Skill {
  id: string;
  name: string;
}

interface WorkerItem {
  id: string;
  user: WorkerUser;
  city: string | null;
  verification_status: 'approved' | 'pending' | 'rejected' | 'flagged' | 'suspended';
  created_at: string;
  skills: Skill[];
}

interface WorkersApiResponse {
  total: number;
  page: number;
  limit: number;
  items: WorkerItem[];
}

export const Workers: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  // Read URL search params for state preservation during navigations
  const statusFilter = searchParams.get('status') || '';
  const searchVal = searchParams.get('search') || '';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const [searchInput, setSearchInput] = useState(searchVal);
  
  // Modal states for direct list status updates
  const [selectedWorker, setSelectedWorker] = useState<WorkerItem | null>(null);
  const [targetStatus, setTargetStatus] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);

  // Success / Error Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  const triggerToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => setToastMessage(null), 5000);
  };

  const { data, isLoading, isError } = useQuery<WorkersApiResponse>({
    queryKey: ['adminWorkersList', statusFilter, searchVal, currentPage],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (searchVal) params.append('search', searchVal);
      params.append('page', currentPage.toString());
      params.append('limit', '20'); // Page size 20 as requested

      const { data: res } = await apiClient.get<WorkersApiResponse>('/admin/workers', { params });
      return res;
    },
  });

  // 2. Verification status update mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ workerId, status, reason }: { workerId: string; status: string; reason?: string }) => {
      const { data: res } = await apiClient.patch(`/admin/workers/${workerId}/verification`, {
        status,
        reason,
      });
      return res;
    },
    onSuccess: (updatedWorker) => {
      triggerToast(`Status for ${updatedWorker.user.email} updated to ${updatedWorker.verification_status}!`, 'success');
      queryClient.invalidateQueries({ queryKey: ['adminWorkersList'] });
      queryClient.invalidateQueries({ queryKey: ['adminDashboardStats'] });
    },
    onError: (err: any) => {
      triggerToast(err.response?.data?.detail || 'Failed to update verification status.', 'error');
    },
  });

  // Update query params helper
  const updateParams = (newParams: Record<string, string | number>) => {
    const nextParams = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === '') {
        nextParams.delete(key);
      } else {
        nextParams.set(key, value.toString());
      }
    });
    setSearchParams(nextParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: searchInput, page: 1 });
  };

  const handleStatusFilterChange = (status: string) => {
    updateParams({ status, page: 1 });
  };

  const handlePageChange = (page: number) => {
    updateParams({ page });
  };

  const openStatusModal = (worker: WorkerItem, status: string) => {
    setSelectedWorker(worker);
    setTargetStatus(status);
    setModalOpen(true);
  };

  const handleConfirmStatusChange = (reason?: string) => {
    if (selectedWorker) {
      updateStatusMutation.mutate({
        workerId: selectedWorker.id,
        status: targetStatus,
        reason,
      });
    }
    setModalOpen(false);
    setSelectedWorker(null);
  };

  const totalPages = data ? Math.ceil(data.total / data.limit) : 1;

  return (
    <div className="space-y-6 font-sans relative">
      {/* Toast popup */}
      {toastMessage && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 p-4 rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300 animate-slide-in ${
          toastType === 'success' 
            ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-450' 
            : 'bg-rose-950/80 border-rose-500/30 text-rose-455'
        }`}>
          {toastType === 'success' ? (
            <ShieldCheck className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">
            {statusFilter === 'pending' ? 'Verification Queue' : 'Worker Directory'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {statusFilter === 'pending' 
              ? 'Review pending onboarding portfolios and verify background check files.' 
              : 'Browse list of all registered workers, apply skills or search filters.'}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md flex flex-col md:flex-row gap-4 justify-between items-center">
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-2.5 text-xs text-white outline-none transition-colors"
          />
        </form>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-500 shrink-0 hidden sm:inline" />
          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilterChange(e.target.value)}
            className="bg-slate-950 border border-slate-850 focus:border-indigo-500 text-xs text-slate-300 rounded-xl px-4 py-2.5 outline-none transition-colors w-full md:w-44"
          >
            <option value="">All Verification Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="flagged">Flagged</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="border border-slate-850 bg-slate-900/40 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-850 bg-slate-900/80 text-[10px] uppercase font-bold tracking-wider text-slate-400">
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">City</th>
                <th className="px-6 py-4">Skills</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-xs text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                      <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                      <span>Loading worker directory records...</span>
                    </div>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-rose-455 font-bold">
                    Failed to fetch worker listings from API.
                  </td>
                </tr>
              ) : !data || data.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 font-semibold">
                    No workers matching search filters were found.
                  </td>
                </tr>
              ) : (
                data.items.map((worker) => (
                  <tr key={worker.id} className="hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">
                      {worker.user.first_name && worker.user.last_name 
                        ? `${worker.user.first_name} ${worker.user.last_name}` 
                        : 'Uncompleted Profile'}
                    </td>
                    <td className="px-6 py-4 font-medium">{worker.user.email}</td>
                    <td className="px-6 py-4">{worker.city || 'N/A'}</td>
                    <td className="px-6 py-4 max-w-[200px]">
                      <div className="flex flex-wrap gap-1">
                        {worker.skills.length > 0 ? (
                          worker.skills.map((s) => (
                            <span 
                              key={s.id} 
                              className="px-1.5 py-0.5 bg-slate-950 border border-slate-850 text-[9px] rounded-md text-slate-450 font-bold"
                            >
                              {s.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-slate-600 italic">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={worker.verification_status} />
                    </td>
                    <td className="px-6 py-4 text-slate-450 font-semibold">
                      {new Date(worker.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => navigate(`/admin/workers/${worker.id}`)}
                          className="p-2 hover:bg-slate-850 hover:text-white rounded-lg text-slate-400 transition-colors"
                          title="View Profile Detail"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        
                        {/* Quick Action Selector */}
                        <div className="relative group">
                          <button
                            className="p-2 hover:bg-slate-850 hover:text-white rounded-lg text-slate-400 transition-colors"
                            title="Quick Change Status"
                          >
                            <UserCog className="w-4 h-4" />
                          </button>
                          <div className="absolute right-0 bottom-full mb-1 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1.5 z-10 hidden group-hover:block w-36 text-left">
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider px-2 py-1 border-b border-slate-850">
                              Verification State
                            </p>
                            <button
                              onClick={() => openStatusModal(worker, 'approved')}
                              className="w-full px-2.5 py-1.5 text-[10px] font-semibold hover:bg-emerald-500/10 hover:text-emerald-400 rounded-md text-slate-350 transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => openStatusModal(worker, 'rejected')}
                              className="w-full px-2.5 py-1.5 text-[10px] font-semibold hover:bg-rose-500/10 hover:text-rose-455 rounded-md text-slate-350 transition-colors"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => openStatusModal(worker, 'flagged')}
                              className="w-full px-2.5 py-1.5 text-[10px] font-semibold hover:bg-orange-500/10 hover:text-orange-400 rounded-md text-slate-350 transition-colors"
                            >
                              Flag
                            </button>
                            <button
                              onClick={() => openStatusModal(worker, 'suspended')}
                              className="w-full px-2.5 py-1.5 text-[10px] font-semibold hover:bg-slate-500/10 hover:text-slate-200 rounded-md text-slate-350 transition-colors"
                            >
                              Suspend
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Panel */}
        {data && totalPages > 1 && (
          <div className="p-4 border-t border-slate-850 bg-slate-900/60 flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing Page <strong className="text-white font-bold">{data.page}</strong> of{' '}
              <strong className="text-white font-bold">{totalPages}</strong>
            </span>
            <div className="flex gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 disabled:opacity-30 text-white font-semibold rounded-lg flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 disabled:opacity-30 text-white font-semibold rounded-lg flex items-center gap-1 transition-colors"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmStatusChange}
        title={`Change status to ${targetStatus}?`}
        message={`Are you sure you want to verify status for ${selectedWorker?.user.email} as ${targetStatus}?`}
        confirmText="Confirm Change"
        requireReason={targetStatus === 'rejected' || targetStatus === 'flagged'}
        placeholderReason={`Please specify the reason why this worker profile is being ${targetStatus}...`}
      />
    </div>
  );
};

export default Workers;
