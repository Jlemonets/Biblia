/**
 * Accessibility utilities.
 * - Nielsen: Visibility of system status -> moving focus communicates navigation occurred.
 * - WCAG: Keyboard operability -> focus the new page's heading after route changes.
 */

export function focusPageHeading(headingId = 'page-title') {
  const element = document.getElementById(headingId)
  if (!element) return

  // Ensure programmatic focus works even if the element isn't normally focusable.
  if (!element.hasAttribute('tabindex')) {
    element.setAttribute('tabindex', '-1')
  }

  ;(element as HTMLElement).focus({ preventScroll: false })
}
