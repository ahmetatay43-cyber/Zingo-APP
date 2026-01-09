import React from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { repository } from './lib/storage';
import Dashboard from './pages/Dashboard';
import Estimates from './pages/Estimates';
import Invoices from './pages/Invoices';
import Clients from './pages/Clients';
import StaffPage from './pages/Staff';
import ProjectsPage from './pages/Projects';
import PaymentsPage from './pages/Payments';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';

// PrivateRoute component to handle protected access
// Changed children type from React.ReactElement to React.ReactNode to avoid strict single-element requirement
// and added explicit return type and Fragment wrapper for robustness.
// Made children optional to fix "Property 'children' is missing in type '{}' but required" errors.
const PrivateRoute = ({ children }: { children?: React.ReactNode }): React.ReactElement | null => {
  const location = useLocation();
  const isAuthenticated = repository.isAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        <Route path="/" element={
          <PrivateRoute>
            <Navigate to="/dashboard" replace />
          </PrivateRoute>
        } />
        
        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
        
        <Route path="/estimates" element={
          <PrivateRoute>
            <Estimates />
          </PrivateRoute>
        } />
        
        <Route path="/invoices" element={
          <PrivateRoute>
            <Invoices />
          </PrivateRoute>
        } />
        
        <Route path="/clients" element={
          <PrivateRoute>
            <Clients />
          </PrivateRoute>
        } />
        
        <Route path="/staff" element={
          <PrivateRoute>
            <StaffPage />
          </PrivateRoute>
        } />
        
        <Route path="/projects" element={
          <PrivateRoute>
            <ProjectsPage />
          </PrivateRoute>
        } />
        
        <Route path="/payments" element={
          <PrivateRoute>
            <PaymentsPage />
          </PrivateRoute>
        } />
        
        <Route path="/reports" element={
          <PrivateRoute>
            <Reports />
          </PrivateRoute>
        } />
        
        <Route path="/settings" element={
          <PrivateRoute>
            <Settings />
          </PrivateRoute>
        } />
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;