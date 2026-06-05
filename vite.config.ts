import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Cross-platform: relative base ensures assets load under file:// (Tauri) and webview (Capacitor).
  // Nielsen: Error prevention -> avoid broken asset paths in packaged builds.
  base: './',
  plugins: [react()],
})
