import { apiClient } from './client';

export interface ClientJob {
  id: string;
  client_id: string;
  title: string;
  description: string;
  required_skills: string[];
  skills?: string[];
  budget: number;
  currency: string;
  deadline: string;
  timeline?: string;
  team_size?: string;
  deliverables?: string;
  payment_type?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'submitted' | 'under_review' | 'worker_listing_created' | 'assigned' | 'in_progress' | 'completed';
  created_at: string;
  updated_at: string;
}

export interface ClientJobCreatePayload {
  title: string;
  description: string;
  required_skills: string[];
  skills?: string[];
  budget: number;
  currency?: string;
  deadline: string;
  timeline?: string;
  team_size?: string;
  deliverables?: string;
  payment_type?: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface WorkerListingCreatePayload {
  worker_title: string;
  worker_description: string;
  worker_budget: number;
  margin_percentage: number;
}

export interface WorkerListingResponse {
  id: string;
  client_job_id: string;
  worker_title: string;
  worker_description: string;
  client_budget: number;
  worker_budget: number;
  margin_amount: number;
  margin_percentage: number;
  visibility: 'public' | 'private';
  status: 'draft' | 'active' | 'assigned' | 'completed' | 'cancelled';
  created_by: string;
  created_at: string;
}

// Client Portal Endpoints
export const submitClientJob = async (payload: ClientJobCreatePayload): Promise<ClientJob> => {
  const { data } = await apiClient.post<ClientJob>('/client/jobs', payload);
  return data;
};

export const listClientJobs = async (): Promise<ClientJob[]> => {
  const { data } = await apiClient.get<ClientJob[]>('/client/jobs');
  return data;
};

export const getClientJobDetail = async (id: string): Promise<ClientJob> => {
  const { data } = await apiClient.get<ClientJob>(`/client/jobs/${id}`);
  return data;
};

// Admin Portal Endpoints
export const getAdminClientJobs = async (): Promise<ClientJob[]> => {
  const { data } = await apiClient.get<ClientJob[]>('/admin/client-jobs');
  return data;
};

export const getAdminClientJobById = async (id: string): Promise<ClientJob> => {
  const { data } = await apiClient.get<ClientJob>(`/admin/client-jobs/${id}`);
  return data;
};

export const createWorkerListing = async (
  id: string,
  payload: WorkerListingCreatePayload
): Promise<WorkerListingResponse> => {
  const { data } = await apiClient.post<WorkerListingResponse>(
    `/admin/client-jobs/${id}/create-listing`,
    payload
  );
  return data;
};
