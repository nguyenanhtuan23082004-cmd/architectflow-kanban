/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute';

const AppContent = () => {
  const { loading, error } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-sleek border border-error/20 text-center space-y-4">
          <div className="w-12 h-12 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto">
            <Settings size={24} />
          </div>
          <h2 className="text-xl font-bold text-on-surface">Configuration Required</h2>
          <p className="text-on-surface-variant text-sm leading-relaxed">
            {error}
          </p>
          <div className="pt-4">
            <p className="text-[10px] text-outline uppercase font-bold tracking-widest">How to fix:</p>
            <p className="text-xs text-on-surface-variant mt-1">
              Open the <strong>Secrets</strong> panel in AI Studio and add your Supabase credentials.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
