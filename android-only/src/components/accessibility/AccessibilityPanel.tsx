import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import {
  type AccessibilitySaturation,
  type AccessibilityTextAlignment,
  useAccessibilityStore,
} from '../../stores/useAccessibilityStore'

type Props = {
  id: string
  open: boolean
  onClose: () => void
}

type IconProps = { title: string }

function Icon({ title }: IconProps) {
  // Small inline icon to avoid extra deps while still meeting the "icon per option" requirement.
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <title>{title}</title>
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 0 1 0 16 8 8 0 0 1 0-16Zm-4 4h8v2H8V8Zm0 4h8v2H8v-2Zm0 4h6v2H8v-2Z"
      />
    </svg>
  )
}

function focusableElements(container: HTMLElement) {
  const selectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ]
  return Array.from(container.querySelectorAll<HTMLElement>(selectors.join(','))).filter(
    (el) => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'),
  )
}

function Switch({
  checked,
  label,
  tooltip,
  onToggle,
  tooltipId,
}: {
  checked: boolean
  label: string
  tooltip: string
  onToggle: () => void
  tooltipId: string
}) {
  return (
    <div className="a11y-option" style={{ position: 'relative' }}>
      <Icon title={label} />
      <div>
        <div className="a11y-option__label">{label}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={tooltipId}
        className="a11y-switch"
        onClick={onToggle}
      />
      <div id={tooltipId} role="tooltip" className="a11y-tooltip">
        {tooltip}
      </div>
    </div>
  )
}

