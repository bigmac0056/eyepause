// ─── Core Data Types for EyePause ───────────────────────────────────────────

export interface UserSettings {
  onboardingComplete: boolean;
  notificationsEnabled: boolean;
  breakIntervalMinutes: number; // 15–90 min
  dailyScreenTimeLimitHours: number; // 1–12 hr
  bedtimeCalmModeEnabled: boolean;
  bedtimeHour: number; // 0–23
  reminderIntensity: 'gentle' | 'standard' | 'persistent';
  estimatedDailyScreenTimeHours: number;
  goalType: 'reduce_strain' | 'build_habits' | 'protect_vision';
}

export interface Exercise {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  durationSeconds: number;
  category: 'focus' | 'movement' | 'relaxation' | 'moisture';
  icon: string; // Ionicons name
  steps: ExerciseStep[];
  accentColor: string;
  bgColor: string;
}

export interface ExerciseStep {
  instruction: string;
  durationSeconds: number;
}

export interface ExerciseSession {
  id: string;
  exerciseId: string;
  startedAt: string; // ISO date
  completedAt: string; // ISO date
  durationSeconds: number;
  completed: boolean;
}

export interface BreakEvent {
  id: string;
  triggeredAt: string; // ISO date
  action: 'taken' | 'snoozed' | 'started_exercise' | 'dismissed';
  snoozedMinutes?: number;
}

export interface DailyUsageSummary {
  date: string; // YYYY-MM-DD
  screenTimeMinutes: number;
  breaksCompleted: number;
  breaksGoal: number;
  exercisesCompleted: number;
  sessionIds: string[];
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  totalDaysActive: number;
}

export interface TipCard {
  id: string;
  title: string;
  body: string;
  icon: string; // Ionicons name
  accentColor: string;
  bgColor: string;
  category: 'distance' | 'breaks' | 'lighting' | 'sleep' | 'outdoors' | 'hydration';
}

export interface Badge {
  id: string;
  title: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  description: string;
  requirement: string;
}

export interface AppProgress {
  dailySummaries: DailyUsageSummary[];
  sessions: ExerciseSession[];
  breakEvents: BreakEvent[];
  streak: StreakState;
  badges: Badge[];
}
