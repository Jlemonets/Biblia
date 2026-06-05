import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { routes } from '../../lib/routes'
import { useFavoritesStore } from '../../store/useFavoritesStore'
import type { Book } from '../../types/library'
import { Button } from '../atoms/Button'

/**
 * BookCard (molecule)
 *
 * Accessibility decisions:
 * - Typography uses existing global tokens, which are now multiplied by `--a11y-font-size-multiplier`.
 * - The cover is a non-essential visual element; we expose a text replacement via `data-alt` so
 *   "Hide images" can replace it with meaningful text.
 */

export function BookCard({
  book,
  canRent,
  canReturn,
  isRented,
  isBusy,
  onRent,
  onReturn,
}: {
  book: Book
  canRent: boolean
  canReturn: boolean
  isRented: boolean
  isBusy: boolean
  onRent: () => void
  onReturn: () => void
}) {
  const { isFavorite, toggleFavorite } = useFavoritesStore()
  const isFav = isFavorite(book.id)

  return (
    <div className="book-row">
      <div className="book-row__meta" style={{ display: 'grid', gridTemplateColumns: '48px 1fr', gap: 'var(--space-3)' }}>
        <div
          aria-hidden="true"
          data-alt={`Cover: ${book.title}`}
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            background: book.coverColor,
            border: '1px solid var(--color-border)',
          }}
        />

        <div>
          <div className="book-row__title">
            <Link to={routes.bookDetail(book.id)}>{book.title}</Link>
          </div>
          <div className="muted">
            {book.author} • {book.year} • {book.genre}
          </div>
          <div className="badges" aria-label="Availability">
            <span className={canRent ? 'badge badge--success' : 'badge'}>{book.availableCopies} available</span>
            {isRented ? <span className="badge badge--warning">Rented</span> : null}
          </div>
        </div>
      </div>

      <div className="book-row__actions" aria-label={`Actions for ${book.title}`}>
        <Button
          type="button"
          variant="ghost"
          onClick={() => toggleFavorite(book.id)}
          title={isFav ? 'Remove from favorites' : 'Add to favorites'}
          style={{
            padding: 'var(--space-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isFav ? 'var(--color-danger)' : 'var(--color-text-muted)',
          }}
        >
          <Heart size={20} fill={isFav ? 'currentColor' : 'none'} />
        </Button>
        <Button type="button" disabled={!canRent || isBusy} aria-disabled={!canRent} onClick={onRent}>
          Rent
        </Button>
        <Button type="button" variant="ghost" disabled={!canReturn || isBusy} aria-disabled={!canReturn} onClick={onReturn}>
          Return
        </Button>
      </div>
    </div>
  )
}
