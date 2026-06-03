import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { listClientJobs, ClientJob } from '../../api/jobs';
import PageWrapper from '../../components/layout/PageWrapper';
import { 
  useReactTable, 
  getCoreRowModel, 
  getFilteredRowModel, 
  getPaginationRowModel, 
  flexRender, 
  createColumnHelper 
} from '@tanstack/react-table';
import { 
  Briefcase, 
  Search, 
  PlusCircle, 
  Calendar, 
  DollarSign, 
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  Eye
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const Jobs: React.FC = () => {
  const navigate = useNavigate();
  const [globalFilter, setGlobalFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: jobs, isLoading } = useQuery<ClientJob[]>({
    queryKey: ['clientJobsList'],
    queryFn: listClientJobs,
  });

  const filteredData = useMemo(() => {
    let list = jobs || [];

    if (globalFilter.trim()) {
      list = list.filter(j => j.title.toLowerCase().includes(globalFilter.toLowerCase()));
    }

    if (statusFilter !== 'all') {
      list = list.filter(j => j.status.toLowerCase() === statusFilter.toLowerCase());
    }

    return list;
  }, [jobs, globalFilter, statusFilter]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-500/10 border-blue-500/20 text-blue-455';
      case 'under_review':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'worker_listing_created':
        return 'bg-purple-500/10 border-purple-500/20 text-purple-400';
      case 'assigned':
        return 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400';
      case 'in_progress':
        return 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400';
      case 'completed':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-455';
      default:
        return 'bg-slate-500/10 border-slate-500/20 text-slate-400';
    }
  };

  const columnHelper = createColumnHelper<ClientJob>();

  const columns = useMemo(() => [
    columnHelper.accessor('title', {
      header: 'Job Title',
      cell: info => (
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-450">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <Link 
              to={`/c/jobs/${info.row.original.id}`}
              className="text-xs font-bold text-white hover:text-indigo-400 transition-colors leading-normal"
            >
              {info.getValue()}
            </Link>
          </div>
        </div>
      )
    }),
    columnHelper.accessor('budget', {
      header: 'Budget',
      cell: info => (
        <span className="text-xs font-bold text-white flex items-center gap-0.5">
          <DollarSign className="w-3.5 h-3.5 text-slate-550" />
          {info.getValue().toLocaleString()} {info.row.original.currency}
        </span>
      )
    }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: info => {
        const val = info.getValue();
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${getStatusBadge(val)}`}>
            {val.replace(/_/g, ' ')}
          </span>
        );
      }
    }),
    columnHelper.accessor('created_at', {
      header: 'Created Date',
      cell: info => (
        <span className="text-xs text-slate-400 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          {new Date(info.getValue()).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </span>
      )
    }),
    columnHelper.display({
      id: 'assigned_worker',
      header: 'Assigned Worker',
      cell: info => {
        const job = info.row.original;
        if (job.status !== 'assigned' && job.status !== 'in_progress' && job.status !== 'completed') {
          return <span className="text-[10px] text-slate-550 italic">Awaiting worker match</span>;
        }
        return (
          <span className="text-xs text-slate-300">
            Assigned Specialist
          </span>
        );
      }
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: info => (
        <button
          onClick={() => navigate(`/c/jobs/${info.row.original.id}`)}
          className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors border border-transparent hover:border-slate-750"
          title="View Details"
        >
          <Eye className="w-4 h-4" />
        </button>
      )
    })
  ], [navigate]);

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10
      }
    }
  });

  if (isLoading) {
    return (
      <PageWrapper>
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-2.5 text-slate-100">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
          <p className="text-xs text-slate-400">Loading your jobs...</p>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="space-y-6 font-sans text-slate-100">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">My Job Briefs</h2>
            <p className="text-xs text-slate-400 mt-1">Review status details, engineering milestones, and contract listings.</p>
          </div>
          <Link 
            to="/c/jobs/new" 
            className="px-5 py-2.5 bg-gradient-to-tr from-cyan-605 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-cyan-900/15 transition-all hover:scale-[1.01]"
          >
            <PlusCircle className="w-4.5 h-4.5" />
            Submit Job Brief
          </Link>
        </div>

        <div className="bg-slate-900 border border-slate-850 p-4.5 rounded-2xl flex flex-col md:flex-row gap-4.5 items-center justify-between shadow-lg">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by job title..."
              value={globalFilter}
              onChange={e => setGlobalFilter(e.target.value)}
              className="w-full bg-slate-955 border border-slate-800 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-xs text-white outline-none transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full md:w-auto bg-slate-955 border border-slate-800 focus:border-indigo-500 rounded-xl px-4 py-3 text-xs text-white outline-none transition-colors"
            >
              <option value="all">All Statuses</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="worker_listing_created">Listing Created</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-850 rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            {filteredData.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-slate-550 mx-auto" />
                <p className="text-xs text-slate-400">No job briefs found in your workspace.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id} className="border-b border-slate-855 bg-slate-950/40">
                      {headerGroup.headers.map(header => (
                        <th key={header.id} className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-405">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="divide-y divide-slate-850/80">
                  {table.getRowModel().rows.map(row => (
                    <tr key={row.id} className="hover:bg-slate-955/40 transition-colors">
                      {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-6 py-4.5">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {filteredData.length > 0 && table.getPageCount() > 1 && (
            <div className="px-6 py-4 border-t border-slate-850 bg-slate-955/20 flex items-center justify-between gap-4">
              <span className="text-[10px] text-slate-505 font-bold uppercase">
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="p-2 rounded-xl bg-slate-955 border border-slate-800 disabled:opacity-50 hover:bg-slate-800 transition-colors text-slate-400 hover:text-white"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="p-2 rounded-xl bg-slate-955 border border-slate-800 disabled:opacity-50 hover:bg-slate-800 transition-colors text-slate-400 hover:text-white"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default Jobs;
