import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../theme';
import { DailyUsageSummary } from '../types';

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface Props {
  summaries: DailyUsageSummary[];
}

export default function WeeklyBarChart({ summaries }: Props) {
  const maxBreaks = Math.max(...summaries.map((s) => s.breaksCompleted), 1);
  const todayIndex = summaries.length - 1;

  return (
    <View style={styles.container}>
      {summaries.map((summary, i) => {
        const height = Math.max((summary.breaksCompleted / maxBreaks) * 112, 6);
        const isToday = i === todayIndex;
        return (
          <View key={summary.date} style={styles.col}>
            <View style={styles.barWrapper}>
              <View
                style={[
                  styles.bar,
                  { height },
                  isToday ? styles.barToday : styles.barDefault,
                ]}
              />
            </View>
            <Text style={[styles.label, isToday && styles.labelToday]}>
              {DAY_LABELS[i] ?? '—'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 130,
    gap: 6,
  },
  col: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    width: '100%',
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barDefault: {
    backgroundColor: Colors.secondaryFixedDim,
  },
  barToday: {
    backgroundColor: Colors.primary,
  },
  label: {
    ...Typography.labelSm,
    fontFamily: 'Inter_500Medium',
    color: Colors.onSurfaceVariant,
  },
  labelToday: {
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
  },
});
