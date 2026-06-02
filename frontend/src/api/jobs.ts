import { apiClient } from './client';

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  clientId: string;
  workerId?: string;
  createdAt: string;
  updatedAt: string;
}

export const jobsApi = {
  getAll: async (params?: Record<string, unknown>): Promise<Job[]> => {
    const { data } = await apiClient.get<Job[]>('/jobs', { params });
    return data;
  },

  getById: async (id: string): Promise<Job> => {
    const { data } = await apiClient.get<Job>(`/jobs/${id}`);
    return data;
  },

  create: async (jobData: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'clientId'>): Promise<Job> => {
    const { data } = await apiClient.post<Job>('/jobs', jobData);
    return data;
  },

  update: async (id: string, jobData: Partial<Job>): Promise<Job> => {
    const { data } = await apiClient.put<Job>(`/jobs/${id}`, jobData);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/jobs/${id}`);
  },

  apply: async (id: string): Promise<void> => {
    await apiClient.post(`/jobs/${id}/apply`);
  },

  assign: async (id: string, workerId: string): Promise<Job> => {
    const { data } = await apiClient.post<Job>(`/jobs/${id}/assign`, { workerId });
    return data;
  },
};
