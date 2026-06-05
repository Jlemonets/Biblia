import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { useLibraryStore } from '../../store/useLibraryStore'
import { PageHeader } from '../molecules/PageHeader'
import { PageTransition } from '../templates/PageTransition'
import { Skeleton } from '../molecules/Skeleton'
import { Button } from '../atoms/Button'
import { EmptyState } from '../molecules/EmptyState'
import { BookCard } from '../molecules/BookCard'

/**
 * BooksPage (page)
 * - Nielsen: Recognition rather than recall -> list scan pattern with clear titles.
 * - Gestalt (Similarity): repeated card rows look uniform.
 * - Loading state included now; later will be driven by JSON Server fetch.
 */

export function BooksPage() {
  /**
   * Data loading
   * - Nielsen: Visibility of system status -> explicit loading/error UI.
   * - Error recovery -> retry button.
   */
  const { books, booksStatus, rentals, rentalsStatus, fetchBooks, fetchRentals, rentBook, returnBook } =
    useLibraryStore()

  useEffect(() => {
    if (booksStatus.state === 'idle') void fetchBooks()
    if (rentalsStatus.state === 'idle') void fetchRentals()
  }, [booksStatus.state, rentalsStatus.state, fetchBooks, fetchRentals])

  const isLoading = booksStatus.state === 'idle' || booksStatus.state === 'loading'
  const isError = booksStatus.state === 'error'

  return (
    <PageTransition>
      <PageHeader title="Books" subtitle="Find your next read." />

      <section className="surface surface--padded stack" aria-label="Book list">
        {isError ? (
          <div role="alert" className="stack" style={{ gap: 'var(--space-3)' }}>
            <p style={{ margin: 0 }}>
              {booksStatus.error ?? 'Failed to load books.'}
            </p>
            <Button type="button" onClick={() => void fetchBooks()}>
              Retry
            </Button>
          </div>
        ) : isLoading ? (
          <div className="stack" style={{ gap: 'var(--space-3)' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="row">
                <Skeleton className="skeleton--title" />
                <Skeleton className="skeleton--meta" />
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <EmptyState
            title="No books yet"
            description="Reset the demo data or add books in db.json."
            action={
              <Button type="button" onClick={() => void fetchBooks()}>
                Refresh
              </Button>
            }
          />
        ) : (
          <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {books.map((b, index) => {
              const activeRental = rentals.find((r) => r.bookId === b.id && !r.returnedAtIso)
              const canRent = !activeRental && b.availableCopies > 0
              const canReturn = !!activeRental

              return (
                <motion.li
                  key={b.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: Math.min(index * 0.02, 0.2) }}
                  className="row"
                >
                  <BookCard
                    book={b}
                    canRent={canRent}
                    canReturn={canReturn}
                    isRented={!!activeRental}
                    isBusy={rentalsStatus.state === 'loading'}
                    onRent={() => void rentBook(b.id)}
                    onReturn={() => void returnBook(b.id)}
                  />
                </motion.li>
              )
            })}
          </ul>
        )}
      </section>
    </PageTransition>
  )
}
