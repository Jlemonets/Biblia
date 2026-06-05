/**
 * Domain types.
 * - Nielsen: Consistency & standards -> shared types across API/store/UI.
 * - Error prevention -> compile-time constraints reduce runtime UI mistakes.
 */

export type ThemePreference = 'dark' | 'light'

export type Profile = {
  id: 'me'
  name: string
  email: string
  membership: 'Standard' | 'Premium'
  theme: ThemePreference
}

export type Book = {
  id: string
  title: string
  author: string
  year: number
  genre: string
  description: string
  coverColor: string
  availableCopies: number
}

export type Rental = {
  id: string
  bookId: string
  userId: 'me'
  rentedAtIso: string
  dueAtIso: string
  returnedAtIso?: string
}
