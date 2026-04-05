import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Colors, Spacing, Radius, Shadows } from '../../src/theme';
import { SettingsService } from '../../src/services/SettingsService';
import { ProgressService } from '../../src/services/ProgressService';
import { UserSettings } from '../../src/types';

type Intensity = UserSettings['reminderIntensity'];

const INTENSITY_OPTIONS: { value: Intensity; label: string }[] = [
  { value: 'gentle', label: 'Gentle' },
  { value: 'standard', label: 'Standard' },
  { value: 'persistent', label: 'Persistent' },
];

export default function SettingsScreen() {
  const [settings, setSettings] = useState<UserSettings | null>(null);

  const load = useCallback(async () => {
    const s = await SettingsService.load();
    setSettings(s);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const update = async (partial: Partial<UserSettings>) => {
    if (!settings) return;
    const updated = await SettingsService.save(partial);
    setSettings(updated);
  };

  const handleReset = () => {
    Alert.alert(
      'Reset all progress?',
      'This will clear your streak, sessions, and badges. Settings will be kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset', style: 'destructive',
          onPress: async () => {
            await ProgressService.resetAll();
            Alert.alert('Done', 'Your progress has been reset.');
          },
        },
      ]
    );
  };

  if (!settings) return <View style={styles.safe} />;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Settings</Text>

        {/* ── Notifications & Mode ── */}
        <Section icon="notifications-outline" label="Notifications & Mode">
          <SettingRow
            label="Break reminders"
            right={
              <Toggle value={settings.notificationsEnabled} onChange={(v) => update({ notificationsEnabled: v })} />
            }
          />
          <Divider />
          <SettingRow
            label="Bedtime calm mode"
            right={
              <Toggle value={settings.bedtimeCalmModeEnabled} onChange={(v) => update({ bedtimeCalmModeEnabled: v })} />
            }
          />
        </Section>

        {/* ── Break Parameters ── */}
        <Section icon="timer-outline" label="Break parameters">
          <View style={styles.sliderCard}>
            <View style={styles.sliderRow}>
              <Text style={styles.sliderLabel}>Break interval</Text>
              <Text style={styles.sliderValue}>{settings.breakIntervalMinutes} min</Text>
            </View>
            <View style={styles.segRow}>
              {[20, 30, 40, 60, 90].map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.seg, settings.breakIntervalMinutes === v && styles.segActive]}
                  onPress={() => update({ breakIntervalMinutes: v })}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.segText, settings.breakIntervalMinutes === v && styles.segTextActive]}>
                    {v}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <Divider />
          <View style={styles.sliderCard}>
            <View style={styles.sliderRow}>
              <Text style={styles.sliderLabel}>Daily screen time limit</Text>
              <Text style={styles.sliderValue}>{settings.dailyScreenTimeLimitHours}h</Text>
            </View>
            <View style={styles.segRow}>
              {[2, 3, 4, 5, 6, 8].map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[styles.seg, settings.dailyScreenTimeLimitHours === v && styles.segActive]}
                  onPress={() => update({ dailyScreenTimeLimitHours: v })}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.segText, settings.dailyScreenTimeLimitHours === v && styles.segTextActive]}>
                    {v}h
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Section>

        {/* ── Reminder Intensity ── */}
        <Section icon="pulse-outline" label="Reminder intensity">
          <View style={styles.intensityRow}>
            {INTENSITY_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.intSeg, settings.reminderIntensity === opt.value && styles.intSegActive]}
                onPress={() => update({ reminderIntensity: opt.value })}
                activeOpacity={0.8}
              >
                <Text style={[styles.intSegText, settings.reminderIntensity === opt.value && styles.intSegTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Section>

        {/* ── Info card ── */}
        <View style={styles.infoCard}>
          <View style={{ zIndex: 1 }}>
            <Text style={styles.infoTitle}>Eye care is self-care</Text>
            <Text style={styles.infoBody}>
              Regular breaks reduce eye muscle tension by up to 30%. Your future self will thank you.
            </Text>
          </View>
          <Ionicons name="eye" size={120} color={Colors.onPrimary} style={styles.infoGhost} />
        </View>

        {/* ── Danger zone ── */}
        <Section icon="warning-outline" label="Data">
          <TouchableOpacity style={styles.resetRow} onPress={handleReset} activeOpacity={0.8}>
            <Ionicons name="trash-outline" size={18} color={Colors.error} />
            <Text style={styles.resetText}>Reset all progress</Text>
          </TouchableOpacity>
        </Section>

        {/* ── Version ── */}
        <Text style={styles.version}>EyePause v1.0.0 · MVP</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function Section({ icon, label, children }: { icon: keyof typeof Ionicons.glyphMap; label: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={16} color={Colors.primary} />
        <Text style={styles.sectionLabel}>{label}</Text>
      </View>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function SettingRow({ label, right }: { label: string; right: React.ReactNode }) {
  return (
    <View style={styles.settingRow}>
      <Text style={styles.settingLabel}>{label}</Text>
      {right}
    </View>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <TouchableOpacity
      onPress={() => onChange(!value)}
      activeOpacity={0.85}
      style={[styles.toggle, value && styles.toggleOn]}
    >
      <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
    </TouchableOpacity>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, paddingBottom: 120, gap: Spacing.xl },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 38,
    color: Colors.onSurface, letterSpacing: -1,
  },
  section: { gap: Spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 },
  sectionLabel: {
    fontFamily: 'Inter_600SemiBold', fontSize: 12, letterSpacing: 1,
    color: Colors.onSurfaceVariant, textTransform: 'uppercase',
  },
  sectionCard: {
    backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.DEFAULT, overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  settingLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.onSurface },
  divider: { height: 1, backgroundColor: `${Colors.outlineVariant}26`, marginHorizontal: Spacing.lg },

  sliderCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.lg, gap: 12,
  },
  sliderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sliderLabel: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.onSurface },
  sliderValue: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 15, color: Colors.primary },
  segRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  seg: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: Radius.full, backgroundColor: Colors.surfaceContainerLow,
  },
  segActive: { backgroundColor: Colors.secondaryFixed },
  segText: { fontFamily: 'Inter_500Medium', fontSize: 13, color: Colors.onSurfaceVariant },
  segTextActive: { fontFamily: 'Inter_600SemiBold', color: Colors.onSecondaryFixedVariant },

  intensityRow: {
    flexDirection: 'row', padding: 6, gap: 4,
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.DEFAULT,
  },
  intSeg: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: Radius.full },
  intSegActive: { backgroundColor: Colors.secondaryFixed },
  intSegText: { fontFamily: 'Inter_500Medium', fontSize: 14, color: Colors.onSurfaceVariant },
  intSegTextActive: { fontFamily: 'Inter_600SemiBold', color: Colors.onSecondaryFixedVariant },

  toggle: {
    width: 48, height: 28, borderRadius: 14,
    backgroundColor: Colors.surfaceVariant, justifyContent: 'center', paddingHorizontal: 3,
  },
  toggleOn: { backgroundColor: Colors.primary },
  toggleThumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.surfaceContainerLowest },
  toggleThumbOn: { transform: [{ translateX: 20 }] },

  infoCard: {
    backgroundColor: Colors.primary, borderRadius: Radius.xl,
    padding: Spacing.xl, overflow: 'hidden', position: 'relative',
  },
  infoTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 20, color: Colors.onPrimary, marginBottom: 8 },
  infoBody: { fontFamily: 'Inter_400Regular', fontSize: 14, color: `${Colors.onPrimary}CC`, lineHeight: 21, maxWidth: 220 },
  infoGhost: { position: 'absolute', right: -30, bottom: -20, opacity: 0.1 },

  resetRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: Spacing.lg, backgroundColor: Colors.surfaceContainerLowest,
  },
  resetText: { fontFamily: 'Inter_500Medium', fontSize: 15, color: Colors.error },

  version: {
    textAlign: 'center', fontFamily: 'Inter_400Regular',
    fontSize: 12, color: Colors.outline, marginTop: -Spacing.md,
  },
});
