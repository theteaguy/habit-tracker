# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Expo SDK Version

This project uses **Expo SDK 54**. Always read the versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code — APIs change between SDK versions and using the wrong version's docs will produce broken code.

## Commands

```bash
# Start dev server (choose a mode when prompted)
npx expo start

# Start with tunnel (required when phone is not on the same Wi-Fi)
npx expo start --tunnel

# Platform-specific shortcuts
npm run android   # opens Android emulator or device
npm run ios       # macOS only
npm run web       # runs in browser
```

> **Windows note:** After a fresh Node.js install, run this in PowerShell to pick up the updated PATH before using `npx`/`npm`:
> ```powershell
> $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
> ```

## Architecture

This is a single-screen Expo (React Native) app with no navigation library.

- `index.js` — entry point; calls `registerRootComponent(App)` from `expo`
- `App.js` — the entire application; all UI and state lives here
- `app.json` — Expo config (app name, icons, orientation, platform settings)
- `assets/` — static images (icon, splash, favicon)

The app is **state-only** — there is no persistence layer. All habit data resets on reload. React `useState` manages:
- `habits` — array of `{ id, name, emoji }`
- `completed` — map of `{ [id]: boolean }`
- `newHabit` / `showInput` — controlled input for adding habits

## Key dependencies

| Package | Version | Purpose |
|---|---|---|
| `expo` | ~54.0.0 | SDK and CLI |
| `react-native` | 0.81.5 | Core framework |
| `react` | 19.1.0 | UI library |
| `expo-status-bar` | ~2.2.3 | Status bar control |
| `@expo/ngrok` | ^4.x | Tunnel for `--tunnel` mode |
