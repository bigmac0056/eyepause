import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useRouter } from 'expo-router';
import BreakReminderModal from '../components/BreakReminderModal';
import { NotificationService } from '../services/NotificationService';
import { ProgressService } from '../services/ProgressService';
import { ScreenTimeService } from '../services/ScreenTimeService';
import {
  DEFAULT_SETTINGS,
  SettingsService,
} from '../services/SettingsService';
import { UserSettings } from '../types';

type BreakReminderContextValue = {
  minutesSinceLastBreak: number;
  nextBreakMinutes: number;
  showReminder: () => void;
};

const BreakReminderContext = createContext<BreakReminderContextValue | null>(null);

function useVisibilityState() {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  const show = () => {
    visibleRef.current = true;
    setVisible(true);
  };

  const hide = () => {
    visibleRef.current = false;
    setVisible(false);
  };

  return {
    visible,
    visibleRef,
    show,
    hide,
  };
}

export function BreakReminderProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const appState = useRef<AppStateStatus>(AppState.currentState);
  const settingsRef = useRef<UserSettings>(DEFAULT_SETTINGS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionStartedAtRef = useRef<number | null>(null);
  const lastBreakAtRef = useRef<number | null>(null);
  const snoozeUntilRef = useRef<number | null>(null);
  const lastPromptedAtRef = useRef<number | null>(null);

  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [breaksToday, setBreaksToday] = useState(0);
  const [minutesSinceLastBreak, setMinutesSinceLastBreak] = useState(0);
  const [nextBreakMinutes, setNextBreakMinutes] = useState(
    DEFAULT_SETTINGS.breakIntervalMinutes
  );

  const visibility = useVisibilityState();

  const syncTodaySummary = async () => {
    const summary = await ProgressService.getTodaySummary();
    setBreaksToday(summary.breaksCompleted);
  };

  const refreshTimerState = () => {
    const currentSettings = settingsRef.current;
    const sessionStartedAt = sessionStartedAtRef.current;

    if (!currentSettings.onboardingComplete || !sessionStartedAt) {
      setMinutesSinceLastBreak(0);
      setNextBreakMinutes(currentSettings.breakIntervalMinutes);
      return;
    }

    const now = Date.now();
    const anchor = Math.max(sessionStartedAt, lastBreakAtRef.current ?? 0);
    const elapsedMs = Math.max(0, now - anchor);
    const elapsedMinutes = Math.floor(elapsedMs / 60000);
    const intervalMs = currentSettings.breakIntervalMinutes * 60000;

    setMinutesSinceLastBreak(elapsedMinutes);

    if (!currentSettings.notificationsEnabled) {
      setNextBreakMinutes(Math.max(0, Math.ceil((intervalMs - elapsedMs) / 60000)));
      return;
    }

    if (snoozeUntilRef.current && now < snoozeUntilRef.current) {
      setNextBreakMinutes(
        Math.max(1, Math.ceil((snoozeUntilRef.current - now) / 60000))
      );
      return;
    }

    setNextBreakMinutes(Math.max(0, Math.ceil((intervalMs - elapsedMs) / 60000)));

    const promptDue = elapsedMs >= intervalMs;
    const promptedRecently =
      lastPromptedAtRef.current !== null && now - lastPromptedAtRef.current < 60000;

    if (promptDue && !visibility.visibleRef.current && !promptedRecently) {
      lastPromptedAtRef.current = now;
      visibility.show();
    }
  };

  const stopTracking = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    visibility.hide();
    sessionStartedAtRef.current = null;
    snoozeUntilRef.current = null;
    lastPromptedAtRef.current = null;
    setMinutesSinceLastBreak(0);
    setNextBreakMinutes(settingsRef.current.breakIntervalMinutes);

    await NotificationService.cancelAll();
    await ScreenTimeService.endSession();
  };

  const startTracking = async () => {
    const currentSettings = settingsRef.current;

    if (!currentSettings.onboardingComplete) {
      return;
    }

    await ScreenTimeService.startSession();
    sessionStartedAtRef.current = Date.now();
    snoozeUntilRef.current = null;
    lastPromptedAtRef.current = null;
    visibility.hide();

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    refreshTimerState();
    timerRef.current = setInterval(refreshTimerState, 1000);
  };

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      const loadedSettings = await SettingsService.load();
      await NotificationService.cancelAll();

      if (!isMounted) {
        return;
      }

      settingsRef.current = loadedSettings;
      setSettings(loadedSettings);
      setNextBreakMinutes(loadedSettings.breakIntervalMinutes);
      await syncTodaySummary();

      if (AppState.currentState === 'active') {
        await startTracking();
      }
    };

    void bootstrap();

    const settingsUnsubscribe = SettingsService.subscribe((updatedSettings) => {
      settingsRef.current = updatedSettings;
      setSettings(updatedSettings);

      if (
        updatedSettings.onboardingComplete &&
        appState.current === 'active' &&
        sessionStartedAtRef.current === null
      ) {
        void startTracking();
      }

      if (!updatedSettings.onboardingComplete && sessionStartedAtRef.current !== null) {
        void stopTracking();
      }

      if (!updatedSettings.notificationsEnabled) {
        visibility.hide();
        snoozeUntilRef.current = null;
        lastPromptedAtRef.current = null;
      }

      refreshTimerState();
    });

    const progressUnsubscribe = ProgressService.subscribe(() => {
      void syncTodaySummary();
    });

    const appStateSubscription = AppState.addEventListener('change', (nextState) => {
      const prevState = appState.current;
      appState.current = nextState;

      if (/inactive|background/.test(prevState) && nextState === 'active') {
        void startTracking();
      }

      if (prevState === 'active' && /inactive|background/.test(nextState)) {
        void stopTracking();
      }
    });

    return () => {
      isMounted = false;
      settingsUnsubscribe();
      progressUnsubscribe();
      appStateSubscription.remove();

      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      void stopTracking();
    };
  }, []);

  const handleTakeBreak = async () => {
    visibility.hide();
    lastBreakAtRef.current = Date.now();
    snoozeUntilRef.current = null;
    lastPromptedAtRef.current = null;
    setMinutesSinceLastBreak(0);
    setNextBreakMinutes(settingsRef.current.breakIntervalMinutes);

    await ProgressService.recordBreakAction('taken');
    await syncTodaySummary();
  };

  const handleSnooze = async () => {
    const now = Date.now();

    visibility.hide();
    snoozeUntilRef.current = now + 10 * 60000;
    lastPromptedAtRef.current = now;
    setNextBreakMinutes(10);

    await ProgressService.recordBreakAction('snoozed', { snoozedMinutes: 10 });
  };

  const handleStartExercise = async () => {
    const now = Date.now();

    visibility.hide();
    snoozeUntilRef.current = now + 10 * 60000;
    lastPromptedAtRef.current = now;
    setNextBreakMinutes(10);

    await ProgressService.recordBreakAction('started_exercise');
    router.push('/(tabs)/exercises');
  };

  const handleDismiss = async () => {
    visibility.hide();
    lastPromptedAtRef.current = Date.now();

    await ProgressService.recordBreakAction('dismissed');
  };

  const showReminder = () => {
    refreshTimerState();
    visibility.show();
  };

  return (
    <BreakReminderContext.Provider
      value={{
        minutesSinceLastBreak,
        nextBreakMinutes,
        showReminder,
      }}
    >
      {children}
      <BreakReminderModal
        visible={visibility.visible}
        minutesSinceLastBreak={minutesSinceLastBreak}
        breaksToday={breaksToday}
        onTakeBreak={handleTakeBreak}
        onSnooze={handleSnooze}
        onStartExercise={handleStartExercise}
        onDismiss={handleDismiss}
      />
    </BreakReminderContext.Provider>
  );
}

export function useBreakReminder() {
  const context = useContext(BreakReminderContext);

  if (!context) {
    throw new Error('useBreakReminder must be used inside BreakReminderProvider');
  }

  return context;
}
