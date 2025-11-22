
import React from 'react';
import { HashRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import ThemeDetail from './pages/ThemeDetail';
import StudyMode from './pages/StudyMode';
import PodcastMode from './pages/PodcastMode';
import Profile from './pages/Profile';
import Login from './pages/Login';
import SessionManager from './components/SessionManager';
import { isAuthenticated } from './services/authService';

// Protected Route Component
const ProtectedRoute = ({ children }: React.PropsWithChildren) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <SessionManager />
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes wrapped in Layout */}
        <Route element={
          <ProtectedRoute>
            <Layout><Outlet /></Layout>
          </ProtectedRoute>
        }>
          <Route path="/" element={<Home />} />
          <Route path="/theme/:id" element={<ThemeDetail />} />
        </Route>

        {/* Protected Full Screen Pages */}
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        
        <Route path="/study/:themeId" element={
          <ProtectedRoute>
            <div className="h-screen bg-slate-50 max-w-md mx-auto overflow-hidden">
              <StudyMode />
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="/audio/:themeId" element={
          <ProtectedRoute>
            <div className="h-screen bg-slate-900 max-w-md mx-auto overflow-hidden">
              <PodcastMode />
            </div>
          </ProtectedRoute>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;
