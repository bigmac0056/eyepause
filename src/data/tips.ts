import { TipCard, Badge } from '../types';
import { Colors } from '../theme';

export const TIPS: TipCard[] = [
  {
    id: 'rule-20-20-20',
    title: 'Follow the 20-20-20 Rule',
    body: 'Every 20 minutes, look at something 20 feet (6 metres) away for 20 seconds. This single habit is the most effective way to reduce muscle tension caused by prolonged focus at screen distance.',
    icon: 'eye-outline',
    accentColor: Colors.primary,
    bgColor: Colors.secondaryFixed,
    category: 'breaks',
  },
  {
    id: 'safe-distance',
    title: 'Keep Your Screen 30–40 cm Away',
    body: 'Holding your phone closer than 30 cm forces your lens to over-accommodate, straining the ciliary muscle. Treat arm\'s length as the minimum — your eyes will thank you.',
    icon: 'phone-portrait-outline',
    accentColor: Colors.tertiary,
    bgColor: Colors.tertiaryFixed,
    category: 'distance',
  },
  {
    id: 'outdoors',
    title: 'Spend Time Outdoors Daily',
    body: 'Natural daylight triggers dopamine release in the retina, which is believed to slow the elongation of the eye associated with myopia. Even 30 minutes outside can make a measurable difference.',
    icon: 'sunny-outline',
    accentColor: Colors.secondary,
    bgColor: Colors.secondaryFixed,
    category: 'outdoors',
  },
  {
    id: 'no-screens-sleep',
    title: 'Avoid Screens 1 Hour Before Sleep',
    body: 'Blue light suppresses melatonin production, delaying sleep onset and reducing sleep quality. Your eyes — and your brain — recover best during deep, uninterrupted sleep.',
    icon: 'moon-outline',
    accentColor: Colors.onSurface,
    bgColor: Colors.surfaceContainerHigh,
    category: 'sleep',
  },
  {
    id: 'lighting',
    title: 'Good Ambient Lighting Matters',
    body: 'Never use your device in complete darkness. The harsh contrast between a bright screen and dark room forces your pupils to work overtime. Use soft background lighting to balance the scene.',
    icon: 'bulb-outline',
    accentColor: Colors.tertiary,
    bgColor: Colors.tertiaryFixed,
    category: 'lighting',
  },
  {
    id: 'blink-more',
    title: 'Blink More Consciously',
    body: 'Screen users blink up to 60% less than normal. Every incomplete blink fails to fully coat your cornea with tear film, leading to dryness and irritation. Practice slow, deliberate full blinks.',
    icon: 'eye-off-outline',
    accentColor: Colors.primary,
    bgColor: Colors.primaryFixed,
    category: 'hydration',
  },
];

export const DEFAULT_BADGES: Badge[] = [
  {
    id: 'first-week',
    title: 'First Week',
    icon: 'calendar-outline',
    unlocked: false,
    description: 'Complete 7 days using EyePause',
    requirement: '7 active days',
  },
  {
    id: 'focus-master',
    title: 'Focus Master',
    icon: 'ribbon-outline',
    unlocked: false,
    description: 'Complete 20 exercises total',
    requirement: '20 exercises',
  },
  {
    id: 'early-bird',
    title: 'Early Bird',
    icon: 'partly-sunny-outline',
    unlocked: false,
    description: 'Take a break before 9:00 AM',
    requirement: 'Morning break',
  },
  {
    id: 'streak-5',
    title: 'On a Roll',
    icon: 'flame-outline',
    unlocked: false,
    description: 'Maintain a 5-day streak',
    requirement: '5-day streak',
  },
];
