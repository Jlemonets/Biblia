import { fetchJson } from './http'
import type { Profile } from '../types/library'

/**
 * Profile API.
 * - Nielsen: User control & freedom -> centralized profile mutations.
 */

export function getProfile(signal?: AbortSignal) {
  return fetchJson<Profile>('/profile', { signal })
}

export function patchProfile(patch: Partial<Profile>, signal?: AbortSignal) {
  return fetchJson<Profile>('/profile', {
    method: 'PATCH',
    body: JSON.stringify(patch),
    signal,
  })
}
