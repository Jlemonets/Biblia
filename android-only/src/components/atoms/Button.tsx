import { Slot } from '@radix-ui/react-slot'
import clsx from 'clsx'
import type { ComponentPropsWithoutRef } from 'react'

/**
 * Button (atom)
 * - Nielsen: Consistency & standards -> one button component, one interaction pattern.
 * - Nielsen: Error prevention -> enforces button semantics by default.
 * - Gestalt (Similarity): consistent primary action styling across pages.
 */

type ButtonProps = ComponentPropsWithoutRef<'button'> & {
  asChild?: boolean
  variant?: 'primary' | 'ghost'
}

export function Button({ asChild, className, variant = 'primary', ...props }: ButtonProps) {
  const Component = asChild ? Slot : 'button'

  return (
    <Component
      className={clsx(
        variant === 'primary' ? 'btn' : 'btn btn--ghost',
        className,
      )}
      {...props}
    />
  )
}
