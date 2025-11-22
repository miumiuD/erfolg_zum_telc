import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { checkAndResetDailyStats, addMinutes } from '../services/storageService';
import { isAuthenticated } from '../services/authService';

const SessionManager: React.FC = () => {
  const location = useLocation();
  const pathRef = useRef(location.pathname);

  // Keep the ref updated with the current path
  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location]);

  useEffect(() => {
    // Function to handle visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isAuthenticated()) {
        checkAndResetDailyStats();
      }
    };

    // 1. Initial check on mount
    if (isAuthenticated()) {
      checkAndResetDailyStats();
    }

    // 2. Listen for visibility changes (tab switching, app open)
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 3. Time tracking interval (every 60s)
    // MODIFIED: Only count minutes if on Study or Audio (Podcast) pages
    const interval = setInterval(() => {
      const currentPath = pathRef.current;
      const isLearningMode = currentPath.includes('/study/') || currentPath.includes('/audio/');

      // Only track if user is logged in, page is visible, AND they are in a learning mode
      if (isAuthenticated() && document.visibilityState === 'visible' && isLearningMode) {
        addMinutes(1);
      }
    }, 60000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(interval);
    };
  }, []);

  return null;
};

export default SessionManager;