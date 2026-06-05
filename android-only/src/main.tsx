import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import { hydrateThemeFromLocalStorage } from './lib/theme'
import App from './App.tsx'

// Apply persisted theme before first paint.
hydrateThemeFromLocalStorage('biblioteca-store')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
