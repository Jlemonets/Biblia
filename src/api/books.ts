import { fetchJson } from './http'
import type { Book } from '../types/library'

/**
 * Books API.
 * - Nielsen: Consistency & standards -> all book requests go through one module.
 */

export function listBooks(signal?: AbortSignal) {
  return fetchJson<Book[]>('/books', { signal })
}

export function getBook(bookId: string, signal?: AbortSignal) {
  return fetchJson<Book>(`/books/${encodeURIComponent(bookId)}`, { signal })
}

export function patchBook(
  bookId: string,
  patch: Partial<Book>,
  signal?: AbortSignal,
) {
  return fetchJson<Book>(`/books/${encodeURIComponent(bookId)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
    signal,
  })
}
