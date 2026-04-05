/**
 * ScreenTimeService – interface + ExpoGo-compatible implementation
 *
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  FUTURE ANDROID NATIVE INTEGRATION POINT                            ║
 * ║                                                                      ║
 * ║  To replace this with real Android UsageStatsManager data:          ║
 * ║  1. Create a native module in /android/app/src/.../ScreenTimeModule  ║
 * ║  2. Implement IScreenTimeService using NativeModules.ScreenTime      ║
 * ║  3. Swap the export at the bottom of this file:                     ║
 * ║       export const ScreenTimeService = new NativeScreenTimeService() ║
 * ║  The rest of the app (screens, components) does NOT need to change.  ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 */

import { DailyUsageSummary } from '../types';
import { saveItem, loadItem, STORAGE_KEYS } from '../storage';

export interface IScreenTimeService {
  /** Get or generate today's usage summary */
  getTodaySummary(): Promise<DailyUsageSummary>;
  /** Get summaries for the last N days */
  getWeeklySummaries(days?: number): Promise<DailyUsageSummary[]>;
  /** Record that a break was completed today */
  recordBreak(): Promise<void>;
  /** Record that an exercise was completed today */
  recordExercise(): Promise<void>;
  /** Mark in-app session start */
  startSession(): Promise<void>;
  /** End in-app session and add minutes to today's total */
  endSession(): Promise<void>;
  /** Set the user's manual daily screen time limit  */
  setDailyLimit(hours: number): Promise<void>;
  /** Get total screen time minutes for today */
  getTodayMinutes(): Promise<number>;
}

// ─── Today date helper ───────────────────────────────────────────────────────
function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function todayKey(): string {
  return formatDateKey(new Date());
}

function daysAgoKey(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return formatDateKey(d);
}

// ─── ExpoGo-compatible implementation ────────────────────────────────────────
// Uses AsyncStorage + in-app session timing only (no seeded/mock data).
// TODO(native): Replace this class with NativeScreenTimeService when
//               the Android UsageStatsManager module is ready.

class ExpoGoScreenTimeService implements IScreenTimeService {
  private sessionStart: number | null = null;

  private emptySummary(dateKey: string): DailyUsageSummary {
    return {
      date: dateKey,
      screenTimeMinutes: 0,
      breaksCompleted: 0,
      breaksGoal: 10,
      exercisesCompleted: 0,
      sessionIds: [],
    };
  }

  async getTodaySummary(): Promise<DailyUsageSummary> {
    const summaries = await loadItem<DailyUsageSummary[]>(STORAGE_KEYS.DAILY_SUMMARIES) ?? [];
    const today = todayKey();
    let summary = summaries.find((s) => s.date === today);
    if (!summary) {
      summary = this.emptySummary(today);
      summaries.push(summary);
      await saveItem(STORAGE_KEYS.DAILY_SUMMARIES, summaries);
    }
    return summary;
  }

  async getWeeklySummaries(days = 7): Promise<DailyUsageSummary[]> {
    const summaries = await loadItem<DailyUsageSummary[]>(STORAGE_KEYS.DAILY_SUMMARIES) ?? [];
    const result: DailyUsageSummary[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const key = daysAgoKey(i);
      let s = summaries.find((s) => s.date === key);
      if (!s) {
        s = this.emptySummary(key);
      }
      result.push(s);
    }
    return result;
  }

  private async updateToday(updater: (s: DailyUsageSummary) => DailyUsageSummary): Promise<void> {
    const summaries = await loadItem<DailyUsageSummary[]>(STORAGE_KEYS.DAILY_SUMMARIES) ?? [];
    const today = todayKey();
    const idx = summaries.findIndex((s) => s.date === today);
    const current = idx >= 0 ? summaries[idx] : await this.getTodaySummary();
    const updated = updater(current);
    if (idx >= 0) summaries[idx] = updated;
    else summaries.push(updated);
    await saveItem(STORAGE_KEYS.DAILY_SUMMARIES, summaries);
  }

  async recordBreak(): Promise<void> {
    await this.updateToday((s) => ({ ...s, breaksCompleted: s.breaksCompleted + 1 }));
  }

  async recordExercise(): Promise<void> {
    await this.updateToday((s) => ({ ...s, exercisesCompleted: s.exercisesCompleted + 1 }));
  }

  async startSession(): Promise<void> {
    this.sessionStart = Date.now();
    await saveItem(STORAGE_KEYS.SESSION_START, this.sessionStart);
  }

  async endSession(): Promise<void> {
    const start = this.sessionStart ?? (await loadItem<number>(STORAGE_KEYS.SESSION_START));
    if (!start) return;
    const elapsedMin = Math.floor((Date.now() - start) / 60000);
    if (elapsedMin > 0) {
      await this.updateToday((s) => ({
        ...s,
        screenTimeMinutes: s.screenTimeMinutes + elapsedMin,
      }));
    }
    this.sessionStart = null;
  }

  async setDailyLimit(_hours: number): Promise<void> {
    // Stored via SettingsService – nothing to do here at the service layer
    // TODO(native): relay to OS-level parental controls or usage manager
  }

  async getTodayMinutes(): Promise<number> {
    const s = await this.getTodaySummary();
    return s.screenTimeMinutes;
  }
}

// ─── Exported singleton ───────────────────────────────────────────────────────
// TODO(native-swap): Replace with NativeScreenTimeService() when Android module is ready
export const ScreenTimeService: IScreenTimeService = new ExpoGoScreenTimeService();
