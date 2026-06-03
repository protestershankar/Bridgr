import { apiClient } from './client';

export interface WorkerUser {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
}

export interface Skill {
  id: string;
  name: string;
}

export interface WorkerDocument {
  id: string;
  doc_type: string;
  filename: string;
  file_url: string;
  uploaded_at: string;
}

export interface WorkerProfile {
  id: string;
  user_id: string;
  user: WorkerUser;
  full_name: string | null;
  phone: string | null;
  city: string | null;
  dob: string | null;
  bio: string | null;
  experience_years: string | null;
  expected_rate_min: number | null;
  expected_rate_max: number | null;
  verification_status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'flagged' | 'suspended';
  trust_score: number;
  tier: string;
  id_proof_type: string | null;
  admin_notes: string | null;
  verified_at: string | null;
  verified_by: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  skills: { skill: Skill; proficiency_level: string }[];
  documents: WorkerDocument[];
}

export interface VerificationUpdatePayload {
  verification_status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'flagged' | 'suspended';
  admin_notes?: string;
  rejection_reason?: string;
}

export const getPendingWorkers = async (): Promise<WorkerProfile[]> => {
  const { data } = await apiClient.get<WorkerProfile[]>('/workers/pending');
  return data;
};

export const getWorkerById = async (id: string): Promise<WorkerProfile> => {
  const { data } = await apiClient.get<WorkerProfile>(`/workers/${id}`);
  return data;
};

export const patchWorkerVerification = async (id: string, payload: VerificationUpdatePayload): Promise<WorkerProfile> => {
  const { data } = await apiClient.patch<WorkerProfile>(`/workers/${id}/verification`, payload);
  return data;
};
