import React from 'react';
import { Navigate } from 'react-router-dom';
import useOnboarding from '../hooks/useOnboarding';
import { Loader2 } from 'lucide-react';

interface WorkerGuardProps {
  children: React.ReactNode;
}

export const WorkerGuard: React.FC<WorkerGuardProps> = ({ children }) => {
  const { profile, isLoading, maxCompletedStep } = useOnboarding();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  if (profile && profile.verification_status !== 'approved') {
    const nextStep = Math.min(maxCompletedStep + 1, 6);
    return <Navigate to={`/w/onboarding/${nextStep}`} replace />;
  }

  return <>{children}</>;
};

export default WorkerGuard;
