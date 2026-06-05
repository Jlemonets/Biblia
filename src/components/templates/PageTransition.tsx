import { motion } from 'framer-motion'
import type { PropsWithChildren } from 'react'

/**
 * PageTransition (template)
 * - Nielsen: Visibility of system status -> route changes feel responsive.
 * - Nielsen: Aesthetic & minimalist design -> subtle motion, not distracting.
 * - Accessibility: respects prefers-reduced-motion automatically via Framer Motion.
 */

export function PageTransition({ children }: PropsWithChildren) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className="stack"
      style={{ gap: 'var(--space-6)', paddingBlock: 'var(--space-10)' }}
    >
      {children}
    </motion.section>
  )
}
