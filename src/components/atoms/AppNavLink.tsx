import clsx from 'clsx'
import { NavLink, type NavLinkProps } from 'react-router-dom'

/**
 * AppNavLink (atom)
 * - Nielsen: Visibility of system status -> active styling shows "where am I".
 * - Gestalt (Similarity): nav items share shape; active state is a consistent deviation.
 */

export function AppNavLink({ className, ...props }: NavLinkProps) {
  return (
    <NavLink
      {...props}
      className={({ isActive }) =>
        clsx('nav-link', isActive && 'nav-link--active', className)
      }
    />
  )
}
