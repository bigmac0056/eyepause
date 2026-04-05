import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Shadows } from '../../src/theme';
import { SettingsService } from '../../src/services/SettingsService';
import PrimaryButton from '../../src/components/PrimaryButton';
import { UserSettings } from '../../src/types';

const { width, height } = Dimensions.get('window');

type Goal = UserSettings['goalType'];

const GOALS: { id: Goal; label: string; icon: keyof typeof Ionicons.glyphMap; desc: string }[] = [
  { id: 'reduce_strain', label: 'Reduce Eye Strain', icon: 'eye-outline', desc: 'Take regular breaks to relieve tension' },
  { id: 'build_habits', label: 'Build Healthy Habits', icon: 'repeat-outline', desc: 'Consistent daily routines for my eyes' },
  { id: 'protect_vision', label: 'Protect My Vision', icon: 'shield-checkmark-outline', desc: 'Long-term prevention of myopia worsening' },
];

const FEATURES = [
  { icon: 'eye-off-outline' as const, title: 'Reduce Eye Strain', desc: 'Smart break reminders help you pause at exactly the right time.' },
  { icon: 'body-outline' as const, title: 'Do Simple Exercises', desc: 'Short, effective sets to relax your eye muscles in minutes.' },
  { icon: 'analytics-outline' as const, title: 'Track Your Progress', desc: 'Clear daily stats for your digital balance.' },
];

