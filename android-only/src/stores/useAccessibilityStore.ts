import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Accessibility settings (Zustand)
 *
 * Design decisions:
 * - Keep the persisted state strictly to user preferences; transient UI and live-announcements are NOT persisted.
 * - Use explicit, boolean feature flags (13) to keep the UI predictable and easy to extend.
 * - Provide a single `toggleFeature` action for all boolean features, plus `resetAll` for a safe escape hatch.
 */

export type AccessibilityTextAlignment = 'left' | 'center' | 'right' | 'justify'
export type AccessibilitySaturation = 'low' | 'normal' | 'high'

export const ACCESSIBILITY_BOOLEAN_FEATURES = [
  'highContrast',
  'reduceMotion',
  'dyslexiaFont',
  'enlargeText',
  'increaseLineHeight',
  'increaseLetterSpacing',
  'underlineLinks',
  'highlightLinks',
  'highlightFocus',
  'hideImages',
  'invertColors',
  'grayscale',
  'readingGuide',
] as const

export type AccessibilityBooleanFeature = (typeof ACCESSIBILITY_BOOLEAN_FEATURES)[number]

export type AccessibilitySettings = Record<AccessibilityBooleanFeature, boolean> & {
  /** Text alignment preference (applied at `body` level). */
  textAlignment: AccessibilityTextAlignment
  /** Saturation preference (applied as a root filter). */
  saturation: AccessibilitySaturation
}

export type AccessibilityState = AccessibilitySettings & {
  /** Polite SR announcement string (transient). */
  lastAnnouncement: string

  toggleFeature: (feature: AccessibilityBooleanFeature) => void
  setTextAlignment: (alignment: AccessibilityTextAlignment) => void
  setSaturation: (saturation: AccessibilitySaturation) => void
  resetAll: () => void
  clearAnnouncement: () => void
}

export const ACCESSIBILITY_DEFAULTS: AccessibilitySettings = {
  highContrast: false,
  reduceMotion: false,
  dyslexiaFont: false,
  enlargeText: false,
  increaseLineHeight: false,
  increaseLetterSpacing: false,
  underlineLinks: false,
  highlightLinks: false,
  highlightFocus: true,
  hideImages: false,
  invertColors: false,
  grayscale: false,
  readingGuide: false,
  textAlignment: 'left',
  saturation: 'normal',
}

function formatAnnouncement(label: string, enabled: boolean) {
  return `${label}: ${enabled ? 'enabled' : 'disabled'}.`
}

const FEATURE_LABELS: Record<AccessibilityBooleanFeature, string> = {
  highContrast: 'High contrast',
  reduceMotion: 'Reduce motion',
  dyslexiaFont: 'Dyslexia-friendly font',
  enlargeText: 'Larger text',
  increaseLineHeight: 'Increase line height',
  increaseLetterSpacing: 'Increase letter spacing',
  underlineLinks: 'Underline links',
  highlightLinks: 'Highlight links',
  highlightFocus: 'Enhanced focus indicator',
  hideImages: 'Hide images',
  invertColors: 'Invert colors',
  grayscale: 'Grayscale',
  readingGuide: 'Reading guide',
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set, get) => ({
      ...ACCESSIBILITY_DEFAULTS,
      lastAnnouncement: '',

      toggleFeature: (feature) => {
        const nextValue = !get()[feature]
        set({
          [feature]: nextValue,
          lastAnnouncement: formatAnnouncement(FEATURE_LABELS[feature], nextValue),
        } as Pick<AccessibilityState, AccessibilityBooleanFeature | 'lastAnnouncement'>)
      },

      setTextAlignment: (alignment) => {
        set({
          textAlignment: alignment,
          lastAnnouncement: `Text alignment: ${alignment}.`,
        })
      },

      setSaturation: (saturation) => {
        set({
          saturation,
          lastAnnouncement: `Saturation: ${saturation}.`,
        })
      },

      resetAll: () => {
        set({
          ...ACCESSIBILITY_DEFAULTS,
          lastAnnouncement: 'Accessibility settings reset.',
        })
      },

      clearAnnouncement: () => set({ lastAnnouncement: '' }),
    }),
    {
      name: 'biblioteca-accessibility',
      version: 1,
      // Persist only user-facing preferences (not transient announcements).
      partialize: (state) => {
        const { lastAnnouncement: _ignored, toggleFeature: _t, setTextAlignment: _a, setSaturation: _s, resetAll: _r, clearAnnouncement: _c, ...persisted } =
          state
        return persisted
      },
    },
  ),
)

export function getA11yFontSizeMultiplier(state: AccessibilitySettings) {
  // Single boolean -> predictable scaling; keep multiplier modest to avoid layout breakage.
  return state.enlargeText ? 1.125 : 1
}

export function getA11yLineHeightMultiplier(state: AccessibilitySettings) {
  return state.increaseLineHeight ? 1.2 : 1
}

export function getA11yLetterSpacingEm(state: AccessibilitySettings) {
  return state.increaseLetterSpacing ? 0.035 : 0
}

export function getA11ySaturationFactor(state: AccessibilitySettings) {
  switch (state.saturation) {
    case 'low':
      return 0.7
    case 'high':
      return 1.25
    default:
      return 1
  }
}
