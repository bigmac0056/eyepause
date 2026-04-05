import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, Radius, Shadows } from '../../src/theme';
import { ProgressService } from '../../src/services/ProgressService';
import { SettingsService } from '../../src/services/SettingsService';
import { DailyUsageSummary, StreakState, UserSettings } from '../../src/types';
import ProgressRing from '../../src/components/ProgressRing';
import { useBreakReminder } from '../../src/contexts/BreakReminderContext';

function formatMinutes(min: number) {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning!';
  if (h < 18) return 'Good afternoon!';
  return 'Good evening!';
}

function getStatusMessage(summary: DailyUsageSummary, streak: StreakState) {
  if (streak.currentStreak >= 5) return `🔥 ${streak.currentStreak}-day streak! Keep it going.`;
  if (summary.breaksCompleted >= summary.breaksGoal) return '✅ All breaks done! Great work today.';
  if (summary.breaksCompleted === 0) return '👀 No breaks yet — let\'s change that!';
  return `💪 ${summary.breaksCompleted} of ${summary.breaksGoal} breaks done.`;
}

export default function HomeScreen() {
  const [summary, setSummary] = useState<DailyUsageSummary | null>(null);
  const [streak, setStreak] = useState<StreakState>({ currentStreak: 0, longestStreak: 0, lastActiveDate: '', totalDaysActive: 0 });
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const { nextBreakMinutes } = useBreakReminder();

  const load = useCallback(async () => {
    const [s, st, cfg] = await Promise.all([
      ProgressService.getTodaySummary(),
      ProgressService.loadStreak(),
      SettingsService.load(),
    ]);
    setSummary(s);
    setStreak(st);
    setSettings(cfg);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useEffect(() => {
    const unsubscribe = ProgressService.subscribe(() => {
      void load();
    });

    return unsubscribe;
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  if (!summary || !settings) return <View style={styles.safe} />;

  const progress = summary.breaksGoal > 0 ? summary.breaksCompleted / summary.breaksGoal : 0;
  const screenTimePct = settings.dailyScreenTimeLimitHours > 0
    ? summary.screenTimeMinutes / (settings.dailyScreenTimeLimitHours * 60)
    : 0;
  const isOverLimit = screenTimePct >= 1;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* ── Top bar ── */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brand}>EyePause</Text>
          </View>
          <View style={styles.streakPill}>
            <Ionicons name="flame" size={14} color={Colors.tertiary} />
            <Text style={styles.streakPillText}>{streak.currentStreak} day{streak.currentStreak !== 1 ? 's' : ''}</Text>
          </View>
        </View>

        {/* ── Welcome ── */}
        <View style={styles.welcome}>
          <Text style={styles.greeting}>{getGreeting()} Are your eyes okay?</Text>
          <Text style={styles.statusMsg}>{getStatusMessage(summary, streak)}</Text>
        </View>

        {/* ── Screen Time Card ── */}
        <View style={[styles.card, styles.heroCard]}>
          <View style={styles.heroBg} />
          <Text style={styles.cardLabel}>SCREEN TIME TODAY</Text>
          <Text style={[styles.heroMetric, isOverLimit && { color: Colors.tertiary }]}>
            {formatMinutes(summary.screenTimeMinutes)}
          </Text>
          {isOverLimit ? (
            <View style={[styles.pill, styles.pillWarn]}>
              <Text style={styles.pillTextWarn}>Over daily limit</Text>
            </View>
          ) : (
            <View style={styles.pill}>
              <Text style={styles.pillText}>
                {Math.round(screenTimePct * 100)}% of {settings.dailyScreenTimeLimitHours}h limit
              </Text>
            </View>
          )}
        </View>

        {/* ── 2-col grid ── */}
        <View style={styles.grid}>
          {/* Next Break */}
          <View style={[styles.card, styles.gridCard]}>
            <View style={styles.cardIconRow}>
            <View style={[styles.iconBadge, { backgroundColor: Colors.tertiaryFixed }]}>
                <Ionicons name="timer-outline" size={18} color={Colors.onTertiaryFixed} />
              </View>
              <Text style={styles.cardTitle}>Next break</Text>
            </View>
            <Text style={styles.nextBreakValue}>in {nextBreakMinutes}m</Text>
            <Text style={styles.cardMuted}>every {settings.breakIntervalMinutes} min</Text>
          </View>

          {/* Streak */}
          <View style={[styles.card, styles.gridCard, styles.streakCard]}>
            <Text style={styles.cardMuted}>Your streak</Text>
            <Text style={styles.streakValue}>{streak.currentStreak} days 🔥</Text>
            <Ionicons
              name="flame"
              size={80}
              color={Colors.tertiary}
              style={styles.streakBg}
            />
          </View>
        </View>

        {/* ── Goal Progress ── */}
        <View style={[styles.card, styles.progressCard]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Today's goal</Text>
            <Text style={styles.cardBody}>
              {summary.breaksCompleted} of {summary.breaksGoal} planned breaks done
            </Text>
          </View>
          <ProgressRing
            progress={progress}
            size={88}
            color={Colors.secondary}
            trackColor={Colors.surfaceVariant}
          >
            <Text style={styles.ringLabel}>{Math.round(progress * 100)}%</Text>
          </ProgressRing>
        </View>

        {/* ── CTA ── */}
        <TouchableOpacity
          style={styles.ctaButton}
          onPress={() => router.push('/(tabs)/exercises')}
          activeOpacity={0.88}
        >
          <Ionicons name="eye-outline" size={22} color={Colors.onPrimary} />
          <Text style={styles.ctaText}>Start an Exercise</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.base, paddingBottom: 120, gap: Spacing.base },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
  brand: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 20, color: Colors.primary, letterSpacing: -0.5 },
  streakPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.tertiaryFixed, paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: Radius.full,
  },
  streakPillText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: Colors.onTertiaryFixedVariant },

  welcome: { gap: 4 },
  greeting: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 24, color: Colors.onSurface, letterSpacing: -0.4 },
  statusMsg: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.onSurfaceVariant, lineHeight: 22 },

  card: { backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.DEFAULT },
  heroCard: { padding: Spacing.xl, minHeight: 180, position: 'relative', overflow: 'hidden' },
  heroBg: {
    position: 'absolute', right: -32, top: -32,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: `${Colors.primary}0D`,
  },
  cardLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 11, letterSpacing: 1, color: Colors.onSurfaceVariant, textTransform: 'uppercase' },
  heroMetric: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 56, color: Colors.primary, letterSpacing: -2, marginTop: 4 },
  pill: { alignSelf: 'flex-start', backgroundColor: Colors.secondaryFixed, paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full, marginTop: 12 },
  pillText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: Colors.onSecondaryFixedVariant },
  pillWarn: { backgroundColor: Colors.tertiaryFixed },
  pillTextWarn: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: Colors.onTertiaryFixedVariant },

  grid: { flexDirection: 'row', gap: Spacing.base },
  gridCard: {
    flex: 1, padding: Spacing.lg, gap: 6,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1, borderColor: `${Colors.outlineVariant}26`,
    ...Shadows.card,
  },
  cardIconRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  iconBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 14, color: Colors.onSurface },
  nextBreakValue: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 28, color: Colors.tertiary, letterSpacing: -0.5 },
  cardMuted: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.onSurfaceVariant },
  cardBody: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.onSurfaceVariant, lineHeight: 20, marginTop: 4 },
  streakCard: { overflow: 'hidden', position: 'relative' },
  streakBg: { position: 'absolute', bottom: -20, right: -10, opacity: 0.08 },
  streakValue: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 22, color: Colors.onSurface },

  progressCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.xl, gap: Spacing.lg },
  ringLabel: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 16, color: Colors.secondary },

  ctaButton: {
    backgroundColor: Colors.primary,
    borderRadius: 18, paddingVertical: 18,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    ...Shadows.float,
  },
  ctaText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 17, color: Colors.onPrimary },
});
