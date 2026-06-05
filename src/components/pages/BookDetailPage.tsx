import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useLibraryStore } from '../../store/useLibraryStore'
import { PageHeader } from '../molecules/PageHeader'
import { PageTransition } from '../templates/PageTransition'
import { Button } from '../atoms/Button'
import { Skeleton } from '../molecules/Skeleton'

/**
 * BookDetailPage (page)
 * - Nielsen: Help users recognize, diagnose, recover -> clear empty/error state if id missing.
 * - Gestalt (Proximity): metadata grouped under title.
 */

export function BookDetailPage() {
  const { bookId } = useParams()

  const { books, booksStatus, rentals, rentalsStatus, fetchBooks, fetchRentals, rentBook, returnBook } =
    useLibraryStore()

  useEffect(() => {
    if (booksStatus.state === 'idle') void fetchBooks()
    if (rentalsStatus.state === 'idle') void fetchRentals()
  }, [booksStatus.state, rentalsStatus.state, fetchBooks, fetchRentals])

  if (!bookId) {
    return (
      <PageTransition>
        <section className="surface surface--padded stack" aria-labelledby="page-title">
          <PageHeader title="Book not found" subtitle="Missing book id in the URL." />
          <p style={{ margin: 0 }}>Return to the book list and choose a title.</p>
        </section>
      </PageTransition>
    )
  }

  const isLoading = booksStatus.state === 'idle' || booksStatus.state === 'loading'
  const isError = booksStatus.state === 'error'
  const book = books.find((b) => b.id === bookId)
  const activeRental = rentals.find((r) => r.bookId === bookId && !r.returnedAtIso)
  const canRent = !!book && book.availableCopies > 0 && !activeRental
  const canReturn = !!activeRental

  return (
    <PageTransition>
      <section className="surface surface--padded stack" aria-labelledby="page-title">
        {isError ? (
          <>
            <PageHeader title="Book" subtitle={booksStatus.error ?? 'Failed to load book.'} />
            <Button type="button" onClick={() => void fetchBooks()}>
              Retry
            </Button>
          </>
        ) : isLoading ? (
          <>
            <PageHeader title="Book" subtitle={<span role="status">Loading details…</span>} />
            <Skeleton className="skeleton--title" />
            <Skeleton className="skeleton--meta" />
            <Skeleton className="skeleton--meta" />
          </>
        ) : !book ? (
          <>
            <PageHeader title="Book not found" subtitle="That book id doesn't exist." />
          </>
        ) : (
          <>
            <PageHeader title={book.title} subtitle={`${book.author} • ${book.year} • ${book.genre}`} />
            <p style={{ margin: 0 }}>{book.description}</p>

            <div className="badges" aria-label="Availability">
              <span className={book.availableCopies > 0 ? 'badge badge--success' : 'badge'}>
                {book.availableCopies} available
              </span>
              {activeRental ? <span className="badge badge--warning">Rented</span> : null}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <Button
                type="button"
                disabled={!canRent || rentalsStatus.state === 'loading'}
                aria-disabled={!canRent}
                onClick={() => void rentBook(book.id)}
              >
                Rent
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={!canReturn || rentalsStatus.state === 'loading'}
                aria-disabled={!canReturn}
                onClick={() => void returnBook(book.id)}
              >
                Return
              </Button>
            </div>
          </>
        )}
      </section>
    </PageTransition>
  )
}
