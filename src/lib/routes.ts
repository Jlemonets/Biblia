/**
 * Central route definitions.
 * - Nielsen: Consistency & standards -> route paths/labels in one place.
 * - Nielsen: Recognition rather than recall -> named constants instead of magic strings.
 */

export const routes = {
  landing: '/',
  books: '/books',
  bookDetail: (bookId: string) => `/books/${bookId}`,
  dashboard: '/dashboard',
  profile: '/profile',
} as const

export const navItems = [
  { to: routes.landing, label: 'Home' },
  { to: routes.books, label: 'Books' },
  { to: routes.dashboard, label: 'Dashboard' },
  { to: routes.profile, label: 'Profile' },
] as const
