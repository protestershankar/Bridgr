import React from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import ReferralWidget from '../../components/worker/ReferralWidget';
import StatusBadge from '../../components/shared/StatusBadge';
import { Users } from 'lucide-react';

export const Referral: React.FC = () => {
  const referredUsers = [
    { id: '1', firstName: 'Mark', lastName: 'Taylor', email: 'mark.t@example.com', status: 'payout_completed', dateJoined: '2026-05-10T12:00:00Z' },
    { id: '2', firstName: 'Sophia', lastName: 'Williams', email: 'sophia.w@example.com', status: 'signed_up', dateJoined: '2026-05-29T12:00:00Z' },
  ];

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-white">Partner Referral Center</h2>
          <p className="text-sm text-slate-400 mt-1">Manage invitation payouts and generate links for custom payouts</p>
        </div>

        {/* Share and stats */}
        <div className="max-w-2xl">
          <ReferralWidget referralCode="BRDG-2026-X" totalEarned={10} totalReferrals={2} />
        </div>

        {/* Reffered Users List */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            Invited Members Log
          </h3>

          <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold h-10">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Joined Date</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {referredUsers.map((user) => (
                  <tr key={user.id} className="h-12 text-slate-300">
                    <td className="font-semibold text-white">{user.firstName} {user.lastName}</td>
                    <td>{user.email}</td>
                    <td className="text-slate-450">{new Date(user.dateJoined).toLocaleDateString()}</td>
                    <td>
                      <StatusBadge status={user.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};
export default Referral;
