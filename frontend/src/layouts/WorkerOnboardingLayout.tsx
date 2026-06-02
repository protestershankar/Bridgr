import React from 'react';
import { useLocation, Navigate, Outlet } from 'react-router-dom';
import useOnboarding from '../hooks/useOnboarding';
import { Check, Loader2 } from 'lucide-react';

export const WorkerOnboardingLayout: React.FC = () => {
  const location = useLocation();
  const { profile, isLoading, maxCompletedStep } = useOnboarding();

  // Extract current step from URL path (/w/onboarding/1-6)
  const stepMatch = location.pathname.match(/\/w\/onboarding\/(\d)/);
  const currentStep = stepMatch ? parseInt(stepMatch[1], 10) : 1;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-500 font-sans">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <span className="text-xs font-semibold">Loading onboarding workspace...</span>
      </div>
    );
  }

  // Guard: Cannot skip ahead
  // If the user tries to access a step greater than maxCompletedStep + 1, redirect them to the correct step
  const allowedStep = Math.min(maxCompletedStep + 1, 6);
  if (currentStep > allowedStep) {
    return <Navigate to={`/w/onboarding/${allowedStep}`} replace />;
  }

  // Redirect if worker is already approved
  if (profile?.verification_status === 'approved') {
    return <Navigate to="/w/dashboard" replace />;
  }

  const steps = [
    { label: 'Profile', desc: 'Personal details' },
    { label: 'Skills', desc: 'Rates & bio' },
    { label: 'Resume', desc: 'Work history' },
    { label: 'Portfolio', desc: 'Samples' },
    { label: 'ID Proof', desc: 'Verification' },
    { label: 'Submit', desc: 'Final review' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="h-16 border-b border-slate-900 bg-slate-950 px-6 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-sm shrink-0">
            B
          </div>
          <span className="font-bold text-sm tracking-wider uppercase bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Bridgr Onboarding
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900 border border-slate-800 rounded-full px-3 py-1">
            Worker Portal
          </span>
        </div>
      </header>

      {/* Progress Stepper Bar */}
      <div className="max-w-4xl w-full mx-auto px-6 pt-8 pb-4">
        <div className="relative flex items-center justify-between">
          {/* Background Connecting Line */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-slate-900 -z-10" />
          
          {/* Progress Colored Connecting Line */}
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-indigo-500 -z-10 transition-all duration-300"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />

          {/* Step Circles */}
          {steps.map((step, index) => {
            const stepNum = index + 1;
            const isActive = currentStep === stepNum;
            const isCompleted = stepNum <= maxCompletedStep;

            return (
              <div key={index} className="flex flex-col items-center relative">
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all border ${
                    isActive 
                      ? 'bg-indigo-600 border-indigo-500 text-white ring-4 ring-indigo-500/20 scale-110 shadow-lg shadow-indigo-650/20' 
                      : isCompleted 
                      ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-400' 
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : stepNum}
                </div>
                {/* Labels (Hidden on extra small screens) */}
                <div className="absolute top-10 text-center w-24 hidden sm:block">
                  <span className={`text-[10px] font-bold tracking-wider uppercase block ${
                    isActive ? 'text-white' : isCompleted ? 'text-emerald-450' : 'text-slate-500'
                  }`}>
                    {step.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stepped Workspace Content */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12 md:py-16">
        <Outlet />
      </main>
    </div>
  );
};

export default WorkerOnboardingLayout;
