import React, { useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import StatusBadge from '../../components/shared/StatusBadge';
import { Search, UserPlus, Filter, Mail } from 'lucide-react';

export const Users: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const usersList = [
    { id: '1', name: 'Arjun Sharma', email: 'arjun.sharma@bridger.com', role: 'worker', status: 'active', joined: '2026-04-12T12:00:00Z' },
    { id: '2', name: 'Sarah Connor', email: 's.connor@cyberdyne.com', role: 'client', status: 'active', joined: '2026-05-01T12:00:00Z' },
    { id: '3', name: 'John Doe', email: 'john.d@bridger.com', role: 'admin', status: 'active', joined: '2026-01-15T12:00:00Z' },
    { id: '4', name: 'Devon Miles', email: 'devon@flag.org', role: 'client', status: 'pending', joined: '2026-05-30T12:00:00Z' },
    { id: '5', name: 'Kunal Udhan', email: 'kunal@bridger.com', role: 'admin', status: 'active', joined: '2026-02-10T12:00:00Z' },
  ];

  const filteredUsers = usersList.filter((usr) => {
    const matchesSearch = usr.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          usr.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || usr.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-white font-sans">User Directory</h2>
            <p className="text-sm text-slate-400 mt-1">Manage accounts, roles, access permissions, and registration onboarding approvals</p>
          </div>
          <button className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-indigo-600/10 transition-all hover:scale-[1.01]">
            <UserPlus className="w-4 h-4" />
            Invite Partner / Client
          </button>
        </div>

        {/* Filters and Controls */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search user name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none transition-colors"
            />
          </div>
          
          <div className="flex gap-3">
            <div className="relative">
              <Filter className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-xl pl-9 pr-8 py-3 outline-none cursor-pointer focus:border-indigo-500 transition-colors appearance-none"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admins</option>
                <option value="client">Clients</option>
                <option value="worker">Workers</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Panel */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-bold h-10">
                <th className="pb-3">User Details</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Joined Date</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {filteredUsers.map((usr) => (
                <tr key={usr.id} className="h-14 text-slate-350 hover:bg-slate-900/40 transition-colors">
                  <td className="py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-center font-bold text-white text-xs uppercase">
                        {usr.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="font-semibold text-white text-sm">{usr.name}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Mail className="w-3 h-3" /> {usr.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      usr.role === 'admin' 
                        ? 'bg-rose-500/10 text-rose-455 border border-rose-500/20' 
                        : usr.role === 'client' 
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {usr.role}
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-400">
                    {new Date(usr.joined).toLocaleDateString()}
                  </td>
                  <td className="py-2.5">
                    <StatusBadge status={usr.status} />
                  </td>
                  <td className="py-2.5 text-right">
                    <button className="px-3.5 py-1.5 bg-slate-950 border border-slate-850 hover:border-slate-700 text-slate-300 rounded-lg font-bold text-[10px] transition-colors">
                      Edit Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Users;
