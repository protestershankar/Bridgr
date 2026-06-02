import { apiClient } from './client';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'worker' | 'client' | 'admin' | 'affiliate';
  is_email_verified: boolean;
  is_active: boolean;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}

export const authApi = {
  login: async (credentials: Record<string, unknown>): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
    return data;
  },

  register: async (userData: Record<string, unknown>): Promise<User> => {
    const { data } = await apiClient.post<User>('/auth/register', userData);
    return data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  getMe: async (): Promise<User> => {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },

  refresh: async (): Promise<{ access_token: string; user: User }> => {
    const { data } = await apiClient.post<{ access_token: string; user: User }>('/auth/refresh');
    return data;
  },
  
  forgotPassword: async (email: string): Promise<void> => {
    await apiClient.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await apiClient.post('/auth/reset-password', { token, new_password: newPassword });
  },

  verifyEmail: async (token: string): Promise<void> => {
    await apiClient.post(`/auth/verify-email/${token}`);
  },
};
