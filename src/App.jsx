import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { RecoveryProvider, useRecovery } from './context/RecoveryContext';
import Layout from './components/Layout';

// Pages
import LandingPage from './pages/LandingPage';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import CheckIn from './pages/CheckIn';
import EmergencyMode from './pages/EmergencyMode';
import Timeline from './pages/Timeline';
import Journal from './pages/Journal';

// Route guards to handle onboarding redirection logic
function AuthRoute({ children }) {
  const { profile } = useRecovery();
  return profile ? children : <Navigate to="/" replace />;
}

function WelcomeRoute({ children }) {
  const { profile } = useRecovery();
  return profile ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route 
          path="/" 
          element={
            <WelcomeRoute>
              <LandingPage />
            </WelcomeRoute>
          } 
        />
        <Route 
          path="/onboarding" 
          element={
            <WelcomeRoute>
              <Onboarding />
            </WelcomeRoute>
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <AuthRoute>
              <Dashboard />
            </AuthRoute>
          } 
        />
        <Route 
          path="/check-in" 
          element={
            <AuthRoute>
              <CheckIn />
            </AuthRoute>
          } 
        />
        <Route 
          path="/emergency" 
          element={
            <AuthRoute>
              <EmergencyMode />
            </AuthRoute>
          } 
        />
        <Route 
          path="/timeline" 
          element={
            <AuthRoute>
              <Timeline />
            </AuthRoute>
          } 
        />
        <Route 
          path="/journal" 
          element={
            <AuthRoute>
              <Journal />
            </AuthRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <RecoveryProvider>
      <Router>
        <AppRoutes />
      </Router>
    </RecoveryProvider>
  );
}
