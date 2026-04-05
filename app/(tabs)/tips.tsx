import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Shadows } from '../../src/theme';
import { TIPS } from '../../src/data/tips';
import { TipCard } from '../../src/types';

export default function TipsScreen() {
  const [featured, side, ...rest] = TIPS;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Editorial Header ── */}
        <View style={styles.header}>
          <Text style={styles.overline}>Eye Health</Text>
          <Text style={styles.title}>Tips & Wellness</Text>
          <Text style={styles.subtitle}>
            Small habits make a big difference. Follow these simple guidelines to
            keep your vision clear and comfortable.
          </Text>
        </View>

        {/* ── Featured large card ── */}
        <View style={[styles.featuredCard, { backgroundColor: featured.bgColor }]}>
          <View style={[styles.featuredIconBox]}>
            <Ionicons name={featured.icon as any} size={28} color={featured.accentColor} />
          </View>
          <Text style={styles.featuredTitle}>{featured.title}</Text>
          <Text style={styles.featuredBody}>{featured.body}</Text>
          <Ionicons name="timer-outline" size={150} color={Colors.primary} style={styles.featuredGhost} />
        </View>

        {/* ── Side card ── */}
        <View style={[styles.sideCard]}>
          <View>
            <View style={styles.sideIconWrap}>
              <Ionicons name={side.icon as any} size={32} color={Colors.primary} />
              <View style={styles.sideBadge}>
                <Text style={styles.sideBadgeText}>30–40 cm</Text>
              </View>
            </View>
          </View>
          <Text style={styles.sideTitle}>{side.title}</Text>
          <Text style={styles.sideBody}>{side.body}</Text>
        </View>

        {/* ── Remaining cards ── */}
        {rest.map((tip) => <TipRow key={tip.id} tip={tip} />)}

        {/* ── Night card ── */}
        <View style={styles.nightCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.nightOverline}>Evening ritual</Text>
            <Text style={styles.nightTitle}>Avoid screens 1 h before sleep</Text>
            <Text style={styles.nightBody}>
              Blue light suppresses melatonin. Put down your devices early for
              deeper, higher-quality sleep and full retinal recovery.
            </Text>
          </View>
          <View style={styles.nightIconBox}>
            <Ionicons name="moon" size={48} color={Colors.primaryFixedDim} />
          </View>
          <View style={styles.nightGlow} />
        </View>

        {/* ── Quick tips row ── */}
        <Text style={styles.sectionTitle}>Quick reminders</Text>
        <View style={styles.quickGrid}>
          {[
            { icon: 'sunny-outline', title: 'Lighting', body: 'Never work in complete darkness. Use ambient background light.' },
            { icon: 'water-outline', title: 'Hydration', body: 'Blink fully when reading to prevent dry eyes.' },
            { icon: 'text-outline', title: 'Font size', body: "Increase text size so you don't need to squint." },
          ].map((q) => (
            <View key={q.title} style={styles.quickCard}>
              <Ionicons name={q.icon as any} size={22} color={Colors.tertiary} style={{ marginBottom: 6 }} />
              <Text style={styles.quickTitle}>{q.title}</Text>
              <Text style={styles.quickBody}>{q.body}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TipRow({ tip }: { tip: TipCard }) {
  return (
    <View style={styles.tipRow}>
      <Ionicons name={tip.icon as any} size={22} color={tip.accentColor} style={styles.tipRowIcon} />
      <View style={{ flex: 1 }}>
        <Text style={styles.tipRowTitle}>{tip.title}</Text>
        <Text style={styles.tipRowBody}>{tip.body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  scroll: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl, paddingBottom: 120, gap: Spacing.base },

  header: { gap: 6, marginBottom: Spacing.sm },
  overline: {
    fontFamily: 'Inter_600SemiBold', fontSize: 12, letterSpacing: 1.5,
    color: Colors.secondary, textTransform: 'uppercase',
  },
  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold', fontSize: 36,
    color: Colors.onSurface, letterSpacing: -1, lineHeight: 42,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular', fontSize: 16,
    color: Colors.onSurfaceVariant, lineHeight: 24,
  },

  // Featured
  featuredCard: {
    borderRadius: Radius.xl, padding: Spacing.xl + 4,
    gap: Spacing.md, minHeight: 280,
    overflow: 'hidden', position: 'relative',
    ...Shadows.card,
  },
  featuredIconBox: {
    width: 52, height: 52, borderRadius: 18,
    backgroundColor: `${Colors.white}66`,
    alignItems: 'center', justifyContent: 'center',
  },
  featuredTitle: {
    fontFamily: 'PlusJakartaSans_700Bold', fontSize: 24,
    color: Colors.onSecondaryFixed, letterSpacing: -0.4, lineHeight: 30,
  },
  featuredBody: {
    fontFamily: 'Inter_400Regular', fontSize: 16,
    color: Colors.onSecondaryFixedVariant, lineHeight: 24,
    maxWidth: 300,
  },
  featuredGhost: { position: 'absolute', right: -30, bottom: -30, opacity: 0.12 },

  // Side
  sideCard: {
    backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.xl,
    padding: Spacing.xl, gap: Spacing.md, alignItems: 'center',
    borderWidth: 1, borderColor: `${Colors.outlineVariant}26`,
    ...Shadows.card,
  },
  sideIconWrap: { position: 'relative', width: 80, height: 80, backgroundColor: Colors.primaryFixed, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  sideBadge: {
    position: 'absolute', top: -8, right: -16,
    backgroundColor: Colors.tertiaryFixed, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  sideBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 11, color: Colors.onTertiaryFixedVariant },
  sideTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 20, color: Colors.onSurface, textAlign: 'center' },
  sideBody: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.onSurfaceVariant, textAlign: 'center', lineHeight: 21 },

  // Tip row
  tipRow: {
    flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start',
    backgroundColor: Colors.surfaceContainerLow, borderRadius: Radius.DEFAULT, padding: Spacing.lg,
  },
  tipRowIcon: { marginTop: 2 },
  tipRowTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 15, color: Colors.onSurface, marginBottom: 4 },
  tipRowBody: { fontFamily: 'Inter_400Regular', fontSize: 14, color: Colors.onSurfaceVariant, lineHeight: 20 },

  // Night card
  nightCard: {
    backgroundColor: '#1A1C1E', borderRadius: Radius.xl,
    padding: Spacing.xl, flexDirection: 'row', gap: Spacing.lg,
    alignItems: 'center', overflow: 'hidden', position: 'relative',
  },
  nightOverline: { fontFamily: 'Inter_500Medium', fontSize: 12, color: Colors.tertiaryFixedDim, marginBottom: 4 },
  nightTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 20, color: Colors.white, lineHeight: 26, marginBottom: 8 },
  nightBody: { fontFamily: 'Inter_400Regular', fontSize: 14, color: `${Colors.white}B3`, lineHeight: 21 },
  nightIconBox: {
    width: 88, height: 88, borderRadius: Radius.lg,
    backgroundColor: `${Colors.primary}33`, alignItems: 'center', justifyContent: 'center',
  },
  nightGlow: {
    position: 'absolute', top: 0, right: 0, width: 100, height: 100,
    backgroundColor: `${Colors.primary}1A`, borderRadius: 50,
  },

  // Quick grid
  sectionTitle: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 20, color: Colors.onSurface, marginTop: Spacing.md },
  quickGrid: { flexDirection: 'row', gap: Spacing.base },
  quickCard: {
    flex: 1, backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Radius.DEFAULT, padding: Spacing.md, gap: 4,
  },
  quickTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14, color: Colors.onSurface },
  quickBody: { fontFamily: 'Inter_400Regular', fontSize: 12, color: Colors.onSurfaceVariant, lineHeight: 18 },
});
