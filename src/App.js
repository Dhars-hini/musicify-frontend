import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Unauthorized from './pages/Unauthorized';
import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ManageSongs from './pages/ManageSongs';
import Upload from './pages/Upload';
import MyPlaylist from './pages/MyPlaylist';
import UserDashboard from './components/UserDashboard';
import ProtectedRoute from './ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* User-protected routes */}
        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute allowedRole="user">
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload"
          element={
            <ProtectedRoute allowedRole="user">
              <Upload />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/playlists"
          element={
            <ProtectedRoute allowedRole="user">
              <MyPlaylist />
            </ProtectedRoute>
          }
        />

        {/* Admin-protected routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/manage-users"
          element={
            <ProtectedRoute allowedRole="admin">
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/manage-songs"
          element={
            <ProtectedRoute allowedRole="admin">
              <ManageSongs />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
