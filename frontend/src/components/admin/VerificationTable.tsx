import React from 'react';
import { 
  useReactTable, 
  getCoreRowModel, 
  flexRender, 
  createColumnHelper 
} from '@tanstack/react-table';
import { WorkerProfile } from '../../api/workers';
import { ShieldAlert, Calendar, Mail, CheckCircle2, XCircle, AlertTriangle, Eye } from 'lucide-react';

interface VerificationTableProps {
  data: WorkerProfile[];
  onView: (id: string) => void;
  onApprove: (worker: WorkerProfile) => void;
  onReject: (worker: WorkerProfile) => void;
  onFlag: (worker: WorkerProfile) => void;
}

export const VerificationTable: React.FC<VerificationTableProps> = ({
  data,
  onView,
  onApprove,
  onReject,
  onFlag,
}) => {
  const columnHelper = createColumnHelper<WorkerProfile>();

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';
      case 'rejected':
        return 'bg-rose-500/10 border-rose-500/20 text-rose-450';
      case 'flagged':
        return 'bg-amber-500/10 border-amber-500/20 text-amber-400';
      case 'under_review':
        return 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400';
      case 'suspended':
        return 'bg-slate-700/10 border-slate-700/20 text-slate-400';
      default:
        return 'bg-blue-500/10 border-blue-500/20 text-blue-400';
    }
  };

  const columns = React.useMemo(() => [
    columnHelper.accessor('full_name', {
      header: 'Name',
      cell: info => {
        const row = info.row.original;
        const initials = `${row.user?.first_name?.[0] || 'W'}${row.user?.last_name?.[0] || 'P'}`;
        return (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700/50 flex items-center justify-center text-xs font-bold text-slate-350">
              {initials.toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-bold text-white">{info.getValue() || 'Unnamed Profile'}</p>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-0.5">{row.tier || 'Newcomer'}</p>
            </div>
          </div>
        );
      }
    }),
    columnHelper.accessor('user.email', {
      header: 'Email',
      cell: info => (
        <span className="text-xs text-slate-300 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-slate-550" />
          {info.getValue()}
        </span>
      )
    }),
    columnHelper.accessor('skills', {
      header: 'Skills',
      cell: info => {
        const skills = info.getValue() || [];
        return (
          <div className="flex flex-wrap gap-1">
            {skills.slice(0, 3).map((s, idx) => (
              <span key={idx} className="px-2 py-0.5 bg-slate-950/40 border border-slate-850 rounded text-[10px] font-semibold text-slate-350">
                {s.skill?.name || 'Skill'}
              </span>
            ))}
            {skills.length > 3 && (
              <span className="text-[9px] text-slate-500 font-bold self-center">
                +{skills.length - 3} more
              </span>
            )}
            {skills.length === 0 && (
              <span className="text-[10px] text-slate-600 italic">No skills listed</span>
            )}
          </div>
        );
      }
    }),
    columnHelper.accessor('verification_status', {
      header: 'Verification Status',
      cell: info => {
        const val = info.getValue();
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${getStatusStyle(val)}`}>
            {val}
          </span>
        );
      }
    }),
    columnHelper.accessor('created_at', {
      header: 'Submitted Date',
      cell: info => (
        <span className="text-xs text-slate-400 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          {new Date(info.getValue()).toLocaleDateString()}
        </span>
      )
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: info => {
        const row = info.row.original;
        return (
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onView(row.id)}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors border border-transparent hover:border-slate-755"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onApprove(row)}
              className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-450 rounded-lg transition-colors border border-emerald-500/20"
              title="Approve Profile"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onReject(row)}
              className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-455 rounded-lg transition-colors border border-rose-500/20"
              title="Reject Application"
            >
              <XCircle className="w-4 h-4" />
            </button>
            <button
              onClick={() => onFlag(row)}
              className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg transition-colors border border-amber-500/20"
              title="Flag Review"
            >
              <AlertTriangle className="w-4 h-4" />
            </button>
          </div>
        );
      }
    })
  ], [onView, onApprove, onReject, onFlag]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        {data.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-slate-550 mx-auto" />
            <p className="text-xs text-slate-400 font-semibold">No candidates pending in verification queue.</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id} className="border-b border-slate-855 bg-slate-950/30">
                  {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-455">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-850/60">
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-slate-955/40 transition-colors">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