export function AccessibilityPanel({ id, open, onClose }: Props) {
  const panelRef = useRef<HTMLElement | null>(null)
  const lastFocused = useRef<HTMLElement | null>(null)

  const {
    highContrast,
    reduceMotion,
    dyslexiaFont,
    enlargeText,
    increaseLineHeight,
    increaseLetterSpacing,
    underlineLinks,
    highlightLinks,
    highlightFocus,
    hideImages,
    invertColors,
    grayscale,
    readingGuide,
    textAlignment,
    saturation,
    toggleFeature,
    setTextAlignment,
    setSaturation,
    resetAll,
  } = useAccessibilityStore()

  const tooltipIds = useMemo(
    () => ({
      highContrast: `${id}-tt-highContrast`,
      invertColors: `${id}-tt-invertColors`,
      grayscale: `${id}-tt-grayscale`,
      saturation: `${id}-tt-saturation`,
      hideImages: `${id}-tt-hideImages`,
      reduceMotion: `${id}-tt-reduceMotion`,
      readingGuide: `${id}-tt-readingGuide`,
      dyslexiaFont: `${id}-tt-dyslexiaFont`,
      enlargeText: `${id}-tt-enlargeText`,
      increaseLineHeight: `${id}-tt-increaseLineHeight`,
      increaseLetterSpacing: `${id}-tt-increaseLetterSpacing`,
      textAlignment: `${id}-tt-textAlignment`,
      underlineLinks: `${id}-tt-underlineLinks`,
      highlightLinks: `${id}-tt-highlightLinks`,
      highlightFocus: `${id}-tt-highlightFocus`,
    }),
    [id],
  )

  useEffect(() => {
    if (!open) return

    lastFocused.current = document.activeElement as HTMLElement | null

    // Focus the first interactive element inside the panel.
    const t = window.setTimeout(() => {
      const panel = panelRef.current
      if (!panel) return
      const focusables = focusableElements(panel)
      focusables[0]?.focus()
    }, 0)

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }

      if (e.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return

      const focusables = focusableElements(panel)
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (e.shiftKey) {
        if (!active || active === first) {
          e.preventDefault()
          last.focus()
        }
      } else {
        if (active === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKeyDown)
      lastFocused.current?.focus?.()
    }
  }, [open, onClose])

  const alignmentOptions: Array<{ value: AccessibilityTextAlignment; label: string }> = [
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
    { value: 'justify', label: 'Justify' },
  ]

  const saturationOptions: Array<{ value: AccessibilitySaturation; label: string }> = [
    { value: 'low', label: 'Low' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
  ]

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            className="a11y-panel-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={onClose}
            aria-hidden="true"
          />

          <motion.aside
            id={id}
            ref={(el) => {
              panelRef.current = el
            }}
            className="a11y-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Accessibility settings"
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 className="a11y-section__title" style={{ margin: 0 }}>
                Accessibility
              </h2>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Close
              </button>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              <button type="button" className="btn" onClick={() => resetAll()}>
                Reset
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Done
              </button>
            </div>

            <section className="a11y-section" aria-label="Visual">
              <h3 className="a11y-section__title">Visual</h3>
              <Switch
                checked={highContrast}
                label="High contrast"
                tooltip="Black/white/yellow palette for maximum contrast."
                tooltipId={tooltipIds.highContrast}
                onToggle={() => toggleFeature('highContrast')}
              />
              <Switch
                checked={invertColors}
                label="Invert colors"
                tooltip="Inverts colors (useful for light sensitivity)."
                tooltipId={tooltipIds.invertColors}
                onToggle={() => toggleFeature('invertColors')}
              />
              <Switch
                checked={grayscale}
                label="Grayscale"
                tooltip="Removes color to reduce visual noise."
                tooltipId={tooltipIds.grayscale}
                onToggle={() => toggleFeature('grayscale')}
              />

              <div className="a11y-option" style={{ position: 'relative' }}>
                <Icon title="Saturation" />
                <div>
                  <div className="a11y-option__label">Saturation</div>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {saturationOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="switch"
                      aria-checked={saturation === opt.value}
                      aria-label={`Saturation ${opt.label}`}
                      aria-describedby={tooltipIds.saturation}
                      className="btn btn--ghost"
                      onClick={() => setSaturation(opt.value)}
                      style={{ minHeight: 40, padding: '0.45rem 0.65rem' }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div id={tooltipIds.saturation} role="tooltip" className="a11y-tooltip">
                  Adjusts saturation for comfort.
                </div>
              </div>

              <Switch
                checked={hideImages}
                label="Hide images"
                tooltip="Hides images and shows replacement text for elements with data-alt."
                tooltipId={tooltipIds.hideImages}
                onToggle={() => toggleFeature('hideImages')}
              />
              <Switch
                checked={reduceMotion}
                label="Reduce motion"
                tooltip="Stops animations and transitions."
                tooltipId={tooltipIds.reduceMotion}
                onToggle={() => toggleFeature('reduceMotion')}
              />
              <Switch
                checked={readingGuide}
                label="Reading guide"
                tooltip="Shows a horizontal highlight band to support reading."
                tooltipId={tooltipIds.readingGuide}
                onToggle={() => toggleFeature('readingGuide')}
              />
            </section>

            <section className="a11y-section" aria-label="Text">
              <h3 className="a11y-section__title">Text</h3>
              <Switch
                checked={dyslexiaFont}
                label="Dyslexia font"
                tooltip="Uses OpenDyslexic for distinct letter shapes."
                tooltipId={tooltipIds.dyslexiaFont}
                onToggle={() => toggleFeature('dyslexiaFont')}
              />
              <Switch
                checked={enlargeText}
                label="Larger text"
                tooltip="Increases overall font scale modestly."
                tooltipId={tooltipIds.enlargeText}
                onToggle={() => toggleFeature('enlargeText')}
              />
              <Switch
                checked={increaseLineHeight}
                label="Increase line height"
                tooltip="Adds more vertical spacing between lines."
                tooltipId={tooltipIds.increaseLineHeight}
                onToggle={() => toggleFeature('increaseLineHeight')}
              />
              <Switch
                checked={increaseLetterSpacing}
                label="Increase letter spacing"
                tooltip="Improves readability by adding letter spacing."
                tooltipId={tooltipIds.increaseLetterSpacing}
                onToggle={() => toggleFeature('increaseLetterSpacing')}
              />

              <div className="a11y-option" style={{ position: 'relative' }}>
                <Icon title="Text alignment" />
                <div>
                  <div className="a11y-option__label">Text alignment</div>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {alignmentOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      role="switch"
                      aria-checked={textAlignment === opt.value}
                      aria-label={`Text alignment ${opt.label}`}
                      aria-describedby={tooltipIds.textAlignment}
                      className="btn btn--ghost"
                      onClick={() => setTextAlignment(opt.value)}
                      style={{ minHeight: 40, padding: '0.45rem 0.65rem' }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div id={tooltipIds.textAlignment} role="tooltip" className="a11y-tooltip">
                  Aligns main content text.
                </div>
              </div>
            </section>

            <section className="a11y-section" aria-label="Navigation">
              <h3 className="a11y-section__title">Navigation</h3>
              <Switch
                checked={underlineLinks}
                label="Underline links"
                tooltip="Always underline links (don’t rely only on color)."
                tooltipId={tooltipIds.underlineLinks}
                onToggle={() => toggleFeature('underlineLinks')}
              />
              <Switch
                checked={highlightLinks}
                label="Highlight links"
                tooltip="Adds a subtle highlight behind links."
                tooltipId={tooltipIds.highlightLinks}
                onToggle={() => toggleFeature('highlightLinks')}
              />
              <Switch
                checked={highlightFocus}
                label="Highlight focus"
                tooltip="Boosts the focus ring for keyboard navigation."
                tooltipId={tooltipIds.highlightFocus}
                onToggle={() => toggleFeature('highlightFocus')}
              />
            </section>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
