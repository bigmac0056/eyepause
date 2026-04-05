import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { UserSettings } from '../types';

type NotificationsModule = typeof import('expo-notifications');

let notificationsModule: NotificationsModule | null | undefined;
let handlerConfigured = false;

function getNotificationsModule(): NotificationsModule | null {
  if (Platform.OS === 'web') {
    return null;
  }

  // Expo Go has partial/limited notifications support on SDK 53+.
  // Skip module usage there to avoid runtime errors/noise.
  if (Constants.appOwnership === 'expo') {
    return null;
  }

  if (notificationsModule !== undefined) {
    return notificationsModule;
  }

  try {
    notificationsModule = require('expo-notifications') as NotificationsModule;
    return notificationsModule;
  } catch (error) {
    notificationsModule = null;
    console.warn('[NotificationService] expo-notifications unavailable:', error);
    return null;
  }
}

function ensureNotificationHandler(module: NotificationsModule): void {
  if (handlerConfigured) {
    return;
  }

  try {
    module.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    handlerConfigured = true;
  } catch (error) {
    console.warn('[NotificationService] unable to set notification handler:', error);
  }
}

export const NotificationService = {
  async requestPermission(): Promise<boolean> {
    const module = getNotificationsModule();
    if (!module) {
      return false;
    }

    ensureNotificationHandler(module);

    try {
      const { status } = await module.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.warn('[NotificationService] requestPermissionsAsync failed:', error);
      return false;
    }
  },

  async scheduleBreakReminder(
    settings: UserSettings,
    minutesUntilReminder = settings.breakIntervalMinutes
  ): Promise<void> {
    const module = getNotificationsModule();
    if (!module || !settings.notificationsEnabled) {
      return;
    }

    ensureNotificationHandler(module);

    try {
      await module.cancelAllScheduledNotificationsAsync();

      if (minutesUntilReminder <= 0) {
        return;
      }

      await module.scheduleNotificationAsync({
        content: {
          title: 'Time for a break!',
          body: `You've been on screen for ${minutesUntilReminder} min. Rest your eyes for 20 seconds.`,
          sound: false,
        },
        trigger: {
          type: module.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: minutesUntilReminder * 60,
          repeats: false,
        },
      });
    } catch (error) {
      console.warn('[NotificationService] scheduleBreakReminder failed:', error);
    }
  },

  async cancelAll(): Promise<void> {
    const module = getNotificationsModule();
    if (!module) {
      return;
    }

    try {
      await module.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.warn('[NotificationService] cancelAll failed:', error);
    }
  },

  async sendImmediateBreakAlert(): Promise<void> {
    const module = getNotificationsModule();
    if (!module) {
      return;
    }

    ensureNotificationHandler(module);

    try {
      await module.scheduleNotificationAsync({
        content: {
          title: 'Break time!',
          body: 'Look away from your screen for 20 seconds.',
          sound: false,
        },
        trigger: null,
      });
    } catch (error) {
      console.warn('[NotificationService] sendImmediateBreakAlert failed:', error);
    }
  },
};
