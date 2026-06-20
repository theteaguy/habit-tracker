# HabitKit 🌟

A mobile habit tracker built with **Expo SDK 54** and **React Native**. Track daily habits, take on multi-day challenges, and stay consistent with per-habit reminders.

## Features

- **Today view** — check off daily habits or log volume-based goals (e.g. "drink 8 glasses of water"). Progress bar updates in real time.
- **Challenges** — start a 3, 7, 14, 30-day (or custom) challenge. Complete every habit every day to earn it. Developer tools panel lets you simulate days for testing.
- **History** — 14-day expandable log showing per-habit completion with color-coded dots.
- **Stats** — weekly bar chart, total completions, best streak, and per-habit streak cards.
- **Per-habit reminders** — set a custom daily notification time for each habit individually.
- **Onboarding** — 4-slide walkthrough shown on first launch.
- **Celebration** — haptic feedback + synthesised chime + animated burst overlay on habit completion.

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Expo SDK 54 / React Native 0.81 |
| Navigation | React Navigation v7 (bottom tabs + native stack) |
| State & persistence | React Context + AsyncStorage |
| Haptics | expo-haptics |
| Notifications | expo-notifications |
| Audio | Web Audio API (web) / expo-av (native) |
| Safe area | react-native-safe-area-context |

## Project Structure

```
first-app/
├── App.js                        # Navigation root + SafeAreaProvider
├── src/
│   ├── context/
│   │   └── HabitsContext.js      # All state, AsyncStorage, business logic
│   ├── screens/
│   │   ├── OnboardingScreen.js   # First-launch walkthrough
│   │   ├── TodayScreen.js        # Main habit check-off view
│   │   ├── ChallengeScreen.js    # Challenge creation + progress + dev tools
│   │   ├── HistoryScreen.js      # 14-day expandable history
│   │   ├── StatsScreen.js        # Weekly chart + streaks
│   │   └── AddHabitScreen.js     # Create habit modal (name, icon, color, type, reminder)
│   ├── components/
│   │   └── CelebrationOverlay.js # Animated burst on habit completion
│   └── utils/
│       ├── sound.js              # Chime (Web Audio API on web, expo-av on native)
│       └── notifications.js      # Daily reminder scheduling
└── assets/
```

## Getting Started

**Prerequisites:** Node.js 18+, Expo Go on your phone (iOS or Android)

```bash
# Install dependencies
cd first-app
npm install

# Start for phone (scan QR code with Expo Go)
npx expo start --tunnel

# Start for browser
npx expo start --web
```

> **Windows note:** After a fresh Node.js install, refresh PATH in PowerShell before running npx:
> ```powershell
> $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
> ```

## Data Model

```js
// Habit
{ id, name, emoji, color, type: 'daily'|'volume', targetCount, createdAt,
  reminderEnabled, reminderHour, reminderMinute }

// Logs  — keyed by local date string YYYY-MM-DD
{ '2026-06-20': { [habitId]: count } }

// Challenge
{ startDate, days, completed }
```

All data is persisted to AsyncStorage under the key `@habits_v2`.

## Developer Tools

On the Challenge screen tap **🧪 Dev** in the header to reveal a panel that instantly marks all habits as done for the past N days and shifts the challenge start date — useful for testing the completion flow without waiting.
