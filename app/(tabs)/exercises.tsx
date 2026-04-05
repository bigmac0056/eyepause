import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Shadows } from '../../src/theme';
import { EXERCISES } from '../../src/data/exercises';
import { Exercise } from '../../src/types';

function durationLabel(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  return `${Math.round(seconds / 60)} min`;
}

const CATEGORY_COLORS: Record<Exercise['category'], { bg: string; icon: string }> = {
  focus:      { bg: Colors.tertiaryFixed,    icon: Colors.onTertiaryFixed },
  movement:   { bg: Colors.primaryFixed,     icon: Colors.onPrimaryFixed },
  relaxation: { bg: Colors.secondaryFixed,   icon: Colors.onSecondaryFixed },
  moisture:   { bg: Colors.secondaryFixed,   icon: Colors.onSecondaryFixedVariant },
};

export default function ExercisesScreen() {
  const featured = EXERCISES[0];
  const rest = EXERCISES.slice(1);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.title}>Eye Exercises</Text>
          <Text style={styles.subtitle}>
            Restore ease. Pick a technique to relieve tension and improve focus.
          </Text>
        </View>

        {/* ── Featured Card ── */}
        <TouchableOpacity
          activeOpacity={0.88}
          style={styles.featuredCard}
          onPress={() => router.push(`/exercise/${featured.id}`)}
        >
          <View style={styles.featuredContent}>
            {/* Meta */}
            <View style={styles.metaRow}>
              <Ionicons name="timer-outline" size={16} color={Colors.primary} />
              <Text style={styles.metaText}>{durationLabel(featured.durationSeconds)}</Text>
              <View style={styles.metaDot} />
              <Text style={[styles.metaText, styles.categoryChip]}>{featured.category}</Text>
            </View>

            <Text style={styles.featuredTitle}>{featured.title}</Text>
            <Text style={styles.featuredDesc}>{featured.shortDescription}</Text>

            <TouchableOpacity
              style={styles.ctaButton}
              onPress={() => router.push(`/exercise/${featured.id}`)}
              activeOpacity={0.88}
            >
              <Text style={styles.ctaText}>Start</Text>
            </TouchableOpacity>
          </View>

          {/* Illustration */}
          <View style={styles.featuredIllustration}>
            <Ionicons name={featured.icon as any} size={56} color={Colors.primary} />
          </View>

          {/* Decorative ghost icon */}
          <Ionicons
            name="scan-outline"
            size={180}
            color={Colors.primary}
            style={styles.featuredGhost}
          />
        </TouchableOpacity>

        {/* ── Grid Cards ── */}
        <View style={styles.grid}>
          {rest.map((ex, i) => (
            <ExerciseCard key={ex.id} exercise={ex} stagger={i % 2 !== 0} />
          ))}
        </View>

        {/* ── Tip Banner ── */}
        <View style={styles.tipBanner}>
          <View style={styles.tipAccent} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tipTitle}>Tip of the day</Text>
            <Text style={styles.tipBody}>
              "Consistency beats intensity. Even 20 seconds of rest every 30 minutes
              significantly reduces your risk of eye strain and myopia progression."
            </Text>
          </View>
          <Ionicons name="bulb" size={120} color={Colors.primary} style={styles.tipGhost} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ExerciseCard({ exercise: ex, stagger }: { exercise: Exercise; stagger: boolean }) {
  const palette = CATEGORY_COLORS[ex.category];

  return (
    <TouchableOpacity
      style={[styles.card, stagger && styles.cardStagger]}
      onPress={() => router.push(`/exercise/${ex.id}`)}
      activeOpacity={0.85}
    >
      <View style={styles.cardTop}>
        <View style={[styles.cardIcon, { backgroundColor: palette.bg }]}>
          <Ionicons name={ex.icon as any} size={20} color={palette.icon} />
        </View>
        <Text style={styles.cardDuration}>{durationLabel(ex.durationSeconds)}</Text>
      </View>

      <Text style={styles.cardTitle}>{ex.title}</Text>
      <Text style={styles.cardDesc} numberOfLines={3}>{ex.shortDescription}</Text>

      <TouchableOpacity
        style={styles.startBtn}
        onPress={() => router.push(`/exercise/${ex.id}`)}
        activeOpacity={0.85}
      >
        <Text style={styles.startBtnText}>Start</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, paddingBottom: 120, gap: Spacing.xl },

  header: { gap: 6 },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 36, color: Colors.primary, letterSpacing: -1,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular', fontSize: 16,
    color: Colors.onSurfaceVariant, lineHeight: 24,
  },

  // Featured
  featuredCard: {
    backgroundColor: `${Colors.secondaryContainer}55`,
    borderRadius: Radius.xl, padding: Spacing.xl,
    flexDirection: 'row', gap: Spacing.lg,
    minHeight: 260, overflow: 'hidden', position: 'relative',
    ...Shadows.card,
  },
  featuredContent: { flex: 1, gap: 12, zIndex: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: {
    fontFamily: 'Inter_600SemiBold', fontSize: 12,
    color: Colors.onSecondaryFixedVariant, textTransform: 'uppercase', letterSpacing: 1,
  },
  metaDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: Colors.onSecondaryFixedVariant },
  categoryChip: { letterSpacing: 0.5 },
  featuredTitle: {
    fontFamily: 'PlusJakartaSans_700Bold', fontSize: 26,
    color: Colors.onSecondaryFixed, letterSpacing: -0.5, lineHeight: 32,
  },
  featuredDesc: {
    fontFamily: 'Inter_400Regular', fontSize: 15,
    color: Colors.onSecondaryFixedVariant, lineHeight: 22,
  },
  ctaButton: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing['2xl'], paddingVertical: 14,
    borderRadius: 14, marginTop: Spacing.sm,
    ...Shadows.float,
  },
  ctaText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 15, color: Colors.onPrimary },
  featuredIllustration: {
    width: 80, alignItems: 'center', justifyContent: 'center', zIndex: 1,
  },
  featuredGhost: {
    position: 'absolute', right: -40, bottom: -40,
    opacity: 0.06, zIndex: 0,
  },

  // Grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.base },
  card: {
    width: '47%',
    backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.xl,
    padding: Spacing.lg, gap: 10, minHeight: 240,
    justifyContent: 'space-between', ...Shadows.card,
  },
  cardStagger: { marginTop: Spacing.xl },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardIcon: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  cardDuration: { fontFamily: 'Inter_600SemiBold', fontSize: 11, color: Colors.onSurfaceVariant, textTransform: 'uppercase' },
  cardTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 16, color: Colors.onSurface, lineHeight: 22 },
  cardDesc: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.onSurfaceVariant, lineHeight: 19, flex: 1 },
  startBtn: {
    borderWidth: 2, borderColor: Colors.primary,
    paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12,
    alignItems: 'center',
  },
  startBtnText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 14, color: Colors.primary },

  // Tip banner
  tipBanner: {
    backgroundColor: Colors.surfaceContainerHigh, borderRadius: Radius.xl,
    padding: Spacing.xl, flexDirection: 'row', gap: Spacing.base,
    overflow: 'hidden', position: 'relative',
  },
  tipAccent: { width: 6, borderRadius: 3, backgroundColor: Colors.primary },
  tipTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 18, color: Colors.onSurface, marginBottom: 8 },
  tipBody: {
    fontFamily: 'Inter_400Regular', fontSize: 14,
    color: Colors.onSurfaceVariant, lineHeight: 21, fontStyle: 'italic',
  },
  tipGhost: {
    position: 'absolute', right: -30, bottom: -30,
    opacity: 0.07,
  },
});
