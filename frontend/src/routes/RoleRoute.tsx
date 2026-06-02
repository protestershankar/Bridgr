import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

interface RoleRouteProps {
  children: React.ReactNode;
  allowedRoles: ('admin' | 'worker' | 'client' | 'affiliate')[];
}

export const RoleRoute: React.FC<RoleRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, role } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!role || !allowedRoles.includes(role)) {
    // If user's role is not authorized for this route, redirect to their default portal dashboard
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (role === 'client') return <Navigate to="/c/dashboard" replace />;
    if (role === 'worker') return <Navigate to="/w/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default RoleRoute;
