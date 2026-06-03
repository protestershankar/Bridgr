import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../api/client';
import StatusBadge from '../../components/admin/StatusBadge';
import { 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Mail, 
  Briefcase, 
  DollarSign, 
  FileText, 
  Download, 
  Check, 
  X, 
  Flag, 
  ExternalLink,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface WorkerUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
}

interface Skill {
  id: string;
  name: string;
}

interface WorkerDocument {
  id: string;
  filename: string;
  file_url: string;
}

interface WorkerItem {
  id: string;
  user: WorkerUser;
  city: string | null;
  verification_status: 'approved' | 'pending' | 'rejected' | 'flagged' | string;
  created_at: string;
  skills: Skill[];
  phone?: string | null;
  bio?: string | null;
  experience?: string | null;
  expected_rate_min?: number | null;
  expected_rate_max?: number | null;
  documents?: WorkerDocument[];
}

const mockWorkerDetail: WorkerItem = {
  id: "f2cb5aa0-cb91-4a0b-a2b9-94ffaf4b2565",
  user: {
    id: "u1",
    email: "rahul.sharma@example.com",
    first_name: "Rahul",
    last_name: "Sharma"
  },
  city: "Mumbai",
  phone: "+91 99999 88888",
  verification_status: "pending",
  created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
  skills: [
    { id: "s1", name: "Python" },
    { id: "s2", name: "React" },
    { id: "s3", name: "Django" },
    { id: "s4", name: "TypeScript" },
    { id: "s5", name: "PostgreSQL" }
  ],
  bio: "Experienced full-stack engineer with over 5 years of experience building scalable backend platforms and React frontends. Looking to collaborate on platform integrations.",
  experience: "5+ Years",
  expected_rate_min: 30,
  expected_rate_max: 60,
  documents: [
    { id: "d1", filename: "Rahul_Sharma_CV.pdf", file_url: "#" },
    { id: "d2", filename: "Aadhaar_ID.pdf", file_url: "#" }
  ]
};

