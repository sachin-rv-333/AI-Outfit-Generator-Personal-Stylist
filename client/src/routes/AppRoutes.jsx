import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';

// Layouts
import DashboardLayout from '../layouts/DashboardLayout';

// Pages
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import GenerateOutfit from '../pages/GenerateOutfit';
import OutfitHistory from '../pages/OutfitHistory';
import AIChat from '../pages/AIChat';
import Profile from '../pages/Profile';
import PhotoStylist from '../pages/PhotoStylist';
import VirtualWardrobe from '../pages/VirtualWardrobe';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } 
      />
      <Route 
        path="/register" 
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } 
      />

      {/* Protected routes under Dashboard Layout */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="generate" element={<GenerateOutfit />} />
        <Route path="photo-stylist" element={<PhotoStylist />} />
        <Route path="history" element={<OutfitHistory />} />
        <Route path="chat" element={<AIChat />} />
        <Route path="wardrobe" element={<VirtualWardrobe />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Fallback redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
