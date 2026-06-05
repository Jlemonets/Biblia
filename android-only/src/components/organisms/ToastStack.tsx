import { AnimatePresence, motion } from 'framer-motion'
import { useToastStore } from '../../store/useToastStore'

/**
 * ToastStack (organism)
 * - Nielsen: Visibility of system status -> non-blocking feedback for actions.
 * - Gestalt (Common region): grouped stack in one corner forms a predictable status area.
 * - Accessibility: aria-live announces updates; close button is keyboard operable.
 */

export function ToastStack() {
  const { toasts, remove } = useToastStore()

  return (
    <div className="toast-region" aria-live="polite" aria-relevant="additions removals">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={`toast toast--${t.kind}`}
            role={t.kind === 'error' ? 'alert' : 'status'}
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          >
            <div className="toast__content">
              <div className="toast__title">{t.title}</div>
              {t.description ? <div className="toast__desc">{t.description}</div> : null}
            </div>
            <button
              type="button"
              className="toast__close"
              onClick={() => remove(t.id)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
