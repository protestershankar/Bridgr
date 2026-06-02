import { create } from 'zustand';
import { User } from '../api/auth';

interface AuthState {
  user: User | null;
  role: 'worker' | 'client' | 'admin' | 'affiliate' | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  clearAuth: () => void;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  role: null,
  accessToken: null,
  isAuthenticated: false,

  setUser: (user) => {
    set({
      user,
      role: user ? user.role : null,
      isAuthenticated: !!user,
    });
  },

  setAccessToken: (token) => {
    set({ accessToken: token });
  },

  clearAuth: () => {
    set({
      user: null,
      role: null,
      accessToken: null,
      isAuthenticated: false,
    });
  },

  logout: async () => {
    try {
      const { apiClient } = await import('../api/client');
      await apiClient.post('/auth/logout');
    } catch (e) {
      console.warn('Logout request failed or user was already unauthenticated on server:', e);
    } finally {
      set({
        user: null,
        role: null,
        accessToken: null,
        isAuthenticated: false,
      });
    }
  },

  hydrate: async () => {
    try {
      const { apiClient } = await import('../api/client');
      // Request a token refresh on app load to check if valid HttpOnly cookie session exists
      const response = await apiClient.post('/auth/refresh');
      const { access_token, user } = response.data;
      
      set({
        user,
        role: user.role,
        accessToken: access_token,
        isAuthenticated: true,
      });
    } catch (e) {
      // No active session cookie or expired
      set({
        user: null,
        role: null,
        accessToken: null,
        isAuthenticated: false,
      });
    }
  },
}));
