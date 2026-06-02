import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface PublicRouteProps {
  children: React.ReactNode;
}

export const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated, role } = useAuthStore();

  if (isAuthenticated && role) {
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (role === 'client') return <Navigate to="/c/dashboard" replace />;
    if (role === 'worker') return <Navigate to="/w/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default PublicRoute;
