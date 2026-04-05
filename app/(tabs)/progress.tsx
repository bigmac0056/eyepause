import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Modal,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, Radius, Shadows } from '../../src/theme';
import { ProgressService } from '../../src/services/ProgressService';
import { DailyUsageSummary, StreakState, Badge } from '../../src/types';
import WeeklyBarChart from '../../src/components/WeeklyBarChart';

const BREAK_REST_SECONDS = 20;

function formatMinutes(min: number) {
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatUnlockedDate(iso?: string): string {
  if (!iso) {
    return 'Not unlocked yet';
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return 'Not unlocked yet';
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function localDateKeyFromIso(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ProgressScreen() {
  const [today, setToday] = useState<DailyUsageSummary | null>(null);
  const [weekly, setWeekly] = useState<DailyUsageSummary[]>([]);
  const [streak, setStreak] = useState<StreakState>({
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: '',
    totalDaysActive: 0,
  });
  const [badges, setBadges] = useState<Badge[]>([]);
  const [sessions, setSessions] = useState<number>(0);
  const [totalRestMinutes, setTotalRestMinutes] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  const load = useCallback(async () => {
    const [t, w, st, bg, se] = await Promise.all([
      ProgressService.getTodaySummary(),
      ProgressService.getWeeklySummaries(),
      ProgressService.loadStreak(),
      ProgressService.loadBadges(),
      ProgressService.loadSessions(),
    ]);

    setToday(t);
    setWeekly(w);
    setStreak(st);
    setBadges(bg);

    const completedSessions = se.filter((s) => s.completed);
    setSessions(completedSessions.length);

    const weekDates = new Set(w.map((day) => day.date));
    const exerciseRestSeconds = completedSessions.reduce((acc, session) => {
      const day = localDateKeyFromIso(session.completedAt);
      if (!day) {
        return acc;
      }
      return weekDates.has(day) ? acc + session.durationSeconds : acc;
    }, 0);

    const breakRestSeconds = w.reduce(
      (acc, day) => acc + day.breaksCompleted * BREAK_REST_SECONDS,
      0
    );

    setTotalRestMinutes((exerciseRestSeconds + breakRestSeconds) / 60);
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

  const closeBadgeModal = useCallback(() => {
    setSelectedBadge(null);
  }, []);

  if (!today) return <View style={styles.safe} />;

  const breakProgress = today.breaksGoal > 0 ? today.breaksCompleted / today.breaksGoal : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Your achievements</Text>
          <Text style={styles.subtitle}>Great work this week!</Text>
        </View>

        <View style={styles.bentoGrid}>
          <View style={[styles.card, styles.wideCard]}>
            <Text style={styles.statLabel}>BREAKS TODAY</Text>
            <View style={styles.metricRow}>
              <Text style={styles.bigMetric}>{today.breaksCompleted}</Text>
              <Text style={styles.metricOf}>/ {today.breaksGoal}</Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${Math.min(breakProgress * 100, 100)}%` }]}
              />
            </View>
            <Ionicons name="eye" size={96} color={Colors.primary} style={styles.ghostIcon} />
          </View>

          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.smallLabel}>Exercises</Text>
            <View style={styles.iconMetricRow}>
              <View style={[styles.iconBadge, { backgroundColor: Colors.secondaryFixed }]}>
                <Ionicons name="fitness-outline" size={18} color={Colors.onSecondaryFixed} />
              </View>
              <Text style={styles.halfMetric}>{sessions}</Text>
            </View>
          </View>

          <View style={[styles.card, styles.halfCard]}>
            <Text style={styles.smallLabel}>Streak</Text>
            <View style={styles.iconMetricRow}>
              <View style={[styles.iconBadge, { backgroundColor: Colors.tertiaryFixed }]}>
                <Ionicons name="flame" size={18} color={Colors.tertiary} />
              </View>
              <View>
                <Text style={styles.halfMetric}>{streak.currentStreak}</Text>
                <Text style={styles.halfMetricSub}>days</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.card, styles.chartCard]}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.cardTitle}>Activity</Text>
              <Text style={styles.smallLabel}>Last 7 days</Text>
            </View>
            <Text style={styles.trendText}>↑ Break trend</Text>
          </View>
          <WeeklyBarChart summaries={weekly} />
        </View>

        <View>
          <Text style={styles.cardTitle}>Your badges</Text>
          <ScrollView
            horizontal
            nestedScrollEnabled
            directionalLockEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.badgesScroll}
            contentContainerStyle={styles.badgesScrollContent}
          >
            {badges.map((b) => (
              <TouchableOpacity
                key={b.id}
                activeOpacity={0.88}
                onPress={() => setSelectedBadge(b)}
                style={[styles.badge, !b.unlocked && styles.badgeLocked]}
              >
                <View style={[styles.badgeIcon, !b.unlocked && styles.badgeIconLocked]}>
                  <Ionicons
                    name={b.unlocked ? (b.icon as any) : 'lock-closed-outline'}
                    size={28}
                    color={b.unlocked ? Colors.tertiary : Colors.outline}
                  />
                </View>
                <Text style={[styles.badgeTitle, !b.unlocked && styles.badgeTitleLocked]}>
                  {b.title}
                </Text>
                <Text style={[styles.badgeReq, !b.unlocked && styles.badgeTitleLocked]} numberOfLines={1}>
                  {b.requirement}
                </Text>
                <Text style={[styles.badgeHint, !b.unlocked && styles.badgeTitleLocked]}>
                  Tap for details
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.heroMetricCard}>
          <View style={{ zIndex: 1 }}>
            <Text style={styles.heroMetricLabel}>Total eye rest this week</Text>
            <Text style={styles.heroMetricValue}>{formatMinutes(Math.round(totalRestMinutes))}</Text>
            <View style={styles.heroChip}>
              <Text style={styles.heroChipText}>
                {streak.currentStreak > 0 ? `${streak.currentStreak}-day streak active` : 'Start your streak!'}
              </Text>
            </View>
          </View>
          <Ionicons name="flower-outline" size={200} color={Colors.onPrimary} style={styles.heroGhost} />
        </View>
      </ScrollView>

      <Modal
        visible={selectedBadge !== null}
        transparent
        animationType="fade"
        onRequestClose={closeBadgeModal}
      >
        <Pressable style={styles.modalBackdrop} onPress={closeBadgeModal}>
          {selectedBadge ? (
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <View style={styles.modalHeaderRow}>
                <View style={[styles.modalBadgeIcon, !selectedBadge.unlocked && styles.badgeIconLocked]}>
                  <Ionicons
                    name={selectedBadge.unlocked ? (selectedBadge.icon as any) : 'lock-closed-outline'}
                    size={26}
                    color={selectedBadge.unlocked ? Colors.tertiary : Colors.outline}
                  />
                </View>
                <TouchableOpacity
                  onPress={closeBadgeModal}
                  style={styles.modalCloseBtn}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="close" size={22} color={Colors.onSurfaceVariant} />
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.statusChip,
                  selectedBadge.unlocked ? styles.statusChipUnlocked : styles.statusChipLocked,
                ]}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    selectedBadge.unlocked ? styles.statusChipTextUnlocked : styles.statusChipTextLocked,
                  ]}
                >
                  {selectedBadge.unlocked ? 'Unlocked' : 'Locked'}
                </Text>
              </View>

              <Text style={styles.modalTitle}>{selectedBadge.title}</Text>
              <Text style={styles.modalDescription}>{selectedBadge.description}</Text>

              <View style={styles.modalMetaBlock}>
                <Text style={styles.modalMetaLabel}>Requirement</Text>
                <Text style={styles.modalMetaValue}>{selectedBadge.requirement}</Text>
              </View>

              <View style={styles.modalMetaBlock}>
                <Text style={styles.modalMetaLabel}>Unlocked on</Text>
                <Text style={styles.modalMetaValue}>{formatUnlockedDate(selectedBadge.unlockedAt)}</Text>
              </View>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, paddingBottom: 120, gap: Spacing.base },

  header: { gap: 4 },
  title: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 30, color: Colors.onSurface, letterSpacing: -0.6 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.onSurfaceVariant },

  bentoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.base },
  card: { backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.DEFAULT },
  wideCard: { width: '100%', padding: Spacing.xl, minHeight: 140, overflow: 'hidden', position: 'relative' },
  halfCard: {
    flex: 1, padding: Spacing.lg, minHeight: 100,
    backgroundColor: Colors.surfaceContainerLowest, ...Shadows.card,
    borderWidth: 1, borderColor: `${Colors.outlineVariant}26`,
  },

  statLabel: {
    fontFamily: 'Inter_600SemiBold', fontSize: 11, letterSpacing: 1,
    color: Colors.secondary, textTransform: 'uppercase',
  },
  smallLabel: {
    fontFamily: 'Inter_500Medium', fontSize: 12, color: Colors.onSurfaceVariant,
  },
  metricRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 6 },
  bigMetric: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 48, color: Colors.primary, letterSpacing: -2 },
  metricOf: { fontFamily: 'Inter_600SemiBold', fontSize: 22, color: Colors.outlineVariant },
  progressBar: {
    height: 8, backgroundColor: Colors.surfaceContainer, borderRadius: 4,
    overflow: 'hidden', marginTop: Spacing.md,
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 4 },
  ghostIcon: { position: 'absolute', right: -16, bottom: -16, opacity: 0.05 },

  iconMetricRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  iconBadge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  halfMetric: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 24, color: Colors.onSurface },
  halfMetricSub: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.onSurfaceVariant },

  chartCard: { padding: Spacing.xl, gap: Spacing.base },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 18, color: Colors.onSurface },
  trendText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: Colors.primary },

  badgesScroll: { marginTop: Spacing.base },
  badgesScrollContent: { gap: Spacing.base, paddingRight: Spacing.xl },
  badge: {
    width: 136, backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.DEFAULT, padding: Spacing.base,
    alignItems: 'center', gap: 8,
    ...Shadows.card, borderWidth: 1, borderColor: `${Colors.outlineVariant}26`,
  },
  badgeLocked: { opacity: 0.5, borderStyle: 'dashed', borderColor: Colors.outlineVariant },
  badgeIcon: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: Colors.tertiaryFixed, alignItems: 'center', justifyContent: 'center',
  },
  badgeIconLocked: { backgroundColor: Colors.surfaceContainerHigh },
  badgeTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: Colors.onSurface, textAlign: 'center' },
  badgeReq: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.onSurfaceVariant, textAlign: 'center' },
  badgeHint: { fontFamily: 'Inter_500Medium', fontSize: 10, color: Colors.secondary },
  badgeTitleLocked: { color: Colors.outline },

  heroMetricCard: {
    backgroundColor: Colors.primary, borderRadius: Radius.xl,
    padding: Spacing.xl, overflow: 'hidden', position: 'relative',
    marginTop: Spacing.md,
  },
  heroMetricLabel: { fontFamily: 'Inter_500Medium', fontSize: 14, color: `${Colors.onPrimary}CC`, marginBottom: 4 },
  heroMetricValue: {
    fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 44,
    color: Colors.onPrimary, letterSpacing: -1.5,
  },
  heroChip: {
    alignSelf: 'flex-start', marginTop: Spacing.base,
    backgroundColor: `${Colors.onPrimary}1A`, borderRadius: Radius.full,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  heroChipText: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.onPrimary },
  heroGhost: { position: 'absolute', right: -50, top: -40, opacity: 0.08, zIndex: 0 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    gap: Spacing.base,
    borderWidth: 1,
    borderColor: `${Colors.outlineVariant}33`,
  },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalBadgeIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.tertiaryFixed,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusChip: {
    alignSelf: 'flex-start',
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusChipUnlocked: { backgroundColor: Colors.secondaryFixed },
  statusChipLocked: { backgroundColor: Colors.surfaceContainerHigh },
  statusChipText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  statusChipTextUnlocked: { color: Colors.onSecondaryFixedVariant },
  statusChipTextLocked: { color: Colors.onSurfaceVariant },
  modalTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 24,
    color: Colors.onSurface,
    letterSpacing: -0.4,
  },
  modalDescription: { fontFamily: 'Inter_400Regular', fontSize: 15, color: Colors.onSurfaceVariant, lineHeight: 22 },
  modalMetaBlock: { gap: 2 },
  modalMetaLabel: { fontFamily: 'Inter_500Medium', fontSize: 12, color: Colors.outline },
  modalMetaValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.onSurface },
});
