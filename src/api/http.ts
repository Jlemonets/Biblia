/**
 * Minimal fetch wrapper.
 * - Nielsen: Visibility of system status -> normalized error messages.
 * - Error prevention -> consistent JSON parsing and status handling.
 */

import { Capacitor } from '@capacitor/core'

export type ApiError = {
  status: number
  message: string
}

const DEFAULT_API_BASE = 'http://localhost:3001'

function getNativeDefaultApiBaseUrl() {
  // Capacitor Android emulator cannot reach the host via localhost.
  // Nielsen: Error prevention -> pick the most likely correct default for native targets.
  if (Capacitor?.isNativePlatform?.()) {
    const platform = Capacitor.getPlatform()
    if (platform === 'android') return 'http://10.0.2.2:3001'
  }

  return DEFAULT_API_BASE
}

export function getApiBaseUrl() {
  /**
   * Cross-platform API base selection
   * - Web/Tauri dev: localhost is correct.
   * - Android emulator: 10.0.2.2 maps to the host machine.
   * - Physical device: set VITE_API_URL to your machine's LAN IP (e.g. http://192.168.1.20:3001).
   */
  return import.meta.env.VITE_API_URL ?? getNativeDefaultApiBaseUrl()
}

export async function fetchJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const url = new URL(path, getApiBaseUrl()).toString()
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })

  if (!response.ok) {
    let message = response.statusText
    try {
      const data = (await response.json()) as unknown
      if (typeof data === 'object' && data !== null && 'message' in data) {
        const maybeMessage = (data as { message?: unknown }).message
        if (typeof maybeMessage === 'string') message = maybeMessage
      }
    } catch {
      // ignore
    }

    const error: ApiError = {
      status: response.status,
      message,
    }

    throw error
  }

  return (await response.json()) as T
}
