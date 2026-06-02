import React, { useRef, useState } from 'react';
import useFileUpload from '../../hooks/useFileUpload';
import { Upload, AlertCircle, CheckCircle2 } from 'lucide-react';

interface FileUploadProps {
  onUploadSuccess: (url: string) => void;
  folder?: string;
  allowedTypes?: string[];
  maxSizeMB?: number;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  onUploadSuccess,
  folder = 'uploads',
  allowedTypes,
  maxSizeMB = 10,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile, isUploading, progress, error, url } = useFileUpload();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndUpload = async (file: File) => {
    if (allowedTypes && !allowedTypes.includes(file.type)) {
      alert('Invalid file type');
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      alert(`File is too large. Max size is ${maxSizeMB}MB.`);
      return;
    }

    setSelectedFileName(file.name);
    try {
      const uploadedUrl = await uploadFile(file, folder);
      onUploadSuccess(uploadedUrl);
    } catch (e) {
      console.error(e);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndUpload(e.target.files[0]);
    }
  };

  const triggerInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerInput}
        className={`relative flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${
          dragActive
            ? 'border-indigo-500 bg-indigo-500/5'
            : url
            ? 'border-emerald-500/50 bg-emerald-500/5'
            : 'border-slate-700 hover:border-slate-600 bg-slate-800/40 hover:bg-slate-800/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleChange}
          accept={allowedTypes?.join(',')}
        />

        {isUploading ? (
          <div className="flex flex-col items-center w-full py-4">
            <Upload className="w-8 h-8 text-indigo-400 animate-bounce mb-3" />
            <p className="text-sm font-semibold text-slate-300">Uploading {selectedFileName}...</p>
            {progress && (
              <div className="w-full max-w-xs mt-3">
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Progress</span>
                  <span>{progress.percentage}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all duration-150" 
                    style={{ width: `${progress.percentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        ) : url ? (
          <div className="flex flex-col items-center text-center py-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mb-2" />
            <p className="text-sm font-semibold text-emerald-400">File uploaded successfully!</p>
            <p className="text-xs text-slate-400 mt-1 max-w-[250px] truncate">{selectedFileName}</p>
            <span className="mt-3 text-xs text-indigo-400 underline font-medium hover:text-indigo-300">
              Replace file
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center py-4">
            <Upload className="w-8 h-8 text-slate-500 mb-3" />
            <p className="text-sm font-semibold text-slate-300">
              Drag & drop file here or <span className="text-indigo-400">browse</span>
            </p>
            <p className="text-xs text-slate-500 mt-2">
              Supports files up to {maxSizeMB}MB
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 mt-2 text-xs text-rose-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
export default FileUpload;
