import React from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import InvoiceDownload from '../../components/client/InvoiceDownload';
import { Wallet, Landmark, ShieldCheck } from 'lucide-react';

export const Payments: React.FC = () => {
  const invoices = [
    { id: 'inv_1', invoiceNumber: 'INV-2026-001', jobTitle: 'React Hooks Refactoring', amount: 450, dateCreated: '2026-05-15T12:00:00Z', status: 'paid' as const },
    { id: 'inv_2', invoiceNumber: 'INV-2026-002', jobTitle: 'Axios API Client Setup', amount: 350, dateCreated: '2026-05-28T12:00:00Z', status: 'paid' as const },
  ];

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Wallet & Payments</h2>
          <p className="text-sm text-slate-400 mt-1">Review your income payouts, active balances, and financial invoices</p>
        </div>

        {/* Balance cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Main Balance Card */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 flex justify-between relative overflow-hidden">
            <div className="space-y-4">
              <span className="text-xs text-slate-450 uppercase font-bold tracking-wider">Available Balance</span>
              <h3 className="text-3xl font-black text-white">$1,250.00</h3>
              <button className="px-5 py-2 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-600/10">
                Request Withdrawal
              </button>
            </div>
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 h-fit text-indigo-400">
              <Wallet className="w-6 h-6" />
            </div>
          </div>

          {/* Escrow Card */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 flex justify-between">
            <div className="space-y-4">
              <span className="text-xs text-slate-450 uppercase font-bold tracking-wider">Funds in Escrow</span>
              <h3 className="text-3xl font-black text-white">$450.00</h3>
              <p className="text-xs text-slate-400 leading-normal flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-450" /> Secure escrow contract release
              </p>
            </div>
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 h-fit text-emerald-400">
              <Landmark className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Invoice logs */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white">Paid Invoices & Statements</h3>
          <div className="grid grid-cols-1 gap-4">
            {invoices.map((inv) => (
              <InvoiceDownload key={inv.id} invoice={inv} />
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Payments;
