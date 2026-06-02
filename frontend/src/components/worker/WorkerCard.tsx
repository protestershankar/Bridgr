import React from 'react';
import TierBadge from '../shared/TierBadge';
import { Mail, MapPin, Briefcase } from 'lucide-react';

export interface WorkerProfile {
  id: string;
  name: string;
  email: string;
  location?: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  skills: string[];
  bio?: string;
  jobCount: number;
}

interface WorkerCardProps {
  profile: WorkerProfile;
  onClick?: () => void;
}

export const WorkerCard: React.FC<WorkerCardProps> = ({ profile, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`p-6 rounded-xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 transition-all duration-300 cursor-pointer ${
        onClick ? 'active:scale-[0.98]' : ''
      }`}
    >
      {/* Header with Avatar and Tier */}
      <div className="flex justify-between items-start gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-500/10">
            {profile.name.split(' ').map((n) => n[0]).join('')}
          </div>
          <div>
            <h3 className="text-base font-semibold text-white leading-tight">{profile.name}</h3>
            <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{profile.location || 'Remote'}</span>
            </div>
          </div>
        </div>
        <TierBadge tier={profile.tier} />
      </div>

      {/* Bio */}
      {profile.bio && (
        <p className="mt-4 text-xs text-slate-400 leading-relaxed line-clamp-2">
          {profile.bio}
        </p>
      )}

      {/* Skills list */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {profile.skills.slice(0, 4).map((skill, index) => (
          <span 
            key={index} 
            className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 border border-slate-700 text-slate-300"
          >
            {skill}
          </span>
        ))}
        {profile.skills.length > 4 && (
          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-850 text-slate-400">
            +{profile.skills.length - 4} more
          </span>
        )}
      </div>

      {/* Divider */}
      <div className="w-full h-px bg-slate-800/80 my-4" />

      {/* Footer statistics */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <Briefcase className="w-4 h-4 text-slate-500" />
          <span>{profile.jobCount} Jobs Completed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Mail className="w-4 h-4 text-slate-500" />
          <span className="truncate max-w-[120px]">{profile.email}</span>
        </div>
      </div>
    </div>
  );
};
export default WorkerCard;
