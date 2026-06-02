import React, { useState } from 'react';
import PageWrapper from '../../components/layout/PageWrapper';
import JobBriefForm from '../../components/client/JobBriefForm';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const SubmitJob: React.FC = () => {
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (data: { title: string; description: string; budget: number; skills: string[] }) => {
    setLoading(true);
    console.log('Submitting job contract brief:', data);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
    }, 1550);
  };

  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <Link to="/c/dashboard" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white font-medium mb-3">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h2 className="text-2xl font-bold text-white font-sans">Create Contract Brief</h2>
          <p className="text-sm text-slate-400 mt-1">Specify your project deliverables and budget scope to match professionals</p>
        </div>

        {/* Content */}
        {success ? (
          <div className="max-w-md p-8 text-center rounded-2xl border border-slate-850 bg-slate-900/60 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-4 animate-bounce">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-sans">Job Posted Successfully!</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Your contract listing is now active. Qualified candidates with matching verified skills will be notified and can start applying immediately.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button 
                onClick={() => setSuccess(false)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                Post Another Job
              </button>
              <Link 
                to="/c/dashboard" 
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <JobBriefForm onSubmit={handleSubmit} isLoading={loading} />
        )}
      </div>
    </PageWrapper>
  );
};
export default SubmitJob;
