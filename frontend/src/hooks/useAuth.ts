import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authApi, User } from '../api/auth';

export const useAuth = () => {
  const navigate = useNavigate();
  const {
    user,
    role,
    accessToken,
    isAuthenticated,
    setUser,
    setAccessToken,
    clearAuth,
    logout: storeLogout,
    hydrate,
  } = useAuthStore();

  const login = useCallback(
    async (credentials: Record<string, unknown>): Promise<User> => {
      try {
        const response = await authApi.login(credentials);
        setUser(response.user);
        setAccessToken(response.access_token);
        return response.user;
      } catch (error) {
        clearAuth();
        throw error;
      }
    },
    [setUser, setAccessToken, clearAuth]
  );

  const register = useCallback(
    async (userData: Record<string, unknown>): Promise<User> => {
      try {
        const userResult = await authApi.register(userData);
        return userResult;
      } catch (error) {
        clearAuth();
        throw error;
      }
    },
    [clearAuth]
  );

  const logout = useCallback(async () => {
    await storeLogout();
    navigate('/login');
  }, [storeLogout, navigate]);

  const requireRole = useCallback(
    (allowedRoles: ('worker' | 'client' | 'admin' | 'affiliate')[]) => {
      if (!isAuthenticated) {
        navigate('/login', { replace: true });
        return false;
      }
      if (!role || !allowedRoles.includes(role)) {
        if (role === 'admin') navigate('/admin/dashboard', { replace: true });
        else if (role === 'client') navigate('/c/dashboard', { replace: true });
        else if (role === 'worker') navigate('/w/dashboard', { replace: true });
        else navigate('/', { replace: true });
        return false;
      }
      return true;
    },
    [isAuthenticated, role, navigate]
  );

  const forgotPassword = useCallback(async (email: string) => {
    await authApi.forgotPassword(email);
  }, []);

  const resetPassword = useCallback(async (token: string, password: string) => {
    await authApi.resetPassword(token, password);
  }, []);

  const verifyEmail = useCallback(async (token: string) => {
    await authApi.verifyEmail(token);
  }, []);

  const isWorker = role === 'worker';
  const isClient = role === 'client';
  const isAdmin = role === 'admin';
  const isAffiliate = role === 'affiliate';

  return {
    user,
    role,
    accessToken,
    isAuthenticated,
    login,
    register,
    logout,
    requireRole,
    hydrate,
    isWorker,
    isClient,
    isAdmin,
    isAffiliate,
    forgotPassword,
    resetPassword,
    verifyEmail,
  };
};

export default useAuth;
