import React from 'react';
import { FileText, Calendar, DollarSign, ArrowDownToLine } from 'lucide-react';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  jobTitle: string;
  amount: number;
  dateCreated: string;
  status: 'paid' | 'pending' | 'overdue';
}

interface InvoiceDownloadProps {
  invoice: Invoice;
  onDownload?: (id: string) => void;
}

export const InvoiceDownload: React.FC<InvoiceDownloadProps> = ({ invoice, onDownload }) => {
  const getStatusColor = (status: Invoice['status']) => {
    switch (status) {
      case 'paid':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'pending':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default:
        return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    }
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload(invoice.id);
    } else {
      // Mock alert if no handler
      alert(`Downloading invoice ${invoice.invoiceNumber}...`);
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        {/* Invoice Icon Container */}
        <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-center text-slate-400 shrink-0">
          <FileText className="w-6 h-6" />
        </div>

        {/* Invoice Details */}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white tracking-wide">{invoice.invoiceNumber}</span>
            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border ${getStatusColor(invoice.status)}`}>
              {invoice.status}
            </span>
          </div>
          <p className="text-xs text-slate-400 truncate mt-1 leading-tight">{invoice.jobTitle}</p>
          <div className="flex items-center gap-4 mt-2 text-[10px] text-slate-500">
            <span className="flex items-center">
              <Calendar className="w-3.5 h-3.5 mr-1" />
              {new Date(invoice.dateCreated).toLocaleDateString()}
            </span>
            <span className="flex items-center font-semibold text-slate-300">
              <DollarSign className="w-3 h-3 text-slate-500" />
              {invoice.amount.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        onClick={handleDownload}
        className="p-3 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl border border-slate-750 transition-all hover:scale-[1.03] active:scale-[0.97]"
        title="Download Invoice PDF"
      >
        <ArrowDownToLine className="w-5 h-5" />
      </button>
    </div>
  );
};
export default InvoiceDownload;
