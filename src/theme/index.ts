// ─── EyePause Design System Tokens ──────────────────────────────────────────
// Faithfully ported from the "High-End Wellness Editorial" design system
// defined in stitch/serene_sight/DESIGN.md

export const Colors = {
  // Primary – Muted Teal
  primary: '#246565',
  primaryContainer: '#407E7E',
  onPrimary: '#FFFFFF',
  onPrimaryContainer: '#F3FFFE',
  primaryFixed: '#AFEEED',
  primaryFixedDim: '#93D2D1',
  onPrimaryFixed: '#002020',
  onPrimaryFixedVariant: '#004F50',
  inversePrimary: '#93D2D1',

  // Secondary – Soft Sage
  secondary: '#4A654F',
  secondaryContainer: '#C9E7CC',
  onSecondary: '#FFFFFF',
  onSecondaryContainer: '#4E6953',
  secondaryFixed: '#CCEACF',
  secondaryFixedDim: '#B0CEB4',
  onSecondaryFixed: '#062010',
  onSecondaryFixedVariant: '#334D38',

  // Tertiary – Warm Amber
  tertiary: '#854F10',
  tertiaryContainer: '#A26728',
  onTertiary: '#FFFFFF',
  onTertiaryContainer: '#FFFBFF',
  tertiaryFixed: '#FFDCBF',
  tertiaryFixedDim: '#FFB872',
  onTertiaryFixed: '#2D1600',
  onTertiaryFixedVariant: '#6A3B00',

  // Surface hierarchy (Nested Depth model)
  surface: '#FBF9F5',           // Level 0: Base canvas
  surfaceContainerLow: '#F5F3EF', // Level 1: Sections
  surfaceContainerLowest: '#FFFFFF', // Level 2: Active cards
  surfaceContainer: '#EFEEEA',
  surfaceContainerHigh: '#EAE8E4',
  surfaceContainerHighest: '#E4E2DE',
  surfaceBright: '#FBF9F5',
  surfaceDim: '#DBDAD6',
  surfaceVariant: '#E4E2DE',

  // On-surface
  onSurface: '#1B1C1A',
  onSurfaceVariant: '#3F4848',
  inverseSurface: '#30312E',
  inverseOnSurface: '#F2F0ED',

  // Outline
  outline: '#6F7978',
  outlineVariant: '#BFC8C8',

  // Error
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  onError: '#FFFFFF',
  onErrorContainer: '#93000A',

  // Background
  background: '#FBF9F5',
  onBackground: '#1B1C1A',

  // Utility
  surfaceTint: '#276868',
  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
};

export const Typography = {
  // Font families
  fontHeadline: 'PlusJakartaSans_700Bold',
  fontHeadlineBold: 'PlusJakartaSans_800ExtraBold',
  fontBody: 'Inter_400Regular',
  fontBodyMedium: 'Inter_500Medium',
  fontBodySemiBold: 'Inter_600SemiBold',

  // Scale
  displayLg: { fontSize: 56, lineHeight: 56, letterSpacing: -1.12 },   // 3.5rem – hero metrics
  headlineMd: { fontSize: 28, lineHeight: 34, letterSpacing: -0.56 },   // 1.75rem – page headers
  headlineSm: { fontSize: 24, lineHeight: 30, letterSpacing: -0.48 },
  titleLg: { fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  titleMd: { fontSize: 18, lineHeight: 24, letterSpacing: 0 },          // 1.125rem – card titles
  titleSm: { fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  bodyLg: { fontSize: 16, lineHeight: 26, letterSpacing: 0 },            // standard reading (1.6 lh)
  bodyMd: { fontSize: 14, lineHeight: 22, letterSpacing: 0 },
  bodySm: { fontSize: 12, lineHeight: 18, letterSpacing: 0 },
  labelMd: { fontSize: 12, lineHeight: 16, letterSpacing: 0.5 },
  labelSm: { fontSize: 10, lineHeight: 14, letterSpacing: 0.4 },
  labelXs: { fontSize: 9, lineHeight: 12, letterSpacing: 0.6 },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const Radius = {
  sm: 8,
  md: 12,
  DEFAULT: 16,   // 1rem
  lg: 24,
  xl: 32,
  '2xl': 40,
  full: 9999,
};

export const Shadows = {
  // Ambient Diffusion shadows (not harsh drop shadows)
  card: {
    shadowColor: Colors.onSurface,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  float: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 32,
    elevation: 8,
  },
  nav: {
    shadowColor: Colors.onSurface,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 4,
  },
};
