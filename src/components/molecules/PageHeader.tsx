import type { ReactNode } from 'react'

/**
 * PageHeader (molecule)
 * - Gestalt (Proximity): title + supporting text are grouped to communicate hierarchy.
 * - Nielsen: Recognition rather than recall -> clear page title anchors the user.
 */

export function PageHeader({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <header className="stack" style={{ gap: 'var(--space-2)' }}>
      <h1 id="page-title" className="h1">
        {title}
      </h1>
      {subtitle ? (
        <p className="muted" style={{ margin: 0 }}>
          {subtitle}
        </p>
      ) : null}
    </header>
  )
}
