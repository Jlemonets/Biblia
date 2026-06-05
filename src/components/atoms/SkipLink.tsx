import clsx from 'clsx'

/**
 * SkipLink (atom)
 * - Nielsen: Flexibility & efficiency -> lets keyboard/screen-reader users skip repeated nav.
 * - WCAG 2.4.1 Bypass Blocks -> direct jump to main content.
 */

export function SkipLink({ href = '#main', label = 'Skip to content' }: { href?: string; label?: string }) {
  return (
    <a href={href} className={clsx('skip-link')}>
      {label}
    </a>
  )
}
