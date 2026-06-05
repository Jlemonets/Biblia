import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLibraryStore } from '../../store/useLibraryStore'
import { useFavoritesStore } from '../../store/useFavoritesStore'
import { PageHeader } from '../molecules/PageHeader'
import { PageTransition } from '../templates/PageTransition'
import { EmptyState } from '../molecules/EmptyState'
import { BookCard } from '../molecules/BookCard'
import { Button } from '../atoms/Button'

export function FavoritesPage() {
  const { books, booksStatus, fetchBooks } = useLibraryStore()
  const { favorites } = useFavoritesStore()

  useEffect(() => {
    if (booksStatus.state === 'idle') void fetchBooks()
  }, [booksStatus.state, fetchBooks])

  const favoriteBooks = books.filter((b) => favorites.has(b.id))
  const isLoading = booksStatus.state === 'idle' || booksStatus.state === 'loading'

  return (
    <PageTransition>
      <PageHeader
        title="Favorites"
        subtitle={`${favoriteBooks.length} books saved`}
      />

      <section className="surface surface--padded stack" aria-label="Favorites list">
        {isLoading ? (
          <p>Loading...</p>
        ) : favoriteBooks.length === 0 ? (
          <EmptyState
            title="No favorites yet"
            description="Mark books as favorite to see them here."
            action={
              <Button type="button" onClick={() => window.location.hash = '#/books'}>
                Browse Books
              </Button>
            }
          />
        ) : (
          <ul className="stack" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {favoriteBooks.map((b, index) => (
              <motion.li
                key={b.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, delay: Math.min(index * 0.02, 0.2) }}
                className="row"
              >
                <BookCard book={b} canRent={true} canReturn={false} isRented={false} isBusy={false} onRent={() => {}} onReturn={() => {}} />
              </motion.li>
            ))}
          </ul>
        )}
      </section>
    </PageTransition>
  )
}
