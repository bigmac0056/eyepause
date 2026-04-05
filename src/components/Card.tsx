import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'elevated' | 'filled' | 'flat';
  padding?: number;
}

export default function Card({ children, style, variant = 'filled', padding = Spacing.xl }: Props) {
  return (
    <View style={[styles.base, styles[variant], { padding }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.DEFAULT,
    overflow: 'hidden',
  },
  elevated: {
    backgroundColor: Colors.surfaceContainerLowest,
    ...Shadows.card,
    borderWidth: 1,
    borderColor: `${Colors.outlineVariant}26`, // 15% opacity
  },
  filled: {
    backgroundColor: Colors.surfaceContainerLow,
  },
  flat: {
    backgroundColor: Colors.transparent,
  },
});
