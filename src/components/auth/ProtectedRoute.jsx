import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute ensures that only authenticated users can access the wrapped component.
 * If the auth state is still loading, it renders nothing (or a loader).
 * If the user is not authenticated, it redirects to the login page.
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    // You could replace this with a proper spinner component for better UX.
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
