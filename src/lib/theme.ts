/**
 * Theme hydration
 * - Nielsen: Aesthetic & minimalist design -> avoid flashes/jarring theme swaps.
 * - Cross-platform: works for web + desktop + mobile shells.
 */

type PersistShape = {
  state?: {
    profileDraft?: {
      theme?: 'dark' | 'light'
    }
  }
}

export function hydrateThemeFromLocalStorage(storageKey = 'biblioteca-store') {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return

    const parsed = JSON.parse(raw) as PersistShape
    const theme = parsed?.state?.profileDraft?.theme

    if (theme === 'dark' || theme === 'light') {
      document.documentElement.dataset.theme = theme
    }
  } catch {
    // Ignore storage/parse errors.
  }
}
