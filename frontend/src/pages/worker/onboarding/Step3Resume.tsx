import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import useOnboarding from '../../../hooks/useOnboarding';
import { ArrowLeft, ArrowRight, UploadCloud, FileText, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

export const Step3Resume: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, isLoading: isProfileLoading } = useOnboarding();

  const [uploadedResume, setUploadedResume] = useState<{ filename: string; file_url?: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  useEffect(() => {
    if (profile) {
      const resume = profile.documents.find((d) => d.doc_type === 'resume');
      if (resume) {
        setUploadedResume({ filename: resume.filename, file_url: resume.file_url });
      }
    }
  }, [profile]);

  const patchStep3Mutation = useMutation({
    mutationFn: async (payload: { filename: string; s3_key: string }) => {
      const { data } = await apiClient.patch('/workers/me/step/3', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workerOnboardingProfile'] });
      navigate('/w/onboarding/4');
    },
  });

  const onDrop = async (acceptedFiles: File[], rejectedFiles: any[]) => {
    setUploadError(null);
    setUploadProgress(0);

    if (rejectedFiles.length > 0) {
      const rejections = rejectedFiles[0];
      if (rejections.errors[0].code === 'file-too-large') {
        setUploadError('File is too large. Maximum size is 10MB.');
      } else if (rejections.errors[0].code === 'file-invalid-type') {
        setUploadError('Invalid file type. Only PDF and DOCX files are allowed.');
      } else {
        setUploadError(rejections.errors[0].message);
      }
      return;
    }

    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setIsUploading(true);

    try {
      // 1. Get presigned upload URL
      const { data: uploadInfo } = await apiClient.post<{ upload_url: string; s3_key: string }>(
        '/workers/me/upload-url',
        { doc_type: 'resume', filename: file.name }
      );

      // 2. Upload file to S3/R2 directly (Use fresh axios instance to avoid Auth interceptor headers)
      await axios.put(uploadInfo.upload_url, file, {
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : 0;
          setUploadProgress(percentCompleted);
        },
      });

      // 3. Patch step/3 details
      await patchStep3Mutation.mutateAsync({
        filename: file.name,
        s3_key: uploadInfo.s3_key,
      });

      setUploadedResume({ filename: file.name });
    } catch (err: any) {
      console.error('File upload error:', err);
      setUploadError(err.response?.data?.detail || 'An error occurred during file upload.');
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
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
        <h2 className="text-xl font-bold text-white">Resume Submission</h2>
        <p className="text-xs text-slate-400 mt-1">
          Upload your latest CV or professional resume document. PDF and DOCX files up to 10MB are supported.
        </p>
      </div>

      <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/40 space-y-6">
        {/* Dropzone area */}
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
            isDragActive 
              ? 'border-indigo-500 bg-indigo-500/5' 
              : 'border-slate-800 hover:border-slate-700 bg-slate-950/40'
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud className="w-10 h-10 text-indigo-500 mb-3" />
          <p className="text-xs font-semibold text-white text-center">
            {isDragActive ? 'Drop your resume file here...' : 'Drag & drop your resume file here, or click to browse'}
          </p>
          <span className="text-[10px] text-slate-650 mt-1">Supports PDF, DOCX (Max 10MB)</span>
        </div>

        {/* Upload Error banner */}
        {uploadError && (
          <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-455 text-[11px] font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Upload Progress Bar */}
        {isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Uploading Resume...</span>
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
        {uploadedResume && !isUploading && (
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-450 shrink-0">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white truncate max-w-[250px]">{uploadedResume.filename}</p>
                <span className="text-[9px] text-emerald-550 font-bold uppercase tracking-wider flex items-center gap-1 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> File ready
                </span>
              </div>
            </div>
            {uploadedResume.file_url && (
              <a 
                href={uploadedResume.file_url} 
                target="_blank" 
                rel="noreferrer" 
                className="text-[10px] font-bold text-indigo-400 hover:underline"
              >
                Preview File
              </a>
            )}
          </div>
        )}

        {/* Navigation Action Buttons */}
        <div className="pt-4 flex justify-between border-t border-slate-900">
          <button
            type="button"
            onClick={() => navigate('/w/onboarding/2')}
            className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-350 text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          
          <button
            type="button"
            disabled={!uploadedResume || isUploading}
            onClick={() => navigate('/w/onboarding/4')}
            className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-indigo-900/10 flex items-center gap-2"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step3Resume;
