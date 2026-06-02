import React from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import TierBadge from '../../components/shared/TierBadge';
import { ShieldCheck, Briefcase, Award, MapPin } from 'lucide-react';

export const Profile: React.FC = () => {
  const profileData = {
    firstName: 'Arjun',
    lastName: 'Sharma',
    email: 'arjun.sharma@bridger.com',
    location: 'Bangalore, India',
    bio: 'Full Stack Engineer specializing in React, Node.js, and scalable cloud architectures. Passionate about building robust systems and delivering clean code.',
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
    projectsCompleted: 14,
    trustScore: 92,
    tier: 'certified' as const,
  };

  return (
    <PageWrapper>
      <div className="space-y-8 max-w-4xl">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-white font-sans">Worker Profile</h2>
          <p className="text-sm text-slate-400 mt-1">Manage your identity details, verified badges, and portfolio links</p>
        </div>

        {/* Profile Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="p-6 md:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 text-2xl font-bold">
                AS
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white leading-tight">
                  {profileData.firstName} {profileData.lastName}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <TierBadge tier={profileData.tier} />
                  <span className="text-xs text-slate-450 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {profileData.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Professional Bio</h4>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-850">
                {profileData.bio}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Verified Technical Skills</h4>
              <div className="flex flex-wrap gap-2">
                {profileData.skills.map((skill, index) => (
                  <span 
                    key={index} 
                    className="px-3 py-1 rounded-lg text-xs font-medium bg-slate-950 border border-slate-850 text-slate-300 flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-450" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Side Info / Stats */}
          <div className="space-y-6">
            {/* Trust Score */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Trust Indicator Score</span>
              <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle 
                    cx="56" cy="56" r="48" 
                    className="stroke-slate-800 fill-none" 
                    strokeWidth="8"
                  />
                  <circle 
                    cx="56" cy="56" r="48" 
                    className="stroke-indigo-500 fill-none" 
                    strokeWidth="8"
                    strokeDasharray={2 * Math.PI * 48}
                    strokeDashoffset={2 * Math.PI * 48 * (1 - profileData.trustScore / 100)}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-black text-white">{profileData.trustScore}</span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Excellent</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-450 leading-normal">
                Trust indicator calculations evaluate project accuracy, punctuality, and verified test history.
              </p>
            </div>

            {/* Metrics */}
            <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                  <Briefcase className="w-4 h-4 text-slate-500" /> Completed Jobs
                </span>
                <span className="text-sm font-bold text-white">{profileData.projectsCompleted}</span>
              </div>
              <div className="flex justify-between items-center pb-1">
                <span className="text-xs text-slate-400 flex items-center gap-1.5 font-medium">
                  <Award className="w-4 h-4 text-slate-500" /> Verification Status
                </span>
                <span className="text-xs font-bold text-emerald-450 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Passed
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Profile;
