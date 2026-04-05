import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  Animated,
  GestureResponderEvent,
} from 'react-native';
import { Colors, Typography, Radius, Shadows } from '../theme';

interface Props {
  label: string;
  onPress: (e: GestureResponderEvent) => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export default function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  fullWidth = true,
  disabled = false,
  style,
}: Props) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  };

  return (
    <Animated.View style={[fullWidth && styles.fullWidth, { transform: [{ scale }] }, style]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        style={[styles.base, styles[variant], styles[size], disabled && styles.disabled]}
      >
        <Text style={[styles.label, styles[`label_${variant}`], styles[`label_${size}`]]}>
          {label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fullWidth: { width: '100%' },
  base: {
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  // Variants
  primary: {
    backgroundColor: Colors.primary,
    ...Shadows.float,
  },
  secondary: {
    backgroundColor: Colors.secondaryFixed,
  },
  outline: {
    backgroundColor: Colors.transparent,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  ghost: {
    backgroundColor: Colors.surfaceContainerLow,
  },
  disabled: { opacity: 0.45 },

  // Sizes
  sm: { paddingVertical: 10, paddingHorizontal: 20 },
  md: { paddingVertical: 14, paddingHorizontal: 24 },
  lg: { paddingVertical: 18, paddingHorizontal: 32 },

  // Label base
  label: {
    fontFamily: 'PlusJakartaSans_700Bold',
    textAlign: 'center',
  },
  label_primary: { color: Colors.onPrimary },
  label_secondary: { color: Colors.onSecondaryFixedVariant },
  label_outline: { color: Colors.primary },
  label_ghost: { color: Colors.onSurface },
  label_sm: { fontSize: 14 },
  label_md: { fontSize: 15 },
  label_lg: { fontSize: 17 },
});
