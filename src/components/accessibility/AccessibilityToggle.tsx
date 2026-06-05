import { useCallback, useId, useState } from 'react'
import { Accessibility } from 'lucide-react'
import { AccessibilityPanel } from './AccessibilityPanel'

/**
 * AccessibilityToggle
 *
 * Design decisions:
 * - Use a real <button> so Enter/Space behavior is native and reliable.
 * - Keep panel open-state local (not persisted) so preferences remain separate from transient UI.
 */

export type AccessibilityToggleVariant = 'floating' | 'menu'

export function AccessibilityToggle({
  variant = 'floating',
  onActivated,
}: {
  variant?: AccessibilityToggleVariant
  /** Optional hook for parent menus (e.g., close hamburger menu after opening). */
  onActivated?: () => void
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  const toggleOpen = useCallback(() => {
    setOpen((v) => !v)
    onActivated?.()
  }, [onActivated])

  const close = useCallback(() => setOpen(false), [])

  const button = (
    <button
      type="button"
      className={variant === 'floating' ? 'btn btn--ghost' : 'btn btn--ghost'}
      aria-label={open ? 'Close accessibility settings' : 'Open accessibility settings'}
      aria-expanded={open}
      aria-controls={panelId}
      onClick={toggleOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          toggleOpen()
        }
      }}
      style={
        variant === 'menu'
          ? {
              width: '100%',
              display: 'inline-flex',
              justifyContent: 'flex-start',
              gap: '0.6rem',
              alignItems: 'center',
            }
          : { display: 'inline-flex', gap: '0.6rem', alignItems: 'center' }
      }
    >
      <Accessibility aria-hidden="true" size={18} />
      <span>Accessibility</span>
    </button>
  )

  return (
    <>
      {variant === 'floating' ? <div className="a11y-floating-toggle">{button}</div> : button}
      <AccessibilityPanel id={panelId} open={open} onClose={close} />
    </>
  )
}
