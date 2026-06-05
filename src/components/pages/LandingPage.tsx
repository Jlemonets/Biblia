import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../molecules/PageHeader'
import { PageTransition } from '../templates/PageTransition'
import { Button } from '../atoms/Button'
import { routes } from '../../lib/routes'
import { useLibraryStore } from '../../store/useLibraryStore'
import { Skeleton } from '../molecules/Skeleton'
import { EmptyState } from '../molecules/EmptyState'

/**
 * LandingPage (page)
 * - Nielsen: Match between system and real world -> plain-language value proposition.
 * - Gestalt (Figure/Ground): strong surface contrast highlights the primary content block.
 */

export function LandingPage() {
  /**
   * Landing as a status overview
   * - Nielsen: Visibility of system status -> show what the system knows (books/rentals/profile).
   * - Gestalt (Common region): metrics grouped into a predictable block.
   */
  const {
    profile,
    profileStatus,
    books,
    booksStatus,
    rentals,
    rentalsStatus,
    fetchProfile,
    fetchBooks,
    fetchRentals,
  } = useLibraryStore()

  useEffect(() => {
    if (profileStatus.state === 'idle') void fetchProfile()
    if (booksStatus.state === 'idle') void fetchBooks()
    if (rentalsStatus.state === 'idle') void fetchRentals()
  }, [profileStatus.state, booksStatus.state, rentalsStatus.state, fetchProfile, fetchBooks, fetchRentals])

  const isLoading =
    profileStatus.state === 'idle' ||
    profileStatus.state === 'loading' ||
    booksStatus.state === 'idle' ||
    booksStatus.state === 'loading' ||
    rentalsStatus.state === 'idle' ||
    rentalsStatus.state === 'loading'

  const activeRentals = rentals.filter((r) => !r.returnedAtIso)

  return (
    <PageTransition>
      <section className="surface surface--padded stack" aria-labelledby="page-title">
        <PageHeader
          title="Rent books effortlessly"
          subtitle="Browse, rent, and track your rentals across devices."
        />
        <div className="stack" style={{ gap: 'var(--space-3)' }}>
          {isLoading ? (
            <div className="grid" role="list" aria-label="Loading overview">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} role="listitem" className="metric">
                  <Skeleton className="skeleton--meta" />
                  <Skeleton className="skeleton--title" />
                </div>
              ))}
            </div>
          ) : profileStatus.state === 'error' || booksStatus.state === 'error' || rentalsStatus.state === 'error' ? (
            <EmptyState
              title="Can’t load data right now"
              description={
                <span>
                  {profileStatus.error ?? booksStatus.error ?? rentalsStatus.error ?? 'Please try again.'}
                </span>
              }
              action={
                <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                  <Button type="button" onClick={() => void fetchBooks()}>
                    Retry books
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => void fetchRentals()}>
                    Retry rentals
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="grid" role="list" aria-label="Overview">
              <div role="listitem" className="metric">
                <div className="muted">Signed in as</div>
                <div className="h2">{profile?.name ?? '—'}</div>
              </div>
              <div role="listitem" className="metric">
                <div className="muted">Books available</div>
                <div className="h2">{books.reduce((a, b) => a + b.availableCopies, 0)}</div>
              </div>
              <div role="listitem" className="metric">
                <div className="muted">Active rentals</div>
                <div className="h2">{activeRentals.length}</div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <Button asChild>
              <Link to={routes.books}>Browse books</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to={routes.dashboard}>View dashboard</Link>
            </Button>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
