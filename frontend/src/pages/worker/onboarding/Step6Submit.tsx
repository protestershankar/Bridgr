import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import useOnboarding from '../../../hooks/useOnboarding';
import { 
  ArrowLeft, 
  Loader2, 
  CheckCircle, 
  AlertCircle, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar,
  Layers,
  DollarSign
} from 'lucide-react';

export const Step6Submit: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, isLoading, maxCompletedStep } = useOnboarding();
  const [submitted, setSubmitted] = useState(false);

  const mutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post('/workers/me/submit');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workerOnboardingProfile'] });
      setSubmitted(true);
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (!profile) return null;

  // Handle post submit success layout
  if (submitted || profile.verification_status === 'pending') {
    return (
      <div className="space-y-6 font-sans text-center max-w-md mx-auto">
        <div className="p-8 rounded-2xl border border-slate-900 bg-slate-900/40 space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto animate-bounce">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Application Submitted!</h2>
            <p className="text-xs text-slate-450 mt-2 leading-relaxed">
              Your profile is now under review by the Bridgr auditing team. We'll verify your ID proof and resume file, then email you within 24 hours.
            </p>
          </div>

          {/* Status timeline */}
          <div className="border-t border-slate-900 pt-6 space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-emerald-600/20 border border-emerald-500 text-emerald-450 flex items-center justify-center text-[10px] font-bold">
                ✓
              </div>
              <div>
                <p className="text-xs font-bold text-white">Profile Completed</p>
                <p className="text-[9px] text-slate-500 mt-0.5">Steps 1-5 successfully verified</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full bg-indigo-600/20 border border-indigo-500 text-indigo-400 flex items-center justify-center text-[10px] font-bold animate-pulse">
                •
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-400">Admin Review Queue</p>
                <p className="text-[9px] text-slate-500 mt-0.5">CV & ID audits currently processing</p>
              </div>
            </div>

            <div className="flex items-center gap-3 opacity-40">
              <div className="w-6 h-6 rounded-full bg-slate-950 border border-slate-850 text-slate-600 flex items-center justify-center text-[10px] font-bold">
                3
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400">Approved Access</p>
                <p className="text-[9px] text-slate-500 mt-0.5">Unlock client matching dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Checklist computation
  const checklist = [
    { label: 'Profile Details', isComplete: maxCompletedStep >= 1 },
    { label: 'Skills & Expected Payouts', isComplete: maxCompletedStep >= 2 },
    { label: 'Work CV Resume File', isComplete: maxCompletedStep >= 3 },
    { label: 'Portfolio (Optional)', isComplete: true }, // Optional, always green
    { label: 'KYC Identity Document', isComplete: maxCompletedStep >= 5 },
  ];

  const allComplete = checklist.every(item => item.isComplete);

  const resumeDoc = profile.documents.find(d => d.doc_type === 'resume');

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h2 className="text-xl font-bold text-white">Review & Submit</h2>
        <p className="text-xs text-slate-450 mt-1">
          Review your onboarding information before submitting your application for admin review.
        </p>
      </div>

      <div className="space-y-6">
        {/* Onboarding Steps Checklist */}
        <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Completion Checklist</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {checklist.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-900">
                <CheckCircle className={`w-4 h-4 shrink-0 ${item.isComplete ? 'text-emerald-500' : 'text-slate-700'}`} />
                <span className={`text-xs font-semibold ${item.isComplete ? 'text-slate-300' : 'text-slate-500'}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Read-Only Summary Section */}
        <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Profile Overview</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-900 pb-4">
            <div className="space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Full Name</span>
              <p className="text-xs font-bold text-white flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-600" /> {profile.full_name}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Phone Number</span>
              <p className="text-xs font-bold text-white flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-600" /> {profile.phone}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">City / Location</span>
              <p className="text-xs font-bold text-white flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-600" /> {profile.city}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Date of Birth</span>
              <p className="text-xs font-bold text-white flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-600" /> {profile.dob}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-slate-900 pb-4">
            <div className="space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Experience Years</span>
              <p className="text-xs font-bold text-white flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-slate-600" /> {profile.experience_years} Years</p>
            </div>
            <div className="space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Rate Range (USD/hr)</span>
              <p className="text-xs font-bold text-white flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-slate-600" /> ${profile.expected_rate_min} - ${profile.expected_rate_max}/hr</p>
            </div>
          </div>

          <div className="space-y-1 border-b border-slate-900 pb-4">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Skills Stack</span>
            <div className="flex flex-wrap gap-1.5 pt-1.5">
              {profile.skills.map((s, idx) => (
                <span key={idx} className="px-2 py-0.5 bg-slate-950 border border-slate-850 text-[9px] font-bold rounded text-slate-400">
                  {s.skill.name}
                </span>
              ))}
            </div>
          </div>

          {resumeDoc && (
            <div className="space-y-1">
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Uploaded Resume</span>
              <p className="text-xs font-semibold text-white truncate">{resumeDoc.filename}</p>
            </div>
          )}
        </div>

        {/* Action Panel */}
        <div className="pt-4 flex justify-between">
          <button
            type="button"
            onClick={() => navigate('/w/onboarding/5')}
            className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-350 text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {!allComplete ? (
            <div className="flex items-center gap-2 p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-455 text-[10px] font-semibold">
              <AlertCircle className="w-4.5 h-4.5 shrink-0" />
              <span>Please complete all steps in order to submit.</span>
            </div>
          ) : (
            <button
              onClick={() => mutation.mutate()}
              disabled={mutation.isPending}
              className="px-6 py-2.5 bg-emerald-650 hover:bg-emerald-600 disabled:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-900/10 flex items-center gap-2"
            >
              {mutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Submit for Review
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Step6Submit;