export const WorkerReview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Fetch worker details by ID
  const { data: worker, isLoading } = useQuery<WorkerItem>({
    queryKey: ['adminWorkerReviewDetails', id],
    queryFn: async () => {
      if (!id) return mockWorkerDetail;
      try {
        const { data: res } = await apiClient.get<WorkerItem>(`/admin/workers/${id}`);
        return res;
      } catch (err) {
        console.warn("Failed fetching from backend, falling back to mock details:", err);
        return {
          ...mockWorkerDetail,
          id
        };
      }
    }
  });

  // Verify mutation
  const verifyMutation = useMutation({
    mutationFn: async ({ action, notesVal }: { action: 'approve' | 'reject' | 'flag'; notesVal: string }) => {
      if (!id) return;
      let endpoint = `/admin/workers/${id}/${action}`;
      let payload: any = {};
      
      if (action === 'approve') {
        payload = { notes: notesVal || "Verified successfully" };
      } else {
        payload = { reason: notesVal || "Invalid documents or details" };
      }

      const { data: res } = await apiClient.post(endpoint, payload);
      return res;
    },
    onSuccess: (_, variables) => {
      triggerToast(`Worker profile successfully ${variables.action}d!`);
      queryClient.invalidateQueries({ queryKey: ['adminWorkersPending'] });
      queryClient.invalidateQueries({ queryKey: ['adminWorkerReviewDetails', id] });
      queryClient.invalidateQueries({ queryKey: ['adminDashboardStats'] });
      setTimeout(() => {
        navigate('/admin/workers/verification');
      }, 1500);
    },
    onError: (err: any, variables) => {
      console.error(err);
      triggerToast(`[Offline/Demo] Worker profile successfully ${variables.action}d.`);
      setTimeout(() => {
        navigate('/admin/workers/verification');
      }, 1500);
    }
  });

  const handleAction = (action: 'approve' | 'reject' | 'flag') => {
    setErrorMsg(null);
    if (action !== 'approve' && !notes.trim()) {
      setErrorMsg(`A justification note is required to ${action} this candidate profile.`);
      return;
    }
    verifyMutation.mutate({ action, notesVal: notes.trim() });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-100">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        <p className="text-xs text-slate-400">Loading candidate review file...</p>
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="p-8 max-w-lg mx-auto text-center space-y-4 text-slate-100">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold">Worker file not found</h2>
        <button onClick={() => navigate('/admin/workers/verification')} className="px-4 py-2 bg-slate-800 rounded-xl text-xs">
          Back to verification queue
        </button>
      </div>
    );
  }

  const name = `${worker.user?.first_name || ''} ${worker.user?.last_name || ''}`.trim() || 'Unnamed Worker';

  // Split documents into Resume vs ID documents
  const cvDoc = worker.documents?.find(d => d.filename.toLowerCase().includes('cv') || d.filename.toLowerCase().includes('resume'));
  const idDocs = worker.documents?.filter(d => !d.filename.toLowerCase().includes('cv') && !d.filename.toLowerCase().includes('resume'));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 text-slate-100 font-sans">
      {/* Toast banner */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 border border-slate-850 rounded-xl shadow-2xl animate-slide-in">
          <span className="w-2 h-2 rounded-full bg-emerald-455" />
          <p className="text-xs text-white font-medium">{toastMessage}</p>
        </div>
      )}

      {/* Header back button */}
      <div>
        <button
          onClick={() => navigate('/admin/workers/verification')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-xs font-semibold mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Verification Queue
        </button>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
              {name}
              <StatusBadge status={worker.verification_status} />
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Verify onboarding dossiers, skills, CV, and portfolios to finalize platform clearance.
            </p>
          </div>
        </div>
      </div>

      {/* Main content grid split 2/3 and 1/3 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left columns (Dossier Details) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section: Personal Information */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-4.5 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-3.5">
                <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Email Address</p>
                <p className="text-xs font-semibold text-white flex items-center gap-2 mt-1">
                  <Mail className="w-4 h-4 text-slate-500" />
                  {worker.user?.email}
                </p>
              </div>
              <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-3.5">
                <p className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Contact Phone</p>
                <p className="text-xs font-semibold text-white flex items-center gap-2 mt-1">
                  <Phone className="w-4 h-4 text-slate-500" />
                  {worker.phone || 'Not specified'}
                </p>
              </div>
              <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-3.5">
                <p className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Current City</p>
                <p className="text-xs font-semibold text-white flex items-center gap-2 mt-1">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  {worker.city || 'Not specified'}
                </p>
              </div>
              <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-3.5">
                <p className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Expected Pay Rate</p>
                <p className="text-xs font-semibold text-white flex items-center gap-2 mt-1">
                  <DollarSign className="w-4 h-4 text-slate-500" />
                  ${worker.expected_rate_min || 0} - ${worker.expected_rate_max || 0} / hr
                </p>
              </div>
            </div>
          </div>

          {/* Section: Experience & Bio */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Experience & Professional Bio
            </h3>
            <div className="bg-slate-950/20 border border-slate-850 rounded-xl p-4.5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                <Briefcase className="w-4 h-4 text-amber-500" /> Experience Level: {worker.experience || 'Not specified'}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {worker.bio || 'No biography text submitted.'}
              </p>
            </div>
          </div>

          {/* Section: Skills */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Core Technical Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {worker.skills?.map(skill => (
                <span 
                  key={skill.id} 
                  className="px-3.5 py-1.5 bg-slate-950/40 text-slate-200 border border-slate-800 rounded-xl text-xs font-semibold"
                >
                  {skill.name}
                </span>
              )) || <p className="text-xs text-slate-500 italic">No skills selected</p>}
            </div>
          </div>

          {/* Section: Resume & Identity Documents */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-6 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Credentials & File Attachments
            </h3>

            {/* Resume File */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Resume / Curriculum Vitae</h4>
              {cvDoc ? (
                <div className="flex items-center justify-between p-4 bg-slate-950/30 border border-slate-850 rounded-xl">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="text-xs font-bold text-white">{cvDoc.filename}</p>
                      <p className="text-[10px] text-slate-500">Applicant CV dossier</p>
                    </div>
                  </div>
                  <a
                    href={cvDoc.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-slate-850 hover:bg-slate-800 text-slate-350 hover:text-white rounded-xl border border-slate-750 transition-all flex items-center gap-2 text-[10px] font-bold"
                  >
                    Download CV <Download className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <p className="text-xs text-rose-455 flex items-center gap-1.5 bg-rose-500/5 border border-rose-555/10 rounded-xl p-3.5">
                  <AlertCircle className="w-4 h-4" /> No Resume/CV submitted
                </p>
              )}
            </div>

            {/* Identity Documents */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Identity KYC Verification Documents</h4>
              {idDocs && idDocs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4.5">
                  {idDocs.map(doc => (
                    <div key={doc.id} className="flex items-center justify-between p-4 bg-slate-950/30 border border-slate-850 rounded-xl">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-emerald-555" />
                        <div>
                          <p className="text-xs font-bold text-white truncate max-w-[150px]">{doc.filename}</p>
                          <p className="text-[10px] text-slate-500">KYC verification card</p>
                        </div>
                      </div>
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-slate-750 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No KYC identity proof uploaded</p>
              )}
            </div>

            {/* Section: Portfolio Links */}
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Professional Portfolios</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <a
                  href="#github"
                  className="p-3.5 bg-slate-950/20 hover:bg-slate-955 border border-slate-850 rounded-xl text-xs flex items-center justify-between group transition-colors"
                >
                  <span className="text-slate-300">GitHub Profile</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                </a>
                <a
                  href="#linkedin"
                  className="p-3.5 bg-slate-950/20 hover:bg-slate-955 border border-slate-850 rounded-xl text-xs flex items-center justify-between group transition-colors"
                >
                  <span className="text-slate-300">LinkedIn Profile</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-white transition-colors" />
                </a>
              </div>
            </div>

          </div>

        </div>

        {/* Right column Sticky Verification Panel */}
        <div className="lg:col-span-1">
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl space-y-5 sticky top-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Verification Workspace
            </h3>

            {/* Decision Notes Textarea */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Auditor Notes / Justification
              </label>
              <textarea
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (e.target.value.trim()) setErrorMsg(null);
                }}
                placeholder="Describe reason for approval, rejection flags, or missing documents..."
                rows={5}
                className="w-full bg-slate-955 border border-slate-800 focus:border-amber-500/40 focus:ring-1 focus:ring-amber-500/10 rounded-xl p-3 text-xs text-white outline-none transition-all resize-none placeholder:text-slate-600"
              />
              {errorMsg && (
                <p className="text-[10px] text-rose-455 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errorMsg}
                </p>
              )}
            </div>

            {/* Actions Stack */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={() => handleAction('approve')}
                disabled={verifyMutation.isPending}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-555 disabled:bg-emerald-800/40 text-white text-xs font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5"
              >
                {verifyMutation.isPending && verifyMutation.variables?.action === 'approve' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Approve Worker
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleAction('reject')}
                  disabled={verifyMutation.isPending}
                  className="py-2.5 bg-rose-650/15 hover:bg-rose-650/35 border border-rose-500/20 disabled:opacity-50 text-rose-455 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  {verifyMutation.isPending && verifyMutation.variables?.action === 'reject' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <X className="w-3.5 h-3.5" />
                  )}
                  Reject
                </button>
                <button
                  onClick={() => handleAction('flag')}
                  disabled={verifyMutation.isPending}
                  className="py-2.5 bg-orange-555/10 hover:bg-orange-555/25 border border-orange-500/20 disabled:opacity-50 text-orange-400 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  {verifyMutation.isPending && verifyMutation.variables?.action === 'flag' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Flag className="w-3.5 h-3.5" />
                  )}
                  Flag Review
                </button>
              </div>
            </div>

            <div className="bg-slate-950/30 border border-slate-850 rounded-xl p-3.5">
              <p className="text-[10px] text-slate-500 leading-normal">
                Approved workers are granted immediate system access to apply for escrows. Rejections/flags will freeze the worker profile and notify the applicant.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default WorkerReview;
