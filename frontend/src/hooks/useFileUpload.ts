import { useState, useCallback } from 'react';
import { apiClient } from '../api/client';
import axios from 'axios';

interface UploadProgress {
  percentage: number;
  loaded: number;
  total: number;
}

export const useFileUpload = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  const uploadFile = useCallback(async (file: File, folder = 'uploads'): Promise<string> => {
    setIsUploading(true);
    setProgress({ percentage: 0, loaded: 0, total: file.size });
    setError(null);
    setUrl(null);

    try {
      // Step 1: Request presigned URL from backend api
      const presignResponse = await apiClient.post<{ uploadUrl: string; fileUrl: string }>(
        '/uploads/presign',
        {
          fileName: file.name,
          fileType: file.type,
          folderName: folder,
        }
      );

      const { uploadUrl, fileUrl } = presignResponse.data;

      // Step 2: Upload file directly to S3 bucket using the presigned URL
      await axios.put(uploadUrl, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          const loaded = progressEvent.loaded;
          const total = progressEvent.total || file.size;
          const percentage = Math.round((loaded * 100) / total);
          setProgress({ percentage, loaded, total });
        },
      });

      setIsUploading(false);
      setUrl(fileUrl);
      return fileUrl;
    } catch (err) {
      setIsUploading(false);
      const errMsg = err instanceof Error ? err.message : 'Upload failed';
      setError(errMsg);
      throw new Error(errMsg);
    }
  }, []);

  return {
    uploadFile,
    isUploading,
    progress,
    error,
    url,
  };
};
export default useFileUpload;
