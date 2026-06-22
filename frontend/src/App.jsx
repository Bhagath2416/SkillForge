import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';

import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Lazy-loaded pages
const Landing = React.lazy(() => import('./pages/Landing'));
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Skills = React.lazy(() => import('./pages/Skills'));
const Progress = React.lazy(() => import('./pages/Progress'));
const Goals = React.lazy(() => import('./pages/Goals'));
const Analytics = React.lazy(() => import('./pages/Analytics'));
const Mentor = React.lazy(() => import('./pages/Mentor'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

// Loader fallback
const SuspenseFallback = () => (
  <div className="min-h-[70vh] bg-darkBg flex items-center justify-center text-white">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent"></div>
  </div>
);

// Motion Page Wrapper for fade+slide transitions
const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -12 }}
    transition={{ duration: 0.25, ease: 'easeInOut' }}
  >
    {children}
  </motion.div>
);

// Router animation helper wrapper
const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route path="/" element={<PageWrapper><Landing /></PageWrapper>} />
        <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
        <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<PageWrapper><Dashboard /></PageWrapper>} />
          <Route path="/skills" element={<PageWrapper><Skills /></PageWrapper>} />
          <Route path="/progress" element={<PageWrapper><Progress /></PageWrapper>} />
          <Route path="/goals" element={<PageWrapper><Goals /></PageWrapper>} />
          <Route path="/analytics" element={<PageWrapper><Analytics /></PageWrapper>} />
          <Route path="/mentor" element={<PageWrapper><Mentor /></PageWrapper>} />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Toast Notifications */}
        <Toaster 
          position="top-right" 
          toastOptions={{ 
            style: { 
              background: 'var(--surface-color)', 
              color: 'var(--text-color)', 
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              fontSize: '14px'
            } 
          }} 
        />
        <div className="min-h-screen bg-darkBg text-white flex flex-col justify-between transition-colors duration-300">
          <Navbar />
          <div className="flex-grow">
            <Suspense fallback={<SuspenseFallback />}>
              <AnimatedRoutes />
            </Suspense>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
