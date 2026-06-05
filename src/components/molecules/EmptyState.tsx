import type { ReactNode } from 'react'

/**
 * EmptyState (molecule)
 * - Nielsen: Help users recognize, diagnose, recover -> clear messaging and a next step.
 * - Gestalt (Closure): a bounded card area helps users interpret "nothing here" as a valid state.
 */

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="empty" role="status" aria-live="polite">
      <div className="empty__title">{title}</div>
      {description ? <div className="empty__desc">{description}</div> : null}
      {action ? <div className="empty__action">{action}</div> : null}
    </div>
  )
}
