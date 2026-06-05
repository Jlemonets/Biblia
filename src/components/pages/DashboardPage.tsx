import { PageHeader } from '../molecules/PageHeader'
import { PageTransition } from '../templates/PageTransition'
import { Skeleton } from '../molecules/Skeleton'
import { useEffect } from 'react'
import { useLibraryStore } from '../../store/useLibraryStore'
import { Button } from '../atoms/Button'
import { EmptyState } from '../molecules/EmptyState'
import { Link } from 'react-router-dom'
import { routes } from '../../lib/routes'

// Capture a stable "now" for this module load.
// Nielsen: Consistency -> the dashboard's "due soon" count doesn't flicker on rerenders.
const NOW_MS = Date.now()

/**
 * DashboardPage (page)
 * - Nielsen: Visibility of system status -> shows loading placeholders for metrics.
 * - Gestalt (Common region): metrics grouped in a single surface.
 */

export function DashboardPage() {
  const { rentals, rentalsStatus, books, booksStatus, fetchRentals, fetchBooks } = useLibraryStore()

  useEffect(() => {
    if (rentalsStatus.state === 'idle') void fetchRentals()
    if (booksStatus.state === 'idle') void fetchBooks()
  }, [rentalsStatus.state, booksStatus.state, fetchRentals, fetchBooks])

  const isLoading =
    rentalsStatus.state === 'idle' ||
    rentalsStatus.state === 'loading' ||
    booksStatus.state === 'idle' ||
    booksStatus.state === 'loading'

  const isError = rentalsStatus.state === 'error' || booksStatus.state === 'error'

  const activeRentals = rentals.filter((r) => !r.returnedAtIso)
  const dueSoonCount = activeRentals.filter((r) => {
    const due = new Date(r.dueAtIso).getTime()
    const inThreeDays = NOW_MS + 3 * 24 * 60 * 60 * 1000
    return due <= inThreeDays
  }).length

  const availableBooks = books.reduce((acc, b) => acc + b.availableCopies, 0)

  return (
    <PageTransition>
      <PageHeader title="Dashboard" subtitle="Your rentals at a glance." />

      <section className="surface surface--padded stack" aria-label="Dashboard metrics">
        {isError ? (
          <div role="alert" className="stack" style={{ gap: 'var(--space-3)' }}>
            <p style={{ margin: 0 }}>
              {rentalsStatus.error ?? booksStatus.error ?? 'Failed to load dashboard data.'}
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <Button type="button" onClick={() => void fetchRentals()}>
                Retry rentals
              </Button>
              <Button type="button" variant="ghost" onClick={() => void fetchBooks()}>
                Retry books
              </Button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="grid" role="list">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} role="listitem" className="metric">
                <Skeleton className="skeleton--meta" />
                <Skeleton className="skeleton--title" />
              </div>
            ))}
          </div>
        ) : activeRentals.length === 0 ? (
          <EmptyState
            title="No active rentals"
            description="Browse books to start a rental and it will appear here."
            action={
              <Button asChild>
                <Link to={routes.books}>Browse books</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid" role="list">
            <div role="listitem" className="metric">
              <div className="muted">Active rentals</div>
              <div className="h2">{activeRentals.length}</div>
            </div>
            <div role="listitem" className="metric">
              <div className="muted">Due soon (3 days)</div>
              <div className="h2">{dueSoonCount}</div>
            </div>
            <div role="listitem" className="metric">
              <div className="muted">Available copies</div>
              <div className="h2">{availableBooks}</div>
            </div>
          </div>
        )}
      </section>
    </PageTransition>
  )
}
