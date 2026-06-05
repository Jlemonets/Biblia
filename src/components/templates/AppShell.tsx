import { useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { navItems } from '../../lib/routes'
import { SkipLink } from '../atoms/SkipLink'
import { AppNavLink } from '../atoms/AppNavLink'
import { ToastStack } from '../organisms/ToastStack'
import { AccessibilityToggle } from '../accessibility/AccessibilityToggle'
import { BottomNav } from '../organisms/BottomNav'

/**
 * AppShell (template)
 * - Nielsen: Consistency & standards -> persistent navigation across pages.
 * - WCAG: Landmarks (header/nav/main) help screen readers jump quickly.
 * - Gestalt (Similarity/Proximity): nav items are grouped and visually consistent.
 */

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const mobileDialogRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    // Focus the menu container for reliable keyboard navigation.
    mobileDialogRef.current?.focus()
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  return (
    <>
      <SkipLink />
      <header className="app-header" role="banner">
        <div className="container app-header__inner">
          <a className="brand" href="#/" aria-label="Biblioteca home">
            Biblioteca
          </a>

          <button
            type="button"
            className="btn btn--ghost app-menu-btn"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="app-mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            Menu
          </button>

          <nav aria-label="Primary" className="app-nav">
            {navItems.map((item) => (
              <AppNavLink key={item.to} to={item.to} end>
                {item.label}
              </AppNavLink>
            ))}
          </nav>
        </div>
      </header>

      {mobileOpen ? (
        <>
          <div className="app-mobile-menu-backdrop" onMouseDown={() => setMobileOpen(false)} aria-hidden="true" />
          <div
            id="app-mobile-menu"
            ref={(el) => {
              mobileDialogRef.current = el
            }}
            className="app-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            tabIndex={-1}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <strong>Menu</strong>
              <button type="button" className="btn btn--ghost" onClick={() => setMobileOpen(false)}>
                Close
              </button>
            </div>

            {/* Requirement: top menu item on mobile. */}
            <AccessibilityToggle variant="menu" onActivated={() => setMobileOpen(false)} />

            <nav aria-label="Primary mobile" className="app-mobile-nav">
              {navItems.map((item) => (
                <AppNavLink key={item.to} to={item.to} end onClick={() => setMobileOpen(false)}>
                  {item.label}
                </AppNavLink>
              ))}
            </nav>
          </div>
        </>
      ) : null}

      <main id="main" className="container" role="main">
        <Outlet />
      </main>

      <BottomNav />
      <ToastStack />
    </>
  )
}
