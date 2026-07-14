import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';

// Layout
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import StudentManage from './pages/StudentManage';
import Profile from './pages/Profile';
import LeaveManage from './pages/LeaveManage';
import Tasks from './pages/Tasks';
import Announcements from './pages/Announcements';
import Leadership from './pages/Leadership';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';

// Route Guards
const PrivateRoute = ({ children, allowedRoles }) => {
  const { token, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const MainRoutes = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />
      <Route path="/forgot-password" element={
        <PublicRoute>
          <ForgotPassword />
        </PublicRoute>
      } />

      {/* Protected Layout Routes */}
      <Route path="/dashboard" element={
        <PrivateRoute>
          <Layout><Dashboard /></Layout>
        </PrivateRoute>
      } />
      
      <Route path="/profile" element={
        <PrivateRoute allowedRoles={['student']}>
          <Layout><Profile /></Layout>
        </PrivateRoute>
      } />

      <Route path="/students" element={
        <PrivateRoute allowedRoles={['admin', 'leader']}>
          <Layout><StudentManage /></Layout>
        </PrivateRoute>
      } />

      <Route path="/leaves" element={
        <PrivateRoute>
          <Layout><LeaveManage /></Layout>
        </PrivateRoute>
      } />

      <Route path="/tasks" element={
        <PrivateRoute>
          <Layout><Tasks /></Layout>
        </PrivateRoute>
      } />

      <Route path="/announcements" element={
        <PrivateRoute>
          <Layout><Announcements /></Layout>
        </PrivateRoute>
      } />

      <Route path="/expenses" element={
        <PrivateRoute allowedRoles={['admin']}>
          <Layout><Expenses /></Layout>
        </PrivateRoute>
      } />

      <Route path="/leadership" element={
        <PrivateRoute>
          <Layout><Leadership /></Layout>
        </PrivateRoute>
      } />

      <Route path="/reports" element={
        <PrivateRoute allowedRoles={['admin', 'leader']}>
          <Layout><Reports /></Layout>
        </PrivateRoute>
      } />

      {/* Fallback to Dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <MainRoutes />
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
};

export default App;
