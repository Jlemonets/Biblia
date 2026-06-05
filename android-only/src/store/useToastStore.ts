import { create } from 'zustand'

/**
 * Toast store (Zustand)
 * - Nielsen: Visibility of system status -> lightweight global feedback (success/error).
 * - Nielsen: Error recovery -> actionable messages without blocking the user.
 * - Accessibility: toasts are announced via aria-live in the ToastStack.
 */

type ToastKind = 'success' | 'error' | 'info'

export type Toast = {
  id: string
  kind: ToastKind
  title: string
  description?: string
  createdAt: number
  durationMs?: number
}

type ToastState = {
  toasts: Toast[]
  push: (toast: Omit<Toast, 'id' | 'createdAt'>) => string
  remove: (id: string) => void
  clear: () => void
}

function uid() {
  return `t_${Math.random().toString(16).slice(2)}_${Date.now()}`
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],

  push(toast) {
    const id = uid()
    const durationMs = toast.durationMs ?? (toast.kind === 'error' ? 7000 : 3500)

    set({
      toasts: [
        {
          ...toast,
          id,
          createdAt: Date.now(),
          durationMs,
        },
        ...get().toasts,
      ].slice(0, 4),
    })

    if (durationMs > 0) {
      window.setTimeout(() => {
        get().remove(id)
      }, durationMs)
    }

    return id
  },

  remove(id) {
    set({ toasts: get().toasts.filter((t) => t.id !== id) })
  },

  clear() {
    set({ toasts: [] })
  },
}))

/**
 * Convenience API so non-React code (e.g. other stores) can emit toasts.
 */
export const toast = {
  success(title: string, description?: string) {
    useToastStore.getState().push({ kind: 'success', title, description })
  },
  error(title: string, description?: string) {
    useToastStore.getState().push({ kind: 'error', title, description })
  },
  info(title: string, description?: string) {
    useToastStore.getState().push({ kind: 'info', title, description })
  },
}
