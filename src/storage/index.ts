import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Key registry ───────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  USER_SETTINGS: '@eyepause/user_settings',
  APP_PROGRESS: '@eyepause/app_progress',
  EXERCISE_SESSIONS: '@eyepause/exercise_sessions',
  BREAK_EVENTS: '@eyepause/break_events',
  DAILY_SUMMARIES: '@eyepause/daily_summaries',
  STREAK: '@eyepause/streak',
  BADGES: '@eyepause/badges',
  SESSION_START: '@eyepause/session_start',
};

// ─── Generic helpers ─────────────────────────────────────────────────────────
export async function saveItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('[Storage] saveItem error:', e);
  }
}

export async function loadItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch (e) {
    console.warn('[Storage] loadItem error:', e);
    return null;
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    console.warn('[Storage] removeItem error:', e);
  }
}

export async function clearAll(): Promise<void> {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
  } catch (e) {
    console.warn('[Storage] clearAll error:', e);
  }
}
