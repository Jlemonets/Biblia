import { AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'
import {
  HashRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { focusPageHeading } from './lib/a11y'
import { AppErrorBoundary } from './components/organisms/AppErrorBoundary'
import { AppShell } from './components/templates/AppShell'
import { AccessibilityProvider } from './providers/AccessibilityProvider'
import { AccessibilityToggle } from './components/accessibility/AccessibilityToggle'
import { LandingPage } from './components/pages/LandingPage'
import { BooksPage } from './components/pages/BooksPage'
import { BookDetailPage } from './components/pages/BookDetailPage'
import { FavoritesPage } from './components/pages/FavoritesPage'
import { DashboardPage } from './components/pages/DashboardPage'
import { ProfilePage } from './components/pages/ProfilePage'
import { NotFoundPage } from './components/pages/NotFoundPage'

/**
 * App (Phase 2)
 * - Cross-platform: HashRouter avoids server-side rewrites (web) and works cleanly in Tauri/Capacitor.
 * - Nielsen: Consistency & standards -> one routing map and one shell.
 * - Accessibility: focus moves to the new page title on navigation.
 */

function AnimatedRoutes() {
  const location = useLocation()

  useEffect(() => {
    focusPageHeading('page-title')
  }, [location.pathname])

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route element={<AppShell />}>
          <Route index element={<LandingPage />} />
          <Route path="books" element={<BooksPage />} />
          <Route path="books/:bookId" element={<BookDetailPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AccessibilityProvider>
        <HashRouter>
          <AnimatedRoutes />
        </HashRouter>

        {/* Desktop-only floating entry point (mobile uses hamburger menu item). */}
        <AccessibilityToggle variant="floating" />
      </AccessibilityProvider>
    </AppErrorBoundary>
  )
}

