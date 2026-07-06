import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ allowedRole, children }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = user.role?.trim().toLowerCase();
  const allowed = allowedRole?.trim().toLowerCase();

  if (userRole !== allowed) {
    // Redirect to their correct dashboard instead of just /unauthorized
    if (userRole === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (userRole === 'user') return <Navigate to="/user/dashboard" replace />;
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
