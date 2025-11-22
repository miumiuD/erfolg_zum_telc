
import { Theme, UserProgress } from '../types';
import { INITIAL_THEMES } from '../constants';

const THEMES_KEY = 'linguaflash_themes';
const PROGRESS_KEY = 'linguaflash_progress';

// Exporting a diverse animal list so UI components can use it for shuffling
export const ANIMAL_AVATARS = [
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', 
  '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', 
  '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🦋', '🐌', 
  '🐢', '🐍', '🦎', '🐙', '🦑', '🦀', '🐡', '🐠', '🐬', '🐳', 
  '🦈', '🐊', '🦓', '🦍', '🐘', '🦛', '🦏', '🐪', '🦒', '🦘', 
  '🦙', '🐐', '🦌', '🦚', '🦜', '🦢', '🦩', '🦝', '🦥', '🦦',
  '🐿️', '🦔', '🦕', '🦖', '🦨', '🦡', '🐁', '🐀', '🐕', '🐩'
];

export const getThemes = (): Theme[] => {
  const stored = localStorage.getItem(THEMES_KEY);
  if (!stored) {
    localStorage.setItem(THEMES_KEY, JSON.stringify(INITIAL_THEMES));
    return INITIAL_THEMES;
  }
  return JSON.parse(stored);
};

export const saveThemes = (themes: Theme[]) => {
  localStorage.setItem(THEMES_KEY, JSON.stringify(themes));
};

export const getUserProgress = (): UserProgress => {
  const stored = localStorage.getItem(PROGRESS_KEY);
  let data: UserProgress;

  if (!stored) {
    // NOTE: With the new auth system, this default path is mostly for first-boot safety
    // or if accessed without login (though routing prevents that).
    // We do NOT auto-create a user here anymore if we want strictly login-based flows,
    // but for type safety we return a dummy object if null.
    // However, the Login page will overwrite this.
    
    data = { 
      username: 'Guest',
      avatar: ANIMAL_AVATARS[Math.floor(Math.random() * ANIMAL_AVATARS.length)],
      totalXp: 0, 
      streakDays: 0, 
      lastStudyDate: Date.now(),
      dailyGoal: 10,
      dailyProgress: 0,
      dailyMinutes: 0, 
      totalCardsLearned: 0,
      accuracy: 0
    };
    return data;
  }

  data = JSON.parse(stored);
  
  // Migration: Assign random animal avatar if missing
  if (!data.avatar) {
    data.avatar = ANIMAL_AVATARS[Math.floor(Math.random() * ANIMAL_AVATARS.length)];
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
  }

  return data;
};

export const saveUserProgress = (progress: UserProgress) => {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
};

// --- Business Logic Helpers ---

/**
 * Checks if the day has changed since the last study session.
 * Updates streaks and resets daily counters accordingly.
 */
export const checkAndResetDailyStats = () => {
  // Only run if we actually have a user logged in
  const stored = localStorage.getItem(PROGRESS_KEY);
  if (!stored) return;

  const progress = JSON.parse(stored) as UserProgress;
  const lastDate = new Date(progress.lastStudyDate);
  const today = new Date();
  
  const isSameDay = lastDate.getDate() === today.getDate() && 
                    lastDate.getMonth() === today.getMonth() && 
                    lastDate.getFullYear() === today.getFullYear();

  if (isSameDay) {
    return; // No reset needed
  }

  // Calculate if it was yesterday (to maintain streak)
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const isYesterday = lastDate.getDate() === yesterday.getDate() &&
                      lastDate.getMonth() === yesterday.getMonth() &&
                      lastDate.getFullYear() === yesterday.getFullYear();

  if (isYesterday) {
    progress.streakDays += 1;
  } else {
    // If it's been more than a day, reset streak to 1 (today counts as day 1)
    progress.streakDays = 1; 
  }

  // Reset daily specific stats
  progress.dailyMinutes = 0;
  progress.dailyProgress = 0;
  
  // Update date to now
  progress.lastStudyDate = Date.now();
  
  saveUserProgress(progress);
};

/**
 * Adds minutes to the daily tracker.
 */
export const addMinutes = (minutes: number) => {
  const stored = localStorage.getItem(PROGRESS_KEY);
  if (!stored) return;

  const progress = JSON.parse(stored) as UserProgress;
  progress.dailyMinutes += minutes;
  progress.lastStudyDate = Date.now(); // Update timestamp to keep streak alive
  saveUserProgress(progress);
};

/**
 * Increments the count of cards learned today.
 */
export const incrementLearnedCount = () => {
  const stored = localStorage.getItem(PROGRESS_KEY);
  if (!stored) return;

  const progress = JSON.parse(stored) as UserProgress;
  progress.dailyProgress += 1;
  progress.totalCardsLearned += 1;
  progress.lastStudyDate = Date.now();
  saveUserProgress(progress);
};