export default function Onboarding() {
  const [step, setStep] = useState(0); // 0=intro 1=goal 2=setup
  const [selectedGoal, setSelectedGoal] = useState<Goal>('build_habits');
  const [screenTimeHours, setScreenTimeHours] = useState(4);
  const [breakInterval, setBreakInterval] = useState(40);
  const [notifications, setNotifications] = useState(true);

  const handleStart = async () => {
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    // Final step – save settings
    await SettingsService.save({
      onboardingComplete: true,
      goalType: selectedGoal,
      estimatedDailyScreenTimeHours: screenTimeHours,
      breakIntervalMinutes: breakInterval,
      notificationsEnabled: notifications,
    });
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Step dots */}
      <View style={styles.dotsRow}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {step === 0 && <IntroStep features={FEATURES} />}
        {step === 1 && (
          <GoalStep goals={GOALS} selected={selectedGoal} onSelect={setSelectedGoal} />
        )}
        {step === 2 && (
          <SetupStep
            screenTimeHours={screenTimeHours}
            setScreenTimeHours={setScreenTimeHours}
            breakInterval={breakInterval}
            setBreakInterval={setBreakInterval}
            notifications={notifications}
            setNotifications={setNotifications}
          />
        )}
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          label={step < 2 ? 'Continue' : 'Get Started'}
          onPress={handleStart}
        />
        {step === 0 && (
          <Text style={styles.legalText}>By continuing, you agree to our Terms of Use</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

// ── Step 0: Intro ─────────────────────────────────────────────────────────────
function IntroStep({ features }: { features: typeof FEATURES }) {
  return (
    <View style={styles.stepContainer}>
      {/* Hero image area */}
      <View style={styles.heroCard}>
        <View style={styles.heroInner}>
          <Ionicons name="eye-outline" size={72} color={Colors.primary} />
        </View>
        {/* Floating badge */}
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeNumber}>20</Text>
          <Text style={styles.heroBadgeLabel}>MIN</Text>
        </View>
      </View>

      <Text style={styles.introTitle}>Look after your vision — effortlessly.</Text>

      <View style={styles.featureList}>
        {features.map((f) => (
          <View key={f.title} style={styles.featureItem}>
            <View style={styles.featureIcon}>
              <Ionicons name={f.icon} size={22} color={Colors.onSecondaryFixedVariant} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// ── Step 1: Goal Selection ────────────────────────────────────────────────────
function GoalStep({ goals, selected, onSelect }: {
  goals: typeof GOALS; selected: Goal; onSelect: (g: Goal) => void;
}) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>What's your main goal?</Text>
      <Text style={styles.stepSubtitle}>Choose what matters most to you right now.</Text>
      <View style={{ gap: Spacing.md, marginTop: Spacing.xl }}>
        {goals.map((g) => (
          <TouchableOpacity
            key={g.id}
            onPress={() => onSelect(g.id)}
            activeOpacity={0.8}
            style={[styles.goalCard, selected === g.id && styles.goalCardActive]}
          >
            <View style={[styles.goalIcon, selected === g.id && styles.goalIconActive]}>
              <Ionicons name={g.icon} size={22} color={selected === g.id ? Colors.primary : Colors.onSurfaceVariant} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.goalTitle, selected === g.id && styles.goalTitleActive]}>{g.label}</Text>
              <Text style={styles.goalDesc}>{g.desc}</Text>
            </View>
            {selected === g.id && (
              <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ── Step 2: Quick Setup ───────────────────────────────────────────────────────
function SetupStep({ screenTimeHours, setScreenTimeHours, breakInterval, setBreakInterval, notifications, setNotifications }: {
  screenTimeHours: number; setScreenTimeHours: (v: number) => void;
  breakInterval: number; setBreakInterval: (v: number) => void;
  notifications: boolean; setNotifications: (v: boolean) => void;
}) {
  return (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Quick setup</Text>
      <Text style={styles.stepSubtitle}>Customize EyePause in 30 seconds.</Text>

      <View style={{ gap: Spacing.base, marginTop: Spacing.xl }}>
        {/* Screen time */}
        <View style={styles.settingCard}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Estimated daily screen time</Text>
            <Text style={styles.settingValue}>{screenTimeHours}h</Text>
          </View>
          <View style={styles.segRow}>
            {[2, 4, 6, 8, 10].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.seg, screenTimeHours === v && styles.segActive]}
                onPress={() => setScreenTimeHours(v)}
              >
                <Text style={[styles.segText, screenTimeHours === v && styles.segTextActive]}>{v}h</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Break interval */}
        <View style={styles.settingCard}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Break reminder every</Text>
            <Text style={styles.settingValue}>{breakInterval}m</Text>
          </View>
          <View style={styles.segRow}>
            {[20, 30, 40, 60].map((v) => (
              <TouchableOpacity
                key={v}
                style={[styles.seg, breakInterval === v && styles.segActive]}
                onPress={() => setBreakInterval(v)}
              >
                <Text style={[styles.segText, breakInterval === v && styles.segTextActive]}>{v}m</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notifications */}
        <TouchableOpacity
          style={[styles.settingCard, styles.toggleCard]}
          onPress={() => setNotifications(!notifications)}
          activeOpacity={0.85}
        >
          <View>
            <Text style={styles.settingLabel}>Enable break reminders</Text>
            <Text style={styles.settingHint}>We'll remind you at your chosen interval</Text>
          </View>
          <View style={[styles.toggle, notifications && styles.toggleOn]}>
            <View style={[styles.toggleThumb, notifications && styles.toggleThumbOn]} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  dotsRow: {
    flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: Spacing.xl,
  },
  dot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.outlineVariant,
  },
  dotActive: { backgroundColor: Colors.primary, width: 24 },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingBottom: 160 },
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: Spacing.xl, paddingBottom: Spacing['3xl'], paddingTop: Spacing.lg,
    backgroundColor: `${Colors.surface}F5`,
    gap: Spacing.sm,
  },
  legalText: {
    textAlign: 'center', color: Colors.outline,
    fontFamily: 'Inter_500Medium', fontSize: 11,
  },
  stepContainer: { paddingTop: Spacing['2xl'], gap: Spacing.base },

  // Intro
  heroCard: {
    aspectRatio: 4 / 3,
    backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.xl,
    marginBottom: Spacing.xl, alignItems: 'center', justifyContent: 'center',
    ...Shadows.card,
  },
  heroInner: {
    width: 120, height: 120, backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: 60, alignItems: 'center', justifyContent: 'center', ...Shadows.card,
  },
  heroBadge: {
    position: 'absolute', bottom: -16, right: 24,
    backgroundColor: Colors.surfaceContainerLowest, borderRadius: Radius.DEFAULT,
    padding: Spacing.base, alignItems: 'center', ...Shadows.card,
    borderWidth: 1, borderColor: `${Colors.outlineVariant}1A`,
  },
  heroBadgeNumber: {
    fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 28, color: Colors.tertiary,
  },
  heroBadgeLabel: {
    fontFamily: 'Inter_600SemiBold', fontSize: 10, letterSpacing: 1.5,
    color: Colors.onSurfaceVariant, textTransform: 'uppercase',
  },
  introTitle: {
    fontFamily: 'PlusJakartaSans_700Bold', fontSize: 28, color: Colors.onSurface,
    textAlign: 'center', letterSpacing: -0.5, marginTop: Spacing.xl + 8, lineHeight: 36,
  },
  featureList: { gap: Spacing.sm, marginTop: Spacing.md },
  featureItem: {
    flexDirection: 'row', gap: Spacing.base, alignItems: 'center',
    backgroundColor: Colors.surfaceContainerLow, padding: Spacing.lg, borderRadius: Radius.DEFAULT,
  },
  featureIcon: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.secondaryFixed, alignItems: 'center', justifyContent: 'center',
  },
  featureText: { flex: 1 },
  featureTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 15, color: Colors.onSurface },
  featureDesc: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.onSurfaceVariant, marginTop: 2, lineHeight: 19 },

  // Goal
  stepTitle: {
    fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 30, color: Colors.onSurface, letterSpacing: -0.6,
  },
  stepSubtitle: {
    fontFamily: 'Inter_400Regular', fontSize: 16, color: Colors.onSurfaceVariant, lineHeight: 24,
  },
  goalCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.base,
    backgroundColor: Colors.surfaceContainerLow, padding: Spacing.lg, borderRadius: Radius.DEFAULT,
    borderWidth: 2, borderColor: Colors.transparent,
  },
  goalCardActive: { borderColor: Colors.primary, backgroundColor: Colors.surfaceContainerLowest },
  goalIcon: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: Colors.surfaceContainer, alignItems: 'center', justifyContent: 'center',
  },
  goalIconActive: { backgroundColor: Colors.secondaryFixed },
  goalTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.onSurface },
  goalTitleActive: { color: Colors.primary },
  goalDesc: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.onSurfaceVariant, marginTop: 2 },

  // Setup
  settingCard: {
    backgroundColor: Colors.surfaceContainerLowest, borderRadius: Radius.DEFAULT,
    padding: Spacing.lg, ...Shadows.card, gap: Spacing.md,
    borderWidth: 1, borderColor: `${Colors.outlineVariant}1A`,
  },
  toggleCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  settingLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.onSurface },
  settingHint: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  settingValue: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 16, color: Colors.primary },
  segRow: { flexDirection: 'row', gap: 6 },
  seg: {
    flex: 1, paddingVertical: 8, borderRadius: 10,
    backgroundColor: Colors.surfaceContainerLow, alignItems: 'center',
  },
  segActive: { backgroundColor: Colors.secondaryFixed },
  segText: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.onSurfaceVariant },
  segTextActive: { color: Colors.onSecondaryFixedVariant, fontFamily: 'Inter_600SemiBold' },
  toggle: {
    width: 48, height: 28, borderRadius: 14, backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center', paddingHorizontal: 3,
  },
  toggleOn: { backgroundColor: Colors.primary },
  toggleThumb: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.surfaceContainerLowest,
  },
  toggleThumbOn: { transform: [{ translateX: 20 }] },
});
