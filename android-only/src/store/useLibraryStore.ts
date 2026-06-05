import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ApiError } from '../api/http'
import type { Book, Profile, Rental, ThemePreference } from '../types/library'
import * as booksApi from '../api/books'
import * as rentalsApi from '../api/rentals'
import * as profileApi from '../api/profile'
import { toast } from './useToastStore'

/**
 * Library store (Zustand)
 * - Requirement: all state management in Zustand.
 * - Nielsen: Visibility of system status -> explicit loading/error fields per resource.
 * - Nielsen: Error recovery -> retry-friendly actions.
 */

type LoadState = 'idle' | 'loading' | 'success' | 'error'

type ResourceState = {
  state: LoadState
  error?: string
}

type LibraryState = {
  // Server-backed data
  books: Book[]
  rentals: Rental[]
  profile?: Profile

  // Draft state (kept in Zustand to satisfy the "all state in Zustand" constraint)
  profileDraft: {
    name: string
    email: string
    theme: ThemePreference
  }

  // UI/resource states
  booksStatus: ResourceState
  rentalsStatus: ResourceState
  profileStatus: ResourceState

  // Actions
  fetchBooks: () => Promise<void>
  fetchRentals: () => Promise<void>
  fetchProfile: () => Promise<void>

  setProfileDraftField: (field: 'name' | 'email' | 'theme', value: string) => void
  saveProfileDraft: () => Promise<void>

  rentBook: (bookId: string) => Promise<void>
  returnBook: (bookId: string) => Promise<void>
}

function formatError(error: unknown) {
  const apiError = error as Partial<ApiError> | undefined
  return apiError?.message ?? 'Something went wrong. Please try again.'
}

function nowIso() {
  return new Date().toISOString()
}

