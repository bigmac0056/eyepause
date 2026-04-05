import {
  ExerciseSession,
  StreakState,
  Badge,
  DailyUsageSummary,
  BreakEvent,
} from '../types';
import { saveItem, loadItem, STORAGE_KEYS } from '../storage';
import { DEFAULT_BADGES } from '../data/tips';
import { ScreenTimeService } from './ScreenTimeService';

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function shiftDateKey(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const shifted = new Date(year, month - 1, day);
  shifted.setDate(shifted.getDate() + days);
  return formatDateKey(shifted);
}

function localDateKeyFromIso(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return formatDateKey(date);
}

function countConsecutiveDaysBackward(startDateKey: string, activeDays: Set<string>): number {
  let count = 0;
  let cursor = startDateKey;
  while (activeDays.has(cursor)) {
    count += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return count;
}

function buildStreakFromSessions(sessions: ExerciseSession[]): StreakState {
  const activeDays = new Set<string>();
  sessions.forEach((session) => {
    if (!session.completed) {
      return;
    }

    const dateKey = localDateKeyFromIso(session.completedAt);
    if (dateKey) {
      activeDays.add(dateKey);
    }
  });

  const sortedDays = Array.from(activeDays).sort();
  if (sortedDays.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: '',
      totalDaysActive: 0,
    };
  }

  let longestStreak = 1;
  let runLength = 1;
  for (let i = 1; i < sortedDays.length; i += 1) {
    if (shiftDateKey(sortedDays[i - 1], 1) === sortedDays[i]) {
      runLength += 1;
    } else {
      runLength = 1;
    }
    longestStreak = Math.max(longestStreak, runLength);
  }

  const today = formatDateKey(new Date());
  const yesterday = shiftDateKey(today, -1);

  let currentStreak = 0;
  if (activeDays.has(today)) {
    currentStreak = countConsecutiveDaysBackward(today, activeDays);
  } else if (activeDays.has(yesterday)) {
    currentStreak = countConsecutiveDaysBackward(yesterday, activeDays);
  }

  return {
    currentStreak,
    longestStreak,
    lastActiveDate: sortedDays[sortedDays.length - 1],
    totalDaysActive: sortedDays.length,
  };
}

export const ProgressService = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  // ── Exercise Sessions ────────────────────────────────────────────────
  async saveSessions(sessions: ExerciseSession[]): Promise<void> {
    await saveItem(STORAGE_KEYS.EXERCISE_SESSIONS, sessions);
  },

  async loadSessions(): Promise<ExerciseSession[]> {
    return (await loadItem<ExerciseSession[]>(STORAGE_KEYS.EXERCISE_SESSIONS)) ?? [];
  },

  async recordSession(session: ExerciseSession): Promise<void> {
    const sessions = await ProgressService.loadSessions();
    sessions.push(session);
    await ProgressService.saveSessions(sessions);

    if (session.completed) {
      await ScreenTimeService.recordExercise();
      await ProgressService.updateStreak();
      await ProgressService.checkBadges();
    }

    notify();
  },

  // ── Streak ────────────────────────────────────────────────────────────
  async loadStreak(): Promise<StreakState> {
    const sessions = await ProgressService.loadSessions();
    const computed = buildStreakFromSessions(sessions);
    const stored = await loadItem<StreakState>(STORAGE_KEYS.STREAK);

    if (
      !stored
      || stored.currentStreak !== computed.currentStreak
      || stored.longestStreak !== computed.longestStreak
      || stored.lastActiveDate !== computed.lastActiveDate
      || stored.totalDaysActive !== computed.totalDaysActive
    ) {
      await saveItem(STORAGE_KEYS.STREAK, computed);
    }

    return computed;
  },

  async updateStreak(): Promise<StreakState> {
    return ProgressService.loadStreak();
  },

  // ── Badges ─────────────────────────────────────────────────────────────
  async loadBadges(): Promise<Badge[]> {
    return (await loadItem<Badge[]>(STORAGE_KEYS.BADGES)) ?? DEFAULT_BADGES;
  },

  async loadBreakEvents(): Promise<BreakEvent[]> {
    return (await loadItem<BreakEvent[]>(STORAGE_KEYS.BREAK_EVENTS)) ?? [];
  },

  async saveBreakEvents(events: BreakEvent[]): Promise<void> {
    await saveItem(STORAGE_KEYS.BREAK_EVENTS, events);
  },

  async recordBreakAction(
    action: BreakEvent['action'],
    options?: { snoozedMinutes?: number; triggeredAt?: Date }
  ): Promise<void> {
    const triggeredAt = options?.triggeredAt ?? new Date();
    const events = await ProgressService.loadBreakEvents();

    events.push({
      id: `break-${triggeredAt.getTime()}-${action}`,
      triggeredAt: triggeredAt.toISOString(),
      action,
      snoozedMinutes: options?.snoozedMinutes,
    });

    await ProgressService.saveBreakEvents(events);

    if (action === 'taken') {
      await ScreenTimeService.recordBreak();
      await ProgressService.checkBadges();
    }

    notify();
  },

  async checkBadges(): Promise<void> {
    const badges = await ProgressService.loadBadges();
    const streak = await ProgressService.loadStreak();
    const sessions = await ProgressService.loadSessions();
    const breakEvents = await ProgressService.loadBreakEvents();
    const completedSessions = sessions.filter((s) => s.completed);
    const now = new Date().toISOString();
    const hasMorningBreak = breakEvents.some((event) => {
      if (event.action !== 'taken') {
        return false;
      }

      return new Date(event.triggeredAt).getHours() < 9;
    });

    const updated = badges.map((b) => {
      if (b.unlocked) return b;
      if (b.id === 'first-week' && streak.totalDaysActive >= 7) {
        return { ...b, unlocked: true, unlockedAt: now };
      }
      if (b.id === 'focus-master' && completedSessions.length >= 20) {
        return { ...b, unlocked: true, unlockedAt: now };
      }
      if (b.id === 'early-bird' && hasMorningBreak) {
        return { ...b, unlocked: true, unlockedAt: now };
      }
      if (b.id === 'streak-5' && streak.currentStreak >= 5) {
        return { ...b, unlocked: true, unlockedAt: now };
      }
      return b;
    });
    await saveItem(STORAGE_KEYS.BADGES, updated);
  },

  // ── Summary helpers ─────────────────────────────────────────────────────
  async getTodaySummary(): Promise<DailyUsageSummary> {
    return ScreenTimeService.getTodaySummary();
  },

  async getWeeklySummaries(): Promise<DailyUsageSummary[]> {
    return ScreenTimeService.getWeeklySummaries(7);
  },

  async resetAll(): Promise<void> {
    await saveItem(STORAGE_KEYS.EXERCISE_SESSIONS, []);
    await saveItem(STORAGE_KEYS.STREAK, {
      currentStreak: 0, longestStreak: 0, lastActiveDate: '', totalDaysActive: 0,
    });
    await saveItem(STORAGE_KEYS.BADGES, DEFAULT_BADGES);
    await saveItem(STORAGE_KEYS.BREAK_EVENTS, []);
    await saveItem(STORAGE_KEYS.DAILY_SUMMARIES, []);
    notify();
  },
};
