import { UserSettings } from '../types';
import { saveItem, loadItem, STORAGE_KEYS } from '../storage';

const listeners = new Set<(settings: UserSettings) => void>();

function notify(settings: UserSettings) {
  listeners.forEach((listener) => listener(settings));
}

export const DEFAULT_SETTINGS: UserSettings = {
  onboardingComplete: false,
  notificationsEnabled: true,
  breakIntervalMinutes: 40,
  dailyScreenTimeLimitHours: 4,
  bedtimeCalmModeEnabled: true,
  bedtimeHour: 22,
  reminderIntensity: 'standard',
  estimatedDailyScreenTimeHours: 4,
  goalType: 'build_habits',
};

export const SettingsService = {
  async load(): Promise<UserSettings> {
    const stored = await loadItem<UserSettings>(STORAGE_KEYS.USER_SETTINGS);
    return stored ? { ...DEFAULT_SETTINGS, ...stored } : { ...DEFAULT_SETTINGS };
  },

  async save(settings: Partial<UserSettings>): Promise<UserSettings> {
    const current = await SettingsService.load();
    const updated = { ...current, ...settings };
    await saveItem(STORAGE_KEYS.USER_SETTINGS, updated);
    notify(updated);
    return updated;
  },

  async markOnboardingComplete(): Promise<void> {
    await SettingsService.save({ onboardingComplete: true });
  },

  async resetAll(): Promise<void> {
    await saveItem(STORAGE_KEYS.USER_SETTINGS, DEFAULT_SETTINGS);
    notify({ ...DEFAULT_SETTINGS });
  },

  subscribe(listener: (settings: UserSettings) => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
