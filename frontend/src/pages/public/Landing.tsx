import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Sparkles, Users, Award, ChevronRight } from 'lucide-react';

export const Landing: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden">
      {/* Decorative gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="h-20 max-w-7xl w-full mx-auto px-6 flex items-center justify-between border-b border-slate-900 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center font-bold text-white text-lg">
            B
          </div>
          <span className="text-xl font-bold tracking-wide">Bridgr</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">
            Login
          </Link>
          <Link 
            to="/register" 
            className="px-4.5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/15 transition-all"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-20 flex flex-col items-center text-center justify-center z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/35 text-indigo-400 text-xs font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          The Future of Work Verification
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight max-w-3xl leading-tight">
          Bridging verified talent with{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500">
            cutting-edge projects
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-xl leading-relaxed">
          Bridgr is a next-generation portal connecting skilled workers, clients, and automated verification rules for secure project completion.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link 
            to="/register" 
            className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 hover:scale-[1.02] transition-all"
          >
            Join as a Partner
            <ChevronRight className="w-5 h-5" />
          </Link>
          <Link 
            to="/affiliate-signup" 
            className="px-8 py-3.5 border border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/80 text-slate-200 font-bold rounded-xl flex items-center justify-center transition-all"
          >
            Become Affiliate
          </Link>
        </div>

        {/* Features Grids */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full text-left">
          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 hover:border-slate-800 transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Trust & Verification</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Every profile is rigorously certified using automated assessment structures to ensure high-performance execution.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 hover:border-slate-800 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Direct Partnerships</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Collaborate closely using custom portals tailored specifically for freelancers, agencies, and enterprise clients.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 hover:border-slate-800 transition-all">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-4">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Fast Invoicing & Payments</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Direct S3 file tracking, milestone release logs, and invoice download configurations guarantee rapid and secure payouts.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-xs text-slate-650 border-t border-slate-900 mt-auto z-10">
        © {new Date().getFullYear()} Bridgr. All rights reserved.
      </footer>
    </div>
  );
};
export default Landing;
