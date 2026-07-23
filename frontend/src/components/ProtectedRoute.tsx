import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading session...
      </div>
    );
  }

  if (!user) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ color: '#ef4444' }}>Access Denied</h2>
        <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>
          You must be logged in to view this page.
        </p>
      </div>
    );
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 style={{ color: '#f59e0b' }}>403 Forbidden</h2>
        <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)' }}>
          Your role ({user.role}) does not have permission to access this resource.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
