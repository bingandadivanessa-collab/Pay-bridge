/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './components/AuthContext';
import Navigation from './components/Navigation';
import Onboarding from './components/Onboarding';
import PWAInstallPrompt from './components/PWAInstallPrompt';

const Home = lazy(() => import('./pages/Home'));
const Search = lazy(() => import('./pages/Search'));
const Sell = lazy(() => import('./pages/Sell'));
const Profile = lazy(() => import('./pages/Profile'));
const ServiceDetails = lazy(() => import('./pages/ServiceDetails'));
const Admin = lazy(() => import('./pages/Admin'));
const Login = lazy(() => import('./pages/Login'));

function AppRoutes() {
  const { user, profile, loading } = useAuth();
  const [showOnboarding, setShowOnboarding] = React.useState(() => {
    return !localStorage.getItem('paybridge_onboarding_seen');
  });

  const handleComplete = () => {
    localStorage.setItem('paybridge_onboarding_seen', 'true');
    setShowOnboarding(false);
  };

  if (loading && !profile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="w-10 h-10 border-4 border-gray-100 border-t-orange-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen shadow-2xl shadow-black/5 relative overflow-hidden">
      <PWAInstallPrompt />
      <AnimatePresence>
        {showOnboarding && <Onboarding onComplete={handleComplete} />}
      </AnimatePresence>
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center p-12 space-y-4">
          <div className="w-8 h-8 border-2 border-orange-500/10 border-t-orange-500 rounded-full animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Loading PayBridge</p>
        </div>
      }>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/sell" element={<Sell />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/service/:id" element={<ServiceDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={profile?.isAdmin ? <Admin /> : <Navigate to="/" />} />
        </Routes>
      </Suspense>
      
      {/* Show navigation on all pages except Login */}
      <NavigationWrapper />
    </div>
  );
}

function NavigationWrapper() {
  const { pathname } = window.location;
  if (pathname === '/login') return null;
  return <Navigation />;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
