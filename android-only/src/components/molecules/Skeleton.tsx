import clsx from 'clsx'

/**
 * Skeleton (molecule)
 * - Nielsen: Visibility of system status -> communicates loading without layout shifts.
 * - Gestalt (Continuity): preserves page structure so users can predict content placement.
 */

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={clsx('skeleton', className)} style={style} aria-hidden="true" />
}
