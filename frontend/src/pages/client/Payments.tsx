import React, { useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import MilestoneTracker, { Milestone } from '../../components/client/MilestoneTracker';
import InvoiceDownload from '../../components/client/InvoiceDownload';
import { CreditCard, Wallet, Plus, ShieldCheck } from 'lucide-react';

export const Payments: React.FC = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([
    { id: 'm1', title: 'Complete Wireframes & Branding Guide', amount: 500, dueDate: '2026-06-15T12:00:00Z', status: 'paid' },
    { id: 'm2', title: 'Interactive Dashboard Prototypes', amount: 1000, dueDate: '2026-06-25T12:00:00Z', status: 'submitted' },
    { id: 'm3', title: 'API Integrations & Deployment', amount: 1500, dueDate: '2026-07-10T12:00:00Z', status: 'pending' },
  ]);

  const invoices = [
    { id: 'inv_101', invoiceNumber: 'INV-CLIENT-001', jobTitle: 'Design System Setups', amount: 500, dateCreated: '2026-06-01T12:00:00Z', status: 'paid' as const },
  ];

  const handleApproveMilestone = (id: string) => {
    setMilestones(
      milestones.map((m) => {
        if (m.id === id) {
          return { ...m, status: 'paid' };
        }
        return m;
      })
    );
  };

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white font-sans">Payment Escrows & Invoices</h2>
          <p className="text-sm text-slate-400 mt-1">Fund escrow accounts, release milestones, and track company billings</p>
        </div>

        {/* Balance cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Active Funding Account */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 flex justify-between">
            <div className="space-y-4">
              <span className="text-xs text-slate-450 uppercase font-bold tracking-wider">Default Funding Source</span>
              <div className="flex items-center gap-3">
                <div className="w-10 h-6 bg-slate-950 border border-slate-850 rounded flex items-center justify-center text-xs text-slate-400 font-mono">
                  VISA
                </div>
                <span className="text-sm font-semibold text-white">•••• 4242</span>
              </div>
              <button className="px-5 py-2 bg-indigo-650 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-600/10 flex items-center gap-1">
                <Plus className="w-4 h-4" /> Add Payment Method
              </button>
            </div>
            <div className="p-4 bg-slate-955 rounded-xl border border-slate-800 h-fit text-indigo-400">
              <CreditCard className="w-6 h-6" />
            </div>
          </div>

          {/* Secure Escrow Balance */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 flex justify-between">
            <div className="space-y-4">
              <span className="text-xs text-slate-455 uppercase font-bold tracking-wider">Total Escrow Deposited</span>
              <h3 className="text-3xl font-black text-white">$2,500.00</h3>
              <p className="text-xs text-slate-400 leading-normal flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-450" /> Direct bank verification integration active
              </p>
            </div>
            <div className="p-4 bg-slate-955 rounded-xl border border-slate-800 h-fit text-emerald-400">
              <Wallet className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Milestone Tracker & Invoice logs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <MilestoneTracker milestones={milestones} onApproveMilestone={handleApproveMilestone} />
          </div>
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white">Paid Invoices</h3>
            <div className="space-y-4">
              {invoices.map((inv) => (
                <InvoiceDownload key={inv.id} invoice={inv} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Payments;
