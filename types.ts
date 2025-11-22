
export enum CardStatus {
  New = 'new',
  Learning = 'learning',
  Mastered = 'mastered'
}

export interface Flashcard {
  id: string;
  front: string; // German word
  frontDesc?: string; // Example sentence or gender hint
  back: string; // Meaning
  backDesc?: string; // Grammar explanation
  status: CardStatus;
  isStarred: boolean;
  lastReviewDate?: number;
  phonetic?: string;
}

export interface Theme {
  id: string;
  title: string;
  description: string;
  color: string; // Tailwind color class prefix (e.g., 'indigo', 'rose')
  icon: string; // Icon name
  cards: Flashcard[];
}

export interface UserProgress {
  username: string; 
  avatar: string; // Added avatar field
  totalXp: number;
  streakDays: number;
  lastStudyDate: number;
  // Gamification Data
  dailyGoal: number; // Target cards per day (e.g. 20)
  dailyProgress: number; // Cards done today
  dailyMinutes: number; // Minutes studied today
  totalCardsLearned: number;
  accuracy: number; // 0-100 percentage
}

// Database User Structure (from user.json)
export interface DBUser {
  user_id: string;
  user_password: string;
  learning_streak_days: number;
  total_learning_minutes: number;
  total_words_mastered: number;
  avatar?: string; // Added to store user's avatar preference
}

// Gemini Response Types
export interface GeneratedCard {
  germanWord: string;
  englishMeaning: string;
  exampleSentence: string;
  grammarNote: string;
}