function addDaysIso(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

function optimisticRentalId(bookId: string) {
  return `local_${bookId}_${Date.now()}`
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      books: [],
      rentals: [],
      profile: undefined,

      profileDraft: {
        name: '',
        email: '',
        theme: 'dark',
      },

      booksStatus: { state: 'idle' },
      rentalsStatus: { state: 'idle' },
      profileStatus: { state: 'idle' },

      async fetchBooks() {
        set({ booksStatus: { state: 'loading' } })
        try {
          const controller = new AbortController()
          const books = await booksApi.listBooks(controller.signal)
          set({ books, booksStatus: { state: 'success' } })
        } catch (e) {
          set({ booksStatus: { state: 'error', error: formatError(e) } })
        }
      },

      async fetchRentals() {
        set({ rentalsStatus: { state: 'loading' } })
        try {
          const controller = new AbortController()
          const rentals = await rentalsApi.listRentals(controller.signal)
          set({ rentals, rentalsStatus: { state: 'success' } })
        } catch (e) {
          set({ rentalsStatus: { state: 'error', error: formatError(e) } })
        }
      },

      async fetchProfile() {
        set({ profileStatus: { state: 'loading' } })
        try {
          const controller = new AbortController()
          const profile = await profileApi.getProfile(controller.signal)
          set({
            profile,
            profileDraft: {
              name: profile.name,
              email: profile.email,
              theme: profile.theme,
            },
            profileStatus: { state: 'success' },
          })

          document.documentElement.dataset.theme = profile.theme
        } catch (e) {
          set({ profileStatus: { state: 'error', error: formatError(e) } })
        }
      },

      setProfileDraftField(field, value) {
        set({
          profileDraft: {
            ...get().profileDraft,
            [field]: value,
          },
        })

        if (field === 'theme' && (value === 'dark' || value === 'light')) {
          document.documentElement.dataset.theme = value
        }
      },

      async saveProfileDraft() {
        const draft = get().profileDraft
        set({ profileStatus: { state: 'loading' } })
        try {
          const controller = new AbortController()
          const profile = await profileApi.patchProfile(
            {
              name: draft.name,
              email: draft.email,
              theme: draft.theme,
            },
            controller.signal,
          )
          set({ profile, profileStatus: { state: 'success' } })
          document.documentElement.dataset.theme = profile.theme
        } catch (e) {
          set({ profileStatus: { state: 'error', error: formatError(e) } })
        }
      },

      async rentBook(bookId) {
        // Nielsen: Error prevention -> block if already rented.
        const active = get().rentals.some(
          (r) => r.bookId === bookId && !r.returnedAtIso,
        )
        if (active) return

        const previousBooks = get().books
        const previousRentals = get().rentals

        const book = previousBooks.find((b) => b.id === bookId)
        if (!book || book.availableCopies <= 0) {
          toast.info('Unavailable', 'No copies available to rent right now.')
          return
        }

        // Optimistic UI: show rental immediately and decrement available copies.
        const optimistic: Rental = {
          id: optimisticRentalId(bookId),
          bookId,
          userId: 'me',
          rentedAtIso: nowIso(),
          dueAtIso: addDaysIso(14),
        }

        set({
          rentalsStatus: { state: 'loading' },
          rentals: [optimistic, ...previousRentals],
          books: previousBooks.map((b) =>
            b.id === bookId
              ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) }
              : b,
          ),
        })

        try {
          const controller = new AbortController()
          const rental = await rentalsApi.createRental(
            {
              bookId,
              userId: 'me',
              rentedAtIso: nowIso(),
              dueAtIso: addDaysIso(14),
            },
            controller.signal,
          )

          // Replace optimistic rental with server rental.
          set({
            rentals: get().rentals.map((r) => (r.id.startsWith('local_') && r.bookId === bookId ? rental : r)),
            rentalsStatus: { state: 'success' },
          })

          // Best-effort: sync availableCopies on server (keep optimistic UI if it fails).
          await booksApi.patchBook(bookId, {
            availableCopies: Math.max(0, book.availableCopies - 1),
          })

          toast.success('Rented', `You rented “${book.title}”.`)
        } catch (e) {
          // Roll back optimistic changes.
          set({
            rentalsStatus: { state: 'error', error: formatError(e) },
            rentals: previousRentals,
            books: previousBooks,
          })
          toast.error('Rental failed', formatError(e))
        }
      },

      async returnBook(bookId) {
        const rental = get().rentals.find(
          (r) => r.bookId === bookId && !r.returnedAtIso,
        )
        if (!rental) return

        const previousBooks = get().books
        const previousRentals = get().rentals

        // Optimistic UI: mark returned and increment available copies.
        set({
          rentalsStatus: { state: 'loading' },
          rentals: previousRentals.map((r) =>
            r.id === rental.id ? { ...r, returnedAtIso: nowIso() } : r,
          ),
          books: previousBooks.map((b) =>
            b.id === bookId ? { ...b, availableCopies: b.availableCopies + 1 } : b,
          ),
        })
        try {
          const controller = new AbortController()
          const updatedRental = await rentalsApi.patchRental(
            rental.id,
            { returnedAtIso: nowIso() },
            controller.signal,
          )

          set({
            rentals: get().rentals.map((r) => (r.id === updatedRental.id ? updatedRental : r)),
            rentalsStatus: { state: 'success' },
          })

          // Best-effort: sync availableCopies on server.
          const book = previousBooks.find((b) => b.id === bookId)
          if (book) {
            await booksApi.patchBook(bookId, {
              availableCopies: book.availableCopies + 1,
            })
          }

          toast.success('Returned', 'Book returned successfully.')
        } catch (e) {
          set({
            rentalsStatus: { state: 'error', error: formatError(e) },
            rentals: previousRentals,
            books: previousBooks,
          })
          toast.error('Return failed', formatError(e))
        }
      },
    }),
    {
      name: 'biblioteca-store',
      partialize: (state) => ({
        // Persist user preference/draft. Server data is fetched each session.
        profileDraft: state.profileDraft,
      }),
    },
  ),
)
