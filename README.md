# EyePause 👁️

> A calm, wellness-style mobile app that helps teenagers build healthy screen habits — preventing eye strain through reminders, guided exercises, and progress tracking.

## ✨ Overview

EyePause is designed for **Expo Go** – no custom native modules are required for this MVP. It uses a service abstraction layer (`ScreenTimeService`) that can be swapped for a real Android `UsageStatsManager` implementation in a future version.

---

## 🚀 Running the App

### Prerequisites
- Node.js 18+
- [Expo Go](https://expo.dev/client) installed on your phone
- A terminal

### Install & run

```bash
cd eyepause
npm install
npx expo start
```

Then scan the QR code with **Expo Go** (Android) or the **Camera app** (iOS).

---

## 📁 Project Structure

```
eyepause/
├── app/                        # Expo Router file-based routes
│   ├── _layout.tsx             # Root layout (fonts, navigation)
│   ├── index.tsx               # Redirect to onboarding or tabs
│   ├── onboarding/index.tsx    # 3-step onboarding flow
│   ├── (tabs)/
│   │   ├── _layout.tsx         # Bottom tab navigator
│   │   ├── index.tsx           # Home screen
│   │   ├── exercises.tsx       # Exercise list
│   │   ├── progress.tsx        # Progress & stats
│   │   ├── tips.tsx            # Health tips
│   │   └── settings.tsx        # Settings
│   └── exercise/[id].tsx       # Exercise session (modal)
│
├── src/
│   ├── types/index.ts          # All TypeScript interfaces
│   ├── theme/index.ts          # Design tokens (colors, fonts, spacing)
│   ├── data/
│   │   ├── exercises.ts        # 6 exercise definitions with steps
│   │   └── tips.ts             # Tip cards + badge definitions
│   ├── storage/index.ts        # AsyncStorage helpers
│   ├── services/
│   │   ├── ScreenTimeService.ts   # ⭐ ExpoGo mock (swap for native later)
│   │   ├── NotificationService.ts # Local notifications via expo-notifications
│   │   ├── SettingsService.ts     # User preferences
│   │   └── ProgressService.ts    # Sessions, streak, badge logic
│   └── components/
│       ├── Card.tsx
│       ├── PrimaryButton.tsx
│       ├── ProgressRing.tsx
│       ├── WeeklyBarChart.tsx
│       └── BreakReminderModal.tsx
```

---

## 🔮 Future: Native Screen Time Integration

Look for the `TODO(native-swap)` comment in `src/services/ScreenTimeService.ts`.

To replace the mock with real Android `UsageStatsManager` data:

1. Create `android/app/src/main/java/.../ScreenTimeModule.kt`
2. Implement the `IScreenTimeService` TypeScript interface
3. Swap the export at the bottom of `ScreenTimeService.ts`

**No screen code needs to change.** The abstraction is already in place.

---

## 📦 Key Dependencies

| Package | Purpose |
|---|---|
| `expo-router` | File-based navigation |
| `expo-notifications` | Local break reminders |
| `@react-native-async-storage/async-storage` | Local data persistence |
| `@expo-google-fonts/inter` | Body font |
| `@expo-google-fonts/plus-jakarta-sans` | Headline font |
| `react-native-svg` | Progress ring |
| `expo-splash-screen` | Splash screen control |

---

## 🎨 Design System

Based on the **"High-End Wellness Editorial"** design system (`stitch/serene_sight/DESIGN.md`):

- **Primary:** `#246565` (Muted Teal)
- **Secondary:** `#4A654F` (Soft Sage)
- **Tertiary:** `#854F10` (Warm Amber)
- **Surface:** `#FBF9F5` (Warm Off-White)
- **Fonts:** Plus Jakarta Sans (headlines) + Inter (body)

---

## ⚙️ Notes

- The app seeds believable historical data on first run for a realistic demo experience.
- No backend, no authentication, no remote push notifications in this MVP.
- All data is persisted locally with AsyncStorage.
