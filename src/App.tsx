/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import LecturerDashboard from './pages/LecturerDashboard';
import AttendanceMarking from './pages/AttendanceMarking';
import FaceRegistration from './pages/FaceRegistration';

function PrivateRoute({ children, role }: { children: React.ReactNode, role?: 'student' | 'lecturer' }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (role && user?.role !== role) return <Navigate to="/" />;
  return <>{children}</>;
}

function AppContent() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/student/dashboard" element={
            <PrivateRoute role="student">
              <StudentDashboard />
            </PrivateRoute>
          } />
          <Route path="/student/face-registration" element={
            <PrivateRoute role="student">
              <FaceRegistration />
            </PrivateRoute>
          } />
          <Route path="/student/mark-attendance" element={
            <PrivateRoute role="student">
              <AttendanceMarking />
            </PrivateRoute>
          } />

          <Route path="/lecturer/dashboard" element={
            <PrivateRoute role="lecturer">
              <LecturerDashboard />
            </PrivateRoute>
          } />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

