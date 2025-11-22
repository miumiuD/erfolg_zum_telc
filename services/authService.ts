
import { DBUser, UserProgress } from '../types';
import { saveUserProgress, ANIMAL_AVATARS } from './storageService';

// Simulating the database/user.json file as initial seed data
const INITIAL_USER_DB: DBUser[] = [
  {
    "user_id": "Duan",
    "user_password": "13530369879",
    "learning_streak_days": 12,
    "total_learning_minutes": 540,
    "total_words_mastered": 180,
    "avatar": "🦉"
  },
  {
    "user_id": "Zhang",
    "user_password": "123",
    "learning_streak_days": 3,
    "total_learning_minutes": 150,
    "total_words_mastered": 45,
    "avatar": "🦊"
  },
  {
    "user_id": "Liu",
    "user_password": "456",
    "learning_streak_days": 27,
    "total_learning_minutes": 1210,
    "total_words_mastered": 360,
    "avatar": "🐼"
  }
];

const DB_STORAGE_KEY = 'linguaflash_users_db';

// Helper to get the current state of the "Database"
const getUserDB = (): DBUser[] => {
  const stored = localStorage.getItem(DB_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return INITIAL_USER_DB;
};

// Helper to save the "Database" state
const saveUserDB = (db: DBUser[]) => {
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
};

// NEW: Export function to get a specific user from the DB
export const getUserFromDB = (username: string): DBUser | undefined => {
  const db = getUserDB();
  return db.find(u => u.user_id === username);
};

interface LoginResult {
  success: boolean;
  message?: string;
  user?: UserProgress;
}

export const loginUser = (username: string, password: string): LoginResult => {
  const userDB = getUserDB();

  // 1. Find User
  const dbUser = userDB.find(u => u.user_id === username);

  if (!dbUser) {
    return { success: false, message: '用户名不存在' };
  }

  // 2. Check Password
  if (dbUser.user_password !== password) {
    return { success: false, message: '密码错误' };
  }

  // 3. Map DB Data to App State
  // Use stored avatar if available, otherwise fallback to random
  const avatar = dbUser.avatar || ANIMAL_AVATARS[Math.floor(Math.random() * ANIMAL_AVATARS.length)];

  const userProgress: UserProgress = {
    username: dbUser.user_id,
    avatar: avatar,
    streakDays: dbUser.learning_streak_days,
    dailyMinutes: 0, // Reset daily minutes for the session logic
    totalCardsLearned: dbUser.total_words_mastered,
    
    // Defaults for fields not in DB
    totalXp: dbUser.total_words_mastered * 10, // Rough calculation
    lastStudyDate: Date.now(),
    dailyGoal: 20,
    dailyProgress: 0,
    accuracy: 100
  };

  // 4. Save to Storage (Session Start)
  saveUserProgress(userProgress);

  return { success: true, user: userProgress };
};

/**
 * Updates the user's avatar in the "Database" (LocalStorage)
 * This simulates writing back to user.json
 */
export const updateUserAvatar = (username: string, newAvatar: string) => {
  const userDB = getUserDB();
  const userIndex = userDB.findIndex(u => u.user_id === username);
  
  if (userIndex !== -1) {
    userDB[userIndex].avatar = newAvatar;
    saveUserDB(userDB);
    console.log(`Updated avatar for ${username} to ${newAvatar} in DB`);
  }
};

export const logoutUser = () => {
  localStorage.removeItem('linguaflash_progress');
};

export const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('linguaflash_progress');
};
