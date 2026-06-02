import React, { useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import FileUpload from '../../components/shared/FileUpload';
import { Check, ClipboardList, User, FileText, Globe, ShieldAlert, Award, FileSpreadsheet, Lock } from 'lucide-react';

export const Onboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(2); // Start at step 3 (resume upload) to show interactive upload state
  
  const steps = [
    { label: 'Register Account', icon: Lock },
    { label: 'Basic Profile', icon: User },
    { label: 'Resume Upload', icon: FileText },
    { label: 'Portfolio Link', icon: Globe },
    { label: 'ID Verification', icon: ShieldAlert },
    { label: 'Skill Assessment', icon: Award },
    { label: 'Submit Application', icon: ClipboardList },
    { label: 'Admin Approval', icon: FileSpreadsheet },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <PageWrapper>
      <div className="space-y-8 max-w-4xl">
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-white font-sans">Verification & Onboarding</h2>
          <p className="text-sm text-slate-400 mt-1">Complete the mandatory 8-step verification process to unlock access to client projects</p>
        </div>

        {/* Step Indicator Panel */}
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = idx < currentStep;
              const isActive = idx === currentStep;
              
              return (
                <div key={idx} className="flex flex-col items-center text-center space-y-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-all ${
                    isCompleted 
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-450' 
                      : isActive 
                        ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 shadow-md shadow-indigo-650/10'
                        : 'bg-slate-950 border-slate-850 text-slate-550'
                  }`}>
                    {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                    isActive ? 'text-indigo-400' : isCompleted ? 'text-slate-350' : 'text-slate-500'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic content rendering based on current step */}
        <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-md max-w-xl">
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Step 3: Upload Professional Resume</h3>
                <p className="text-xs text-slate-400">PDF, Word, or Markdown format. Max file size: 10MB.</p>
              </div>

              <FileUpload 
                onUploadSuccess={(url: string) => {
                  console.log('Uploaded file URL:', url);
                  handleNext();
                }} 
              />
            </div>
          )}

          {currentStep !== 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Step {currentStep + 1}: {steps[currentStep].label}</h3>
                <p className="text-xs text-slate-400">Please provide all details truthfully. Your confidentiality is protected at all query layers.</p>
              </div>

              <div className="bg-slate-950 p-6 rounded-xl border border-slate-850 text-center text-slate-400 text-xs">
                Verification modules are dynamically compiled for this environment. Click Next step to proceed.
              </div>
            </div>
          )}

          {/* Stepper Buttons */}
          <div className="flex gap-3 mt-8 border-t border-slate-800 pt-6 justify-between">
            <button
              disabled={currentStep === 0}
              onClick={handlePrev}
              className="px-5 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-300 text-xs font-bold rounded-xl disabled:opacity-30 transition-colors"
            >
              Back
            </button>
            <button
              disabled={currentStep === steps.length - 1}
              onClick={handleNext}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-650/10"
            >
              Continue Next Step
            </button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default Onboarding;
