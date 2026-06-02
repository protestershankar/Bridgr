import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import useOnboarding from '../../../hooks/useOnboarding';
import { 
  ArrowLeft, 
  ArrowRight, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Loader2, 
  ShieldAlert 
} from 'lucide-react';

export const Step5IDProof: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, isLoading: isProfileLoading } = useOnboarding();

  const [idType, setIdType] = useState<string>('');
  const [uploadedId, setUploadedId] = useState<{ filename: string; file_url?: string } | null>(null);
  
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  useEffect(() => {
    if (profile) {
      setIdType(profile.id_proof_type || '');
      const idProof = profile.documents.find((d) => d.doc_type === 'id_proof');
      if (idProof) {
        setUploadedId({ filename: idProof.filename, file_url: idProof.file_url });
      }
    }
  }, [profile]);

  const patchStep5Mutation = useMutation({
    mutationFn: async (payload: { id_proof_type: string; filename: string; s3_key: string }) => {
      const { data } = await apiClient.patch('/workers/me/step/5', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workerOnboardingProfile'] });
      navigate('/w/onboarding/6');
    },
  });

  const onDrop = async (acceptedFiles: File[], rejectedFiles: any[]) => {
    setUploadError(null);
    setUploadProgress(0);

    if (!idType) {
      setUploadError('Please select your ID document type first.');
      return;
    }

    if (rejectedFiles.length > 0) {
      const rejections = rejectedFiles[0];
      if (rejections.errors[0].code === 'file-too-large') {
        setUploadError('File is too large. Maximum size is 5MB.');
      } else if (rejections.errors[0].code === 'file-invalid-type') {
        setUploadError('Invalid file type. Only JPG, PNG, and PDF files are allowed.');
      } else {
        setUploadError(rejections.errors[0].message);
      }
      return;
    }

    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setIsUploading(true);

    try {
      // 1. Get presigned S3 upload URL
      const { data: uploadInfo } = await apiClient.post<{ upload_url: string; s3_key: string }>(
        '/workers/me/upload-url',
        { doc_type: 'id_proof', filename: file.name }
      );

      // 2. Upload directly to S3
      await axios.put(uploadInfo.upload_url, file, {
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          setUploadProgress(percentCompleted);
        },
      });

      // 3. Patch step 5 data
      await patchStep5Mutation.mutateAsync({
        id_proof_type: idType,
        filename: file.name,
        s3_key: uploadInfo.s3_key,
      });

      setUploadedId({ filename: file.name });
    } catch (err: any) {
      console.error(err);
      setUploadError(err.response?.data?.detail || 'An error occurred during file upload.');
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png'],
      'application/pdf': ['.pdf'],
    },
    disabled: !idType,
  });

  if (isProfileLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h2 className="text-xl font-bold text-white">Identity Verification</h2>
        <p className="text-xs text-slate-400 mt-1">
          To ensure platform trust and security, upload a valid form of identification.
        </p>
      </div>

      <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 space-y-6">
        {/* ID type dropdown */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Select ID Type
          </label>
          <select
            value={idType}
            onChange={(e) => {
              setIdType(e.target.value);
              setUploadError(null);
            }}
            className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 text-xs text-white rounded-xl px-4 py-3 outline-none transition-colors"
          >
            <option value="">Choose document type...</option>
            <option value="Aadhaar">Aadhaar Card (India)</option>
            <option value="PAN">PAN Card (India)</option>
            <option value="Passport">Passport</option>
            <option value="Driving License">Driving License</option>
          </select>
        </div>

        {/* Dropzone */}
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-all ${
            !idType
              ? 'border-slate-850 opacity-40 cursor-not-allowed bg-slate-950/20'
              : isDragActive
              ? 'border-indigo-500 bg-indigo-500/5 cursor-pointer'
              : 'border-slate-800 hover:border-slate-700 bg-slate-950/40 cursor-pointer'
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud className="w-10 h-10 text-indigo-500 mb-3" />
          <p className="text-xs font-semibold text-white text-center">
            {!idType 
              ? 'Select ID type first to activate upload area' 
              : isDragActive 
              ? 'Drop your identity file here...' 
              : 'Drag & drop ID file here, or click to browse'}
          </p>
          <span className="text-[10px] text-slate-650 mt-1">Supports JPG, PNG, PDF (Max 5MB)</span>
        </div>

        {/* Info Banner */}
        <div className="p-4 rounded-xl border border-indigo-500/10 bg-indigo-500/5 flex gap-3 text-slate-400 text-xs leading-normal">
          <ShieldAlert className="w-5 h-5 text-indigo-400 shrink-0" />
          <p className="font-medium text-slate-450">
            <strong>Confidentiality Note:</strong> Your ID document is only visible to Bridgr Super-Admins for KYC/verification audits. It is strictly never shared with clients or third-parties.
          </p>
        </div>

        {/* Upload Error */}
        {uploadError && (
          <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-455 text-[11px] font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Progress Bar */}
        {isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Uploading Verification File...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Uploaded File status box */}
        {uploadedId && !isUploading && (
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-450 shrink-0">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white truncate max-w-[250px]">{uploadedId.filename}</p>
                <span className="text-[9px] text-emerald-555 font-bold uppercase tracking-wider flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Uploaded ID Linked ({idType})
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Action Buttons */}
        <div className="pt-4 flex justify-between border-t border-slate-900">
          <button
            type="button"
            onClick={() => navigate('/w/onboarding/4')}
            className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-350 text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          
          <button
            type="button"
            disabled={!uploadedId || !idType || isUploading}
            onClick={() => navigate('/w/onboarding/6')}
            className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-indigo-900/10 flex items-center gap-2"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step5IDProof;
