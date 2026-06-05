# Biblioteca — Library Book Rental (Web + Tauri + Capacitor)

Accessible, token-driven library rental demo built with React + Vite + TypeScript.

## Features

- 5-page app: Landing, Books, Book Detail, Dashboard, Profile
- JSON Server demo backend (`db.json`) with reset script
- Zustand for all state + LocalStorage persistence for user preferences
- Framer Motion for route transitions and micro-interactions
- Mobile-first responsive UI (320px → 1440px) with keyboard navigation + visible focus

## Quickstart (Web)

1) Install deps:

```bash
npm install
```

2) Reset demo data (optional but recommended):

```bash
npm run api:reset
```

3) Run API + web together:

```bash
npm run dev:all
```

- App: `http://localhost:5173/#/`
- API: `http://localhost:3001`

## Environment variables

This app uses `VITE_API_URL` to point the UI at your JSON Server instance.

- Default: `http://localhost:3001`
- Android emulator: defaults to `http://10.0.2.2:3001` automatically
- Physical device: set `VITE_API_URL` to your machine’s LAN IP, e.g. `http://192.168.1.20:3001`

Create a local `.env` from `.env.example`.

## Desktop (Tauri)

Prereqs:

- Rust toolchain + system deps required by Tauri (varies by OS)

Commands:

```bash
npm run desktop:dev
```

```bash
npm run desktop:build
```

Notes:

- Vite is configured with `base: './'` so assets load correctly in a packaged app.
- Routing uses `HashRouter` to avoid rewrite requirements.

## Mobile (Capacitor)

### Android (Windows supported)

Prereqs:

- Android Studio + Android SDK + a configured emulator/device

Commands:

```bash
npm run mobile:sync
npm run mobile:open:android
```

Then build/run from Android Studio.

### iOS (macOS only)

On a Mac:

```bash
npm run mobile:sync
npm run mobile:open:ios
```

## Useful scripts

- `npm run api` — start JSON Server on port 3001
- `npm run api:reset` — reset `db.json` from `db.seed.json`
- `npm run dev:all` — run API + Vite dev server
- `npm run build:web` — build the web bundle to `dist/`
- `npm run mobile:sync` — build + copy web assets into native projects
- `npm run desktop:dev` / `npm run desktop:build` — run/build Tauri desktop app

## Project structure

Atomic design folders live under `src/components/{atoms,molecules,organisms,templates,pages}`.

Design decisions are documented inline via code comments, mapping to Nielsen heuristics, Gestalt principles, and design-system conventions.
