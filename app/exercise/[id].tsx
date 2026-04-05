import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Animated, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Shadows } from '../../src/theme';
import { EXERCISES } from '../../src/data/exercises';
import { ProgressService } from '../../src/services/ProgressService';
import { ExerciseSession, ExerciseStep } from '../../src/types';

const { width } = Dimensions.get('window');

type Phase = 'ready' | 'active' | 'done';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function formatTime(secs: number) {
  return `${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`;
}

export default function ExerciseSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercise = EXERCISES.find((e) => e.id === id);

  const [phase, setPhase] = useState<Phase>('ready');
  const [stepIndex, setStepIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const completionScale = useRef(new Animated.Value(0)).current;

  // Breathing pulse for active state
  const startPulse = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, [pulseAnim]);

  const stopPulse = useCallback(() => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  }, [pulseAnim]);

  const goToStep = useCallback((idx: number) => {
    if (!exercise) return;
    if (idx >= exercise.steps.length) {
      // Done
      setPhase('done');
      stopPulse();
      Animated.spring(completionScale, { toValue: 1, useNativeDriver: true, damping: 14 }).start();
      return;
    }
    setStepIndex(idx);
    setTimeLeft(exercise.steps[idx].durationSeconds);
  }, [exercise, stopPulse, completionScale]);

  const startExercise = useCallback(() => {
    if (!exercise) return;
    setPhase('active');
    startTimeRef.current = Date.now();
    goToStep(0);
    startPulse();
  }, [exercise, goToStep, startPulse]);

  // Countdown timer
  useEffect(() => {
    if (phase !== 'active') return;

    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStepIndex((idx) => {
            const next = idx + 1;
            if (exercise && next < exercise.steps.length) {
              setTimeLeft(exercise.steps[next].durationSeconds);
              return next;
            } else {
              clearInterval(timerRef.current!);
              setPhase('done');
              stopPulse();
              Animated.spring(completionScale, { toValue: 1, useNativeDriver: true, damping: 14 }).start();
              return idx;
            }
          });
          return 0;
        }
        return t - 1;
      });
      setTotalElapsed((e) => e + 1);
    }, 1000);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, exercise, stopPulse, completionScale]);

  const handleComplete = async () => {
    if (!exercise) return;
    const session: ExerciseSession = {
      id: `${exercise.id}-${Date.now()}`,
      exerciseId: exercise.id,
      startedAt: new Date(startTimeRef.current || Date.now()).toISOString(),
      completedAt: new Date().toISOString(),
      durationSeconds: totalElapsed,
      completed: true,
    };
    await ProgressService.recordSession(session);
    router.back();
  };

  const handleSkip = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!exercise) { router.back(); return; }
    const session: ExerciseSession = {
      id: `${exercise.id}-${Date.now()}`,
      exerciseId: exercise.id,
      startedAt: new Date(startTimeRef.current || Date.now()).toISOString(),
      completedAt: new Date().toISOString(),
      durationSeconds: totalElapsed,
      completed: false,
    };
    await ProgressService.recordSession(session);
    router.back();
  };

  if (!exercise) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.errorText}>Exercise not found.</Text>
        <TouchableOpacity onPress={() => router.back()}><Text style={styles.backText}>← Go back</Text></TouchableOpacity>
      </SafeAreaView>
    );
  }

  const currentStep: ExerciseStep | undefined = exercise.steps[stepIndex];
  const stepProgress = currentStep ? 1 - timeLeft / currentStep.durationSeconds : 0;

  return (
    <SafeAreaView style={styles.safe}>
      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={handleSkip} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={Colors.onSurfaceVariant} />
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>{exercise.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* ── Phase: Ready ── */}
        {phase === 'ready' && (
          <View style={styles.readyContainer}>
            <View style={styles.readyIconOuter}>
              <View style={styles.readyIconMid}>
                <View style={styles.readyIconInner}>
                  <Ionicons name={exercise.icon as any} size={60} color={Colors.primary} />
                </View>
              </View>
            </View>

            <Text style={styles.readyTitle}>{exercise.title}</Text>
            <Text style={styles.readyDesc}>{exercise.fullDescription}</Text>

            <View style={styles.metaRow}>
              <View style={styles.metaChip}>
                <Ionicons name="timer-outline" size={14} color={Colors.primary} />
                <Text style={styles.metaChipText}>{Math.round(exercise.durationSeconds / 60)} min</Text>
              </View>
              <View style={styles.metaChip}>
                <Ionicons name="list-outline" size={14} color={Colors.primary} />
                <Text style={styles.metaChipText}>{exercise.steps.length} steps</Text>
              </View>
              <View style={styles.metaChip}>
                <Ionicons name="heart-outline" size={14} color={Colors.primary} />
                <Text style={styles.metaChipText}>{exercise.category}</Text>
              </View>
            </View>

            {/* Steps preview */}
            <View style={styles.stepsPreview}>
              <Text style={styles.stepsPreviewTitle}>What you'll do</Text>
              {exercise.steps.map((step, i) => (
                <View key={i} style={styles.stepPreviewRow}>
                  <View style={styles.stepNum}><Text style={styles.stepNumText}>{i + 1}</Text></View>
                  <Text style={styles.stepPreviewText}>{step.instruction}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.startBtn} onPress={startExercise} activeOpacity={0.88}>
              <Ionicons name="play" size={20} color={Colors.onPrimary} />
              <Text style={styles.startBtnText}>Begin Exercise</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Phase: Active ── */}
        {phase === 'active' && currentStep && (
          <View style={styles.activeContainer}>
            {/* Timer ring */}
            <View style={styles.timerArea}>
              <Animated.View style={[styles.timerOuter, { transform: [{ scale: pulseAnim }] }]}>
                <View style={styles.timerMid}>
                  <View style={styles.timerInner}>
                    <Text style={styles.timerLabel}>RELAX YOUR EYES</Text>
                    <Text style={styles.timerValue}>{formatTime(timeLeft)}</Text>
                    <View style={styles.focusRow}>
                      <Ionicons name="eye-outline" size={14} color={Colors.secondary} />
                      <Text style={styles.focusText}>In focus</Text>
                    </View>
                  </View>
                </View>
              </Animated.View>

              {/* Floating decorators */}
              <View style={styles.decorator1}>
                <Ionicons name="bulb-outline" size={20} color={Colors.tertiary} />
              </View>
            </View>

            {/* Step indicator */}
            <View style={styles.stepIndicator}>
              {exercise.steps.map((_, i) => (
                <View
                  key={i}
                  style={[styles.stepDot, i === stepIndex && styles.stepDotActive, i < stepIndex && styles.stepDotDone]}
                />
              ))}
            </View>

            {/* Current step instruction */}
            <View style={styles.instructionCard}>
              <View style={styles.instructionIconBox}>
                <Ionicons name="scan-outline" size={22} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.instructionLabel}>Step {stepIndex + 1} of {exercise.steps.length}</Text>
                <Text style={styles.instructionText}>{currentStep.instruction}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.skipStepBtn} onPress={() => goToStep(stepIndex + 1)} activeOpacity={0.8}>
              <Text style={styles.skipStepText}>Skip step →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Phase: Done ── */}
        {phase === 'done' && (
          <Animated.View style={[styles.doneContainer, { transform: [{ scale: completionScale }] }]}>
            <View style={styles.doneIconWrap}>
              <Ionicons name="checkmark-circle" size={64} color={Colors.secondary} />
            </View>
            <Text style={styles.doneTitle}>Excellent!</Text>
            <Text style={styles.doneBody}>
              Eye strain relieved. You've completed{' '}
              <Text style={{ color: Colors.primary, fontFamily: 'Inter_600SemiBold' }}>
                {exercise.title}
              </Text>
              . Your eyes thank you. ✨
            </Text>
            <View style={styles.doneStats}>
              <View style={styles.doneStat}>
                <Text style={styles.doneStatValue}>{formatTime(totalElapsed)}</Text>
                <Text style={styles.doneStatLabel}>Duration</Text>
              </View>
              <View style={styles.doneStatDivider} />
              <View style={styles.doneStat}>
                <Text style={styles.doneStatValue}>{exercise.steps.length}</Text>
                <Text style={styles.doneStatLabel}>Steps done</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.doneBtn} onPress={handleComplete} activeOpacity={0.88}>
              <Text style={styles.doneBtnText}>Save & Go back</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: `${Colors.outlineVariant}20`,
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.surfaceContainerLow, alignItems: 'center', justifyContent: 'center' },
  topTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 16, color: Colors.primary, flex: 1, textAlign: 'center' },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingBottom: 60 },
  errorText: { fontFamily: 'Inter_500Medium', fontSize: 16, color: Colors.error, padding: 32, textAlign: 'center' },
  backText: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.primary, textAlign: 'center' },

  // Ready state
  readyContainer: { paddingTop: Spacing['2xl'], alignItems: 'center', gap: Spacing.xl },
  readyIconOuter: { width: 180, height: 180, borderRadius: 90, backgroundColor: `${Colors.secondaryFixed}40`, alignItems: 'center', justifyContent: 'center' },
  readyIconMid: { width: 148, height: 148, borderRadius: 74, backgroundColor: `${Colors.primaryFixedDim}50`, alignItems: 'center', justifyContent: 'center' },
  readyIconInner: { width: 116, height: 116, borderRadius: 58, backgroundColor: Colors.surfaceContainerLowest, alignItems: 'center', justifyContent: 'center', ...Shadows.card },
  readyTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 30, color: Colors.primary, textAlign: 'center', letterSpacing: -0.6 },
  readyDesc: { fontFamily: 'Inter_400Regular', fontSize: 16, color: Colors.onSurfaceVariant, textAlign: 'center', lineHeight: 24, maxWidth: 320 },
  metaRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.surfaceContainerLow, paddingHorizontal: 12, paddingVertical: 7, borderRadius: Radius.full },
  metaChipText: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.onSurfaceVariant },
  stepsPreview: { width: '100%', backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.DEFAULT, padding: Spacing.lg, gap: Spacing.md },
  stepsPreviewTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 16, color: Colors.onSurface, marginBottom: 4 },
  stepPreviewRow: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNumText: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: Colors.onPrimary },
  stepPreviewText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.onSurfaceVariant, flex: 1, lineHeight: 21 },
  startBtn: { width: '100%', backgroundColor: Colors.primary, borderRadius: 18, paddingVertical: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, ...Shadows.float },
  startBtnText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 17, color: Colors.onPrimary },

  // Active state
  activeContainer: { paddingTop: Spacing.xl, alignItems: 'center', gap: Spacing.xl },
  timerArea: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  timerOuter: { width: width * 0.75, height: width * 0.75, maxWidth: 300, maxHeight: 300, borderRadius: 9999, backgroundColor: `${Colors.secondaryFixed}30`, alignItems: 'center', justifyContent: 'center' },
  timerMid: { width: '85%', height: '85%', borderRadius: 9999, backgroundColor: `${Colors.primaryFixedDim}40`, alignItems: 'center', justifyContent: 'center' },
  timerInner: { width: '88%', height: '88%', borderRadius: 9999, backgroundColor: `${Colors.surfaceContainerLowest}66`, alignItems: 'center', justifyContent: 'center', gap: 6, ...Shadows.card },
  timerLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 11, letterSpacing: 2, color: `${Colors.primary}99`, textTransform: 'uppercase' },
  timerValue: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 64, color: Colors.primary, letterSpacing: -2, lineHeight: 74 },
  focusRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  focusText: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.secondary },
  decorator1: { position: 'absolute', top: -8, right: -8, width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.tertiaryFixed, alignItems: 'center', justifyContent: 'center', ...Shadows.card },

  stepIndicator: { flexDirection: 'row', gap: 8 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.outlineVariant },
  stepDotActive: { backgroundColor: Colors.primary, width: 24 },
  stepDotDone: { backgroundColor: Colors.secondary },

  instructionCard: { width: '100%', backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.DEFAULT, padding: Spacing.lg, flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start' },
  instructionIconBox: { width: 44, height: 44, borderRadius: 22, backgroundColor: `${Colors.primaryContainer}1A`, alignItems: 'center', justifyContent: 'center' },
  instructionLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: Colors.onSurfaceVariant, marginBottom: 4 },
  instructionText: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.onSurface, lineHeight: 22 },
  skipStepBtn: { paddingVertical: 10 },
  skipStepText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.onSurfaceVariant },

  // Done state
  doneContainer: { flex: 1, paddingTop: Spacing['4xl'], alignItems: 'center', gap: Spacing.xl },
  doneIconWrap: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.secondaryFixed, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 36, color: Colors.primary, letterSpacing: -1 },
  doneBody: { fontFamily: 'Inter_400Regular', fontSize: 16, color: Colors.onSurfaceVariant, textAlign: 'center', lineHeight: 24, maxWidth: 300 },
  doneStats: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.DEFAULT, paddingVertical: Spacing.lg },
  doneStat: { flex: 1, alignItems: 'center', gap: 4 },
  doneStatValue: { fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 28, color: Colors.primary, letterSpacing: -0.5 },
  doneStatLabel: { fontFamily: 'Inter_400Regular', fontSize: 13, color: Colors.onSurfaceVariant },
  doneStatDivider: { width: 1, height: 40, backgroundColor: Colors.outlineVariant },
  doneBtn: { width: '100%', backgroundColor: Colors.secondary, borderRadius: 18, paddingVertical: 18, alignItems: 'center', ...Shadows.card },
  doneBtnText: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 17, color: Colors.onSecondary },
});
