import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import {
  getA11yFontSizeMultiplier,
  getA11yLetterSpacingEm,
  getA11yLineHeightMultiplier,
  getA11ySaturationFactor,
  useAccessibilityStore,
} from '../stores/useAccessibilityStore'

/**
 * AccessibilityProvider
 *
 * Responsibilities:
 * - Centralize DOM-side effects (CSS variables + <html> data attributes).
 * - Keep render cost low: compute derived values via `useMemo` and write to DOM in a single `useEffect`.
 * - Provide a single aria-live region so changes are announced to screen readers.
 *
 * Test plan (manual):
 * - Keyboard: Tab through toggle, open panel with Enter/Space, toggle switches with Space, close with Esc.
 * - SR: With NVDA/VoiceOver, verify changes are announced (polite) and dialog is labeled.
 * - Visual: Enable high contrast/invert/grayscale/saturation and confirm colors remain readable.
 * - Motion: Enable reduce motion and confirm animations/transitions stop.
 * - Lighthouse: run `npm run build` then `npm run preview`; audit Accessibility should be 100.
 */

function setOrRemoveHtmlAttr(element: HTMLElement, name: string, enabled: boolean) {
  if (enabled) element.setAttribute(name, 'true')
  else element.removeAttribute(name)
}

function AccessibilityAnnouncer() {
  const announcement = useAccessibilityStore((s) => s.lastAnnouncement)
  const clearAnnouncement = useAccessibilityStore((s) => s.clearAnnouncement)

  useEffect(() => {
    if (!announcement) return
    const t = window.setTimeout(() => clearAnnouncement(), 1400)
    return () => window.clearTimeout(t)
  }, [announcement, clearAnnouncement])

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {announcement}
    </div>
  )
}

/** Reading guide that follows mouse cursor */
function ReadingGuide() {
  const enabled = useAccessibilityStore((s) => s.readingGuide)
  const [mouseY, setMouseY] = useState(0)

  useEffect(() => {
    if (!enabled) return

    const handleMouseMove = (e: MouseEvent) => {
      setMouseY(e.clientY)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [enabled])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        top: mouseY - 24,
        height: '3rem',
        background: 'rgba(255, 255, 0, 0.12)',
        borderTop: '3px solid rgba(255, 255, 0, 0.7)',
        borderBottom: '3px solid rgba(255, 255, 0, 0.7)',
        pointerEvents: 'none',
        zIndex: 99999,
        transition: 'top 0.05s linear',
      }}
    />
  )
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  // React 19 note: selecting an object literal without memoization can create an unstable
  // getSnapshot result and trigger an infinite re-render loop. `useShallow` caches the
  // selection output so referential equality is stable when values don't change.
  const settings = useAccessibilityStore(
    useShallow((s) => ({
      highContrast: s.highContrast,
      reduceMotion: s.reduceMotion,
      dyslexiaFont: s.dyslexiaFont,
      enlargeText: s.enlargeText,
      increaseLineHeight: s.increaseLineHeight,
      increaseLetterSpacing: s.increaseLetterSpacing,
      underlineLinks: s.underlineLinks,
      highlightLinks: s.highlightLinks,
      highlightFocus: s.highlightFocus,
      hideImages: s.hideImages,
      invertColors: s.invertColors,
      grayscale: s.grayscale,
      readingGuide: s.readingGuide,
      textAlignment: s.textAlignment,
      saturation: s.saturation,
    })),
  )

  const computed = useMemo(() => {
    const fontSizeMultiplier = getA11yFontSizeMultiplier(settings)
    const lineHeightMultiplier = getA11yLineHeightMultiplier(settings)
    const letterSpacingEm = getA11yLetterSpacingEm(settings)
    const saturationFactor = getA11ySaturationFactor(settings)

    const cssVars: Record<string, string> = {
      '--a11y-high-contrast': settings.highContrast ? '1' : '0',
      '--a11y-reduce-motion': settings.reduceMotion ? '1' : '0',
      '--a11y-dyslexia-font': settings.dyslexiaFont ? '1' : '0',
      '--a11y-enlarge-text': settings.enlargeText ? '1' : '0',
      '--a11y-increase-line-height': settings.increaseLineHeight ? '1' : '0',
      '--a11y-increase-letter-spacing': settings.increaseLetterSpacing ? '1' : '0',
      '--a11y-underline-links': settings.underlineLinks ? '1' : '0',
      '--a11y-highlight-links': settings.highlightLinks ? '1' : '0',
      '--a11y-highlight-focus': settings.highlightFocus ? '1' : '0',
      '--a11y-hide-images': settings.hideImages ? '1' : '0',
      '--a11y-invert-colors': settings.invertColors ? '1' : '0',
      '--a11y-grayscale': settings.grayscale ? '1' : '0',
      '--a11y-reading-guide': settings.readingGuide ? '1' : '0',

      '--a11y-text-align': settings.textAlignment,
      '--a11y-saturation': String(saturationFactor),

      '--a11y-font-size-multiplier': String(fontSizeMultiplier),
      '--a11y-line-height-multiplier': String(lineHeightMultiplier),
      '--a11y-letter-spacing-em': `${letterSpacingEm}em`,
    }

    const htmlAttrs = {
      'data-a11y-text-align': settings.textAlignment,
      'data-a11y-saturation': settings.saturation,
    } as const

    return { cssVars, htmlAttrs }
  }, [settings])

  useEffect(() => {
    const root = document.documentElement

    // Apply variables in one pass.
    for (const [key, value] of Object.entries(computed.cssVars)) {
      root.style.setProperty(key, value)
    }

    // Data attrs for selector-friendly rules.
    root.setAttribute('data-a11y-text-align', computed.htmlAttrs['data-a11y-text-align'])
    root.setAttribute('data-a11y-saturation', computed.htmlAttrs['data-a11y-saturation'])

    setOrRemoveHtmlAttr(root, 'data-a11y-high-contrast', settings.highContrast)
    setOrRemoveHtmlAttr(root, 'data-a11y-reduce-motion', settings.reduceMotion)
    setOrRemoveHtmlAttr(root, 'data-a11y-dyslexia-font', settings.dyslexiaFont)
    setOrRemoveHtmlAttr(root, 'data-a11y-enlarge-text', settings.enlargeText)
    setOrRemoveHtmlAttr(root, 'data-a11y-increase-line-height', settings.increaseLineHeight)
    setOrRemoveHtmlAttr(root, 'data-a11y-increase-letter-spacing', settings.increaseLetterSpacing)
    setOrRemoveHtmlAttr(root, 'data-a11y-underline-links', settings.underlineLinks)
    setOrRemoveHtmlAttr(root, 'data-a11y-highlight-links', settings.highlightLinks)
    setOrRemoveHtmlAttr(root, 'data-a11y-highlight-focus', settings.highlightFocus)
    setOrRemoveHtmlAttr(root, 'data-a11y-hide-images', settings.hideImages)
    setOrRemoveHtmlAttr(root, 'data-a11y-invert-colors', settings.invertColors)
    setOrRemoveHtmlAttr(root, 'data-a11y-grayscale', settings.grayscale)
    setOrRemoveHtmlAttr(root, 'data-a11y-reading-guide', settings.readingGuide)
  }, [computed, settings])

  return (
    <>
      <AccessibilityAnnouncer />
      <ReadingGuide />
      {children}
    </>
  )
}
