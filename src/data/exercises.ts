import { Exercise } from '../types';
import { Colors } from '../theme';

export const EXERCISES: Exercise[] = [
  {
    id: '20-20-20',
    title: '20-20-20 Rule',
    shortDescription: 'Every 20 minutes, look at something 20 feet away for 20 seconds.',
    fullDescription:
      'The 20-20-20 rule is the most evidence-backed method to relieve digital eye strain. By shifting your focus to a distant object, you relax your ciliary muscle — the muscle that controls lens focus.',
    durationSeconds: 20,
    category: 'relaxation',
    icon: 'eye-outline',
    accentColor: Colors.primary,
    bgColor: Colors.secondaryFixed,
    steps: [
      { instruction: 'Sit back comfortably and find an object ~6 meters (20 ft) away.', durationSeconds: 5 },
      { instruction: 'Softly focus your gaze on that distant object. Do not strain.', durationSeconds: 10 },
      { instruction: 'Blink slowly a few times and relax your shoulders.', durationSeconds: 5 },
    ],
  },
  {
    id: 'near-far',
    title: 'Near-Far Focus',
    shortDescription: 'Alternate focus between near and far objects to train your lens flexibility.',
    fullDescription:
      'This exercise trains your ciliary muscles by rapidly adapting between close and distant objects, improving accommodation flexibility and reducing the "locked focus" feeling from long screen use.',
    durationSeconds: 120,
    category: 'focus',
    icon: 'scan-outline',
    accentColor: Colors.tertiary,
    bgColor: Colors.tertiaryFixed,
    steps: [
      { instruction: 'Hold your thumb 15 cm from your nose. Focus on it clearly.', durationSeconds: 10 },
      { instruction: 'Shift your focus to an object at least 5 meters away.', durationSeconds: 10 },
      { instruction: 'Shift back to your thumb. Repeat this cycle 6 times.', durationSeconds: 100 },
    ],
  },
  {
    id: 'blinking',
    title: 'Conscious Blinking',
    shortDescription: 'Deliberate slow blinking naturally lubricates your eyes and reduces dryness.',
    fullDescription:
      'When staring at screens we blink up to 60% less than normal. This exercise rehydrates the cornea by encouraging deliberate, complete blinks to spread your tear film evenly.',
    durationSeconds: 60,
    category: 'moisture',
    icon: 'eye-off-outline',
    accentColor: Colors.secondary,
    bgColor: Colors.secondaryFixed,
    steps: [
      { instruction: 'Relax your face completely. Take a slow breath in.', durationSeconds: 5 },
      { instruction: 'Close your eyes fully and hold for 2 seconds. Then open slowly.', durationSeconds: 15 },
      { instruction: 'Continue: close → hold 2s → open. Breathe with each blink.', durationSeconds: 40 },
    ],
  },
  {
    id: 'circular',
    title: 'Circular Eye Movement',
    shortDescription: 'Slow, full circles stretch and warm up all 6 extraocular muscles.',
    fullDescription:
      'Rotating your eyes in full circles engages all six extraocular muscles around each eye. This stretches muscles that are held in fixed tension during screen sessions and improves circulation.',
    durationSeconds: 120,
    category: 'movement',
    icon: 'refresh-outline',
    accentColor: Colors.primaryContainer,
    bgColor: Colors.primaryFixed,
    steps: [
      { instruction: 'Close your eyes. Slowly roll them clockwise in a full large circle — 5 times.', durationSeconds: 40 },
      { instruction: 'Pause and take a breath. Then roll counter-clockwise — 5 times.', durationSeconds: 40 },
      { instruction: 'Lightly cup your palms over closed eyes for 10 seconds.', durationSeconds: 40 },
    ],
  },
  {
    id: 'figure-eight',
    title: 'Figure Eight',
    shortDescription: 'Trace a horizontal figure-8 with your eyes to improve control and coordination.',
    fullDescription:
      'Silently tracing a figure-eight engages all directional muscles in a smooth, coordinated path. It improves oculomotor control and is especially effective after extended reading.',
    durationSeconds: 120,
    category: 'movement',
    icon: 'infinite-outline',
    accentColor: Colors.tertiaryContainer,
    bgColor: Colors.tertiaryFixed,
    steps: [
      { instruction: 'Imagine a large figure-8 (∞) lying horizontally in front of you at eye level.', durationSeconds: 10 },
      { instruction: 'Slowly trace the shape with your eyes — keep your head still. Go slowly.', durationSeconds: 60 },
      { instruction: 'Reverse direction and trace the other way. Keep breathing.', durationSeconds: 50 },
    ],
  },
  {
    id: 'palming',
    title: 'Palming',
    shortDescription: 'Cover your eyes with warm palms to give them total darkness and deep rest.',
    fullDescription:
      'Palming is a yoga-derived technique to give your eyes complete rest. The warmth from your palms relaxes tense muscles around the eye socket while absolute darkness allows your retinal cells to recover.',
    durationSeconds: 120,
    category: 'relaxation',
    icon: 'hand-left-outline',
    accentColor: Colors.secondary,
    bgColor: Colors.secondaryContainer,
    steps: [
      { instruction: 'Rub your palms together vigorously for 10 seconds to warm them.', durationSeconds: 15 },
      { instruction: 'Cup your warmed palms gently over your closed eyes. Do not press the eyeballs.', durationSeconds: 15 },
      { instruction: 'Breathe slowly. Enjoy the darkness. Let all tension melt from your face.', durationSeconds: 90 },
    ],
  },
];
