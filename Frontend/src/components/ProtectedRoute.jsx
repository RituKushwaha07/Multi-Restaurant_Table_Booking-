import React, { useContext } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles, redirectPath }) => {
  const { user, token, loading } = useContext(AuthContext);
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100" style={{ backgroundColor: 'var(--bg-canvas)' }}>
        <div className="spinner-border" style={{ color: 'var(--primary-terracotta)' }} role="status">
          <span className="visually-hidden">Authenticating...</span>
        </div>
      </div>
    );
  }

  const isAuthenticated = !!token || !!localStorage.getItem('token');

  // Determine fallback login route depending on the requested role
  const isSuperAdminRequired = allowedRoles && allowedRoles.length === 1 && allowedRoles.includes('SUPER_ADMIN');
  const isOwnerRequired = allowedRoles && allowedRoles.includes('RESTAURANT_OWNER') && !allowedRoles.includes('CUSTOMER');

  let defaultLoginRedirect = '/login';
  if (isSuperAdminRequired) {
    defaultLoginRedirect = '/admin/login';
  } else if (isOwnerRequired) {
    defaultLoginRedirect = '/owner/login';
  }

  // 1. Not logged in -> redirect to appropriate portal login
  if (!isAuthenticated) {
    return <Navigate to={redirectPath || defaultLoginRedirect} state={{ from: location }} replace />;
  }

  // 2. Logged in -> Verify role permissions
  if (allowedRoles && allowedRoles.length > 0) {
    const currentRole = user?.role || 'CUSTOMER';
    
    if (!allowedRoles.includes(currentRole)) {
      // If unauthorized role:
      if (isSuperAdminRequired) {
        // Someone trying to access /admin without SUPER_ADMIN role -> redirect to /admin/login
        return <Navigate to="/admin/login" replace />;
      }
      if (currentRole === 'SUPER_ADMIN') {
        return <Navigate to="/admin" replace />;
      }
      if (currentRole === 'RESTAURANT_OWNER') {
        return <Navigate to="/owner" replace />;
      }
      return <Navigate to="/" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
