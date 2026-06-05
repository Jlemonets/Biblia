import { fetchJson } from './http'
import type { Rental } from '../types/library'

/**
 * Rentals API.
 * - Nielsen: Visibility of system status -> consistent request shape supports consistent UI states.
 */

export function listRentals(signal?: AbortSignal) {
  return fetchJson<Rental[]>('/rentals', { signal })
}

export function createRental(
  rental: Omit<Rental, 'id'>,
  signal?: AbortSignal,
) {
  return fetchJson<Rental>('/rentals', {
    method: 'POST',
    body: JSON.stringify(rental),
    signal,
  })
}

export function patchRental(
  rentalId: string,
  patch: Partial<Rental>,
  signal?: AbortSignal,
) {
  return fetchJson<Rental>(`/rentals/${encodeURIComponent(rentalId)}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
    signal,
  })
}
