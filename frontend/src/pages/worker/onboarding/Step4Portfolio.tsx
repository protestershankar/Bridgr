import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../api/client';
import useOnboarding from '../../../hooks/useOnboarding';
import { useDropzone } from 'react-dropzone';
import { 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Trash2, 
  Link as LinkIcon, 
  FileUp, 
  Loader2, 
  AlertTriangle 
} from 'lucide-react';

interface PortfolioItem {
  id: string;
  type: 'url' | 'file';
  url?: string;
  filename?: string;
  s3_key?: string;
  file?: File;
  description: string;
  isUploading?: boolean;
  uploadProgress?: number;
  uploadError?: string | null;
}

export const Step4Portfolio: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, isLoading: isProfileLoading } = useOnboarding();

  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      // Map existing portfolio items
      const existingDocs = profile.documents.filter(
        (d) => d.doc_type === 'portfolio_file' || d.doc_type === 'portfolio_url'
      );
      
      const mappedItems: PortfolioItem[] = existingDocs.map((doc) => ({
        id: doc.id,
        type: doc.doc_type === 'portfolio_url' ? 'url' : 'file',
        url: doc.doc_type === 'portfolio_url' ? doc.file_url : undefined,
        filename: doc.doc_type === 'portfolio_file' ? doc.filename : undefined,
        s3_key: doc.doc_type === 'portfolio_file' ? doc.file_url : undefined, // hold pre-signed key
        description: doc.doc_type === 'portfolio_url' ? doc.filename : 'Portfolio Work File',
      }));

      setItems(mappedItems);
    }
  }, [profile]);

  const patchStep4Mutation = useMutation({
    mutationFn: async (payload: { portfolio_items: any[] }) => {
      const { data } = await apiClient.patch('/workers/me/step/4', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workerOnboardingProfile'] });
      navigate('/w/onboarding/5');
    },
  });

  const addItem = () => {
    if (items.length >= 5) return;
    setItems([
      ...items,
      {
        id: Math.random().toString(36).substring(7),
        type: 'url',
        description: '',
      },
    ]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, updates: Partial<PortfolioItem>) => {
    setItems(
      items.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  // Drag-and-drop file upload for a specific portfolio item index
  const PortfolioFileDropzone: React.FC<{ item: PortfolioItem }> = ({ item }) => {
    const onDropFile = async (accepted: File[]) => {
      if (accepted.length === 0) return;
      const file = accepted[0];
      updateItem(item.id, { file, filename: file.name, uploadError: null });
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      onDrop: onDropFile,
      maxFiles: 1,
      maxSize: 5 * 1024 * 1024, // 5MB
      accept: {
        'image/*': ['.jpg', '.jpeg', '.png'],
        'application/pdf': ['.pdf'],
      },
    });

    return (
      <div 
        {...getRootProps()}
        className={`border border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors ${
          isDragActive 
            ? 'border-indigo-500 bg-indigo-500/5' 
            : 'border-slate-800 hover:border-slate-700 bg-slate-950/20'
        }`}
      >
        <input {...getInputProps()} />
        <FileUp className="w-6 h-6 text-slate-500 mb-1.5" />
        <p className="text-[10px] font-bold text-slate-450 text-center">
          {item.filename ? `Selected: ${item.filename}` : 'Drag & drop image/PDF here, or click'}
        </p>
        <span className="text-[8px] text-slate-600 mt-0.5">JPG, PNG, PDF (Max 5MB)</span>
      </div>
    );
  };

  const handleSave = async (skip: boolean = false) => {
    setGeneralError(null);

    if (skip) {
      setIsSubmitting(true);
      try {
        await patchStep4Mutation.mutateAsync({ portfolio_items: [] });
      } catch (err: any) {
        setGeneralError('Failed to skip step. Try again.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Validation
    for (const item of items) {
      if (item.type === 'url' && !item.url) {
        setGeneralError('Please enter a URL for all portfolio links.');
        return;
      }
      if (item.type === 'file' && !item.file && !item.s3_key) {
        setGeneralError('Please upload a file for all portfolio upload entries.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const savedItems = [];

      for (const item of items) {
        if (item.type === 'url') {
          savedItems.push({
            url: item.url,
            description: item.description,
          });
        } else {
          // File upload item
          if (item.file) {
            // Upload file first
            const { data: uploadInfo } = await apiClient.post(
              '/workers/me/upload-url',
              { doc_type: 'portfolio', filename: item.file.name }
            );

            await axios.put(uploadInfo.upload_url, item.file, {
              headers: { 'Content-Type': item.file.type || 'application/octet-stream' },
            });

            savedItems.push({
              filename: item.file.name,
              s3_key: uploadInfo.s3_key,
              description: item.description || 'Portfolio Work File',
            });
          } else {
            // Existing uploaded file, carry over
            savedItems.push({
              filename: item.filename,
              s3_key: item.s3_key,
              description: item.description || 'Portfolio Work File',
            });
          }
        }
      }

      await patchStep4Mutation.mutateAsync({ portfolio_items: savedItems });
    } catch (err: any) {
      console.error(err);
      setGeneralError(err.response?.data?.detail || 'An error occurred during portfolio save.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isProfileLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold text-white">Project Portfolio</h2>
          <p className="text-xs text-slate-400 mt-1">
            Showcase your best engineering or creative accomplishments. You can add up to 5 items (links or files).
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleSave(true)}
          disabled={isSubmitting}
          className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-wider"
        >
          Skip for now
        </button>
      </div>

      <div className="space-y-4">
        {items.map((item, index) => (
          <div key={item.id} className="p-4 rounded-xl border border-slate-900 bg-slate-900/40 relative space-y-4">
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="absolute right-4 top-4 text-slate-650 hover:text-rose-455 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">
              Portfolio Item #{index + 1}
            </span>

            {/* Type selector toggle */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => updateItem(item.id, { type: 'url' })}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1.5 transition-colors ${
                  item.type === 'url'
                    ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                    : 'bg-slate-950 border-slate-850 text-slate-500'
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" /> Web Link
              </button>
              <button
                type="button"
                onClick={() => updateItem(item.id, { type: 'file' })}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1.5 transition-colors ${
                  item.type === 'file'
                    ? 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                    : 'bg-slate-950 border-slate-850 text-slate-500'
                }`}
              >
                <FileUp className="w-3.5 h-3.5" /> Upload File
              </button>
            </div>

            {/* Input display depends on type */}
            {item.type === 'url' ? (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Portfolio Link URL
                </label>
                <input
                  type="url"
                  placeholder="e.g. https://github.com/username/project"
                  value={item.url || ''}
                  onChange={(e) => updateItem(item.id, { url: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl px-4 py-2.5 text-xs text-white outline-none transition-colors"
                />
              </div>
            ) : (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Work File Upload
                </label>
                <PortfolioFileDropzone item={item} />
              </div>
            )}

            {/* Description textarea */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Description / Context
              </label>
              <textarea
                rows={2}
                placeholder="Explain your contribution or technologies used in this project."
                value={item.description}
                onChange={(e) => updateItem(item.id, { description: e.target.value })}
                className="w-full bg-slate-950 border border-slate-850 focus:border-indigo-550 rounded-xl p-3 text-xs text-white outline-none transition-colors resize-none placeholder:text-slate-650"
              />
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="p-8 border border-dashed border-slate-850 rounded-2xl flex flex-col items-center justify-center text-slate-550">
            <span className="text-xs font-semibold">No portfolio items added yet.</span>
            <p className="text-[10px] text-slate-600 mt-1">This step is completely optional. You can add links later.</p>
          </div>
        )}

        {items.length < 5 && (
          <button
            type="button"
            onClick={addItem}
            className="w-full py-3 border border-dashed border-indigo-500/30 hover:border-indigo-500/60 rounded-xl flex items-center justify-center gap-1.5 text-indigo-400 hover:text-white transition-all text-xs font-semibold bg-indigo-500/5 hover:bg-indigo-550/10"
          >
            <Plus className="w-4 h-4" /> Add Portfolio Item
          </button>
        )}

        {generalError && (
          <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-455 text-[11px] font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{generalError}</span>
          </div>
        )}

        {/* Navigation Action Buttons */}
        <div className="pt-6 flex justify-between border-t border-slate-900">
          <button
            type="button"
            onClick={() => navigate('/w/onboarding/3')}
            className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-355 text-xs font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave(false)}
            className="px-6 py-2.5 bg-indigo-650 hover:bg-indigo-600 disabled:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-lg shadow-indigo-900/10 flex items-center gap-2"
          >
            {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save & Continue <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Step4Portfolio;
