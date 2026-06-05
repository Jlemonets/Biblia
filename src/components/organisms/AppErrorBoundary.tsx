import type { PropsWithChildren } from 'react'
import { Component } from 'react'
import { toast } from '../../store/useToastStore'

/**
 * AppErrorBoundary (organism)
 * - Nielsen: Help users recognize, diagnose, recover -> graceful fallback UI.
 * - Nielsen: Visibility of system status -> immediate feedback that something broke.
 * - Accessibility: uses a clear heading and role=alert for announcement.
 */

type State = {
  hasError: boolean
}

export class AppErrorBoundary extends Component<PropsWithChildren, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    // Keep details out of the UI (security/privacy), but still notify.
    toast.error('Something went wrong', 'Please reload the app.')
    console.error('AppErrorBoundary caught an error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="container">
          <section className="surface surface--padded stack" role="alert" aria-labelledby="page-title">
            <h1 id="page-title" className="h1">
              Unexpected error
            </h1>
            <p className="muted" style={{ margin: 0 }}>
              Try refreshing. If the problem continues, reset the demo API data.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <button className="btn" type="button" onClick={() => window.location.reload()}>
                Reload
              </button>
            </div>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
