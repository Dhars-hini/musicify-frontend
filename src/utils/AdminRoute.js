// src/utils/AdminRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const role = token ? JSON.parse(atob(token.split('.')[1])).role : null;

  if (role !== 'admin') {
    return <Navigate to="/login" />;
  }
  return children;
};

export default AdminRoute;
