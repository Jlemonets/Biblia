# Biblia Android-Only Workspace

This folder is a standalone copy for Android-focused development.
It includes both the app and the local JSON server in the same workspace.

## Included
- React/Vite app source (`src/`, `public/`)
- Capacitor Android project (`android/`)
- Local API data and server scripts (`db.json`, `db.seed.json`, `scripts/`)
- Build and config files (`package.json`, `vite.config.ts`, `tsconfig*`, `capacitor.config.ts`)

## Why this works for Android
- `src/api/http.ts` defaults Android emulator API base to `http://10.0.2.2:3001`.
- `capacitor.config.ts` sets Android scheme to `http` with `cleartext: true` to avoid mixed-content blocking for local dev.

## Commands
Run from this folder:

```bash
cd android-only
npm ci
npm run dev:all
```

In another terminal (same folder), sync and open Android project when needed:

```bash
npm run mobile:sync
npm run mobile:open:android
```

## Optional ADB reverse (if needed)
If you choose localhost-based routing in future, use:

```bash
adb reverse tcp:5173 tcp:5173
adb reverse tcp:3001 tcp:3001
```

## Notes
- This directory is intentionally separated from the rest of the project.
- You can now iterate on Android without touching desktop/Tauri-specific code paths.
