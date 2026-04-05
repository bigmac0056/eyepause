import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import PrimaryButton from './PrimaryButton';

interface Props {
  visible: boolean;
  minutesSinceLastBreak: number;
  breaksToday: number;
  onTakeBreak: () => void;
  onSnooze: () => void;
  onStartExercise: () => void;
  onDismiss: () => void;
}

const { width } = Dimensions.get('window');

export default function BreakReminderModal({
  visible,
  minutesSinceLastBreak,
  breaksToday,
  onTakeBreak,
  onSnooze,
  onStartExercise,
  onDismiss,
}: Props) {
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 16 }),
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.85);
      opacity.setValue(0);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <Animated.View style={[styles.card, { opacity, transform: [{ scale }] }]}>
          {/* Breathing eye icon */}
          <View style={styles.iconOuter}>
            <View style={styles.iconMid}>
              <View style={styles.iconInner}>
                <Ionicons name="eye-outline" size={52} color={Colors.primary} />
              </View>
            </View>
          </View>

          <Text style={styles.title}>Time for a break!</Text>
          <Text style={styles.body}>
            You've been on screen for{' '}
            <Text style={styles.accent}>{minutesSinceLastBreak} min</Text>.{'\n'}
            Rest your eyes for{' '}
            <Text style={styles.accentGreen}>20 seconds</Text>.
          </Text>

          <View style={styles.chips}>
            <View style={styles.chip}>
              <Ionicons name="timer-outline" size={14} color={Colors.tertiary} />
              <Text style={styles.chipText}>Elapsed: {minutesSinceLastBreak}m</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="checkmark-circle-outline" size={14} color={Colors.secondary} />
              <Text style={styles.chipText}>{breaksToday} breaks today</Text>
            </View>
          </View>

          <PrimaryButton label="Take a Break" onPress={onTakeBreak} />

          <View style={styles.secondaryRow}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={onStartExercise} activeOpacity={0.8}>
              <Text style={styles.secondaryBtnText}>Start Exercise</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.secondaryBtn, styles.ghostBtn]} onPress={onSnooze} activeOpacity={0.8}>
              <Text style={styles.ghostBtnText}>Snooze 10m</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: `${Colors.surfaceDim}CC`,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.xl,
    padding: Spacing['2xl'],
    alignItems: 'center',
    gap: Spacing.lg,
    ...Shadows.float,
  },
  iconOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: `${Colors.secondaryFixed}4D`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconMid: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: `${Colors.primaryFixedDim}66`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 28,
    color: Colors.onSurface,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  accent: {
    fontFamily: 'Inter_600SemiBold',
    color: Colors.primary,
  },
  accentGreen: {
    fontFamily: 'Inter_600SemiBold',
    color: Colors.secondary,
  },
  chips: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.surfaceContainerLow,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: `${Colors.outlineVariant}26`,
  },
  chipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.secondaryFixed,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.onSecondaryFixedVariant,
  },
  ghostBtn: {
    backgroundColor: Colors.transparent,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  ghostBtnText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: Colors.onSurfaceVariant,
  },
});
