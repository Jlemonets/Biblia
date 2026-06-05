import { PageHeader } from '../molecules/PageHeader'
import { PageTransition } from '../templates/PageTransition'
import { Button } from '../atoms/Button'
import { useEffect } from 'react'
import { useLibraryStore } from '../../store/useLibraryStore'
import { Skeleton } from '../molecules/Skeleton'

/**
 * ProfilePage (page)
 * - Nielsen: User control & freedom -> profile/preferences live in a predictable place.
 * - Gestalt (Prägnanz): clean form-like layout with clear labels (Phase 3).
 */

export function ProfilePage() {
  const {
    profile,
    profileDraft,
    profileStatus,
    fetchProfile,
    setProfileDraftField,
    saveProfileDraft,
  } = useLibraryStore()

  useEffect(() => {
    if (profileStatus.state === 'idle') void fetchProfile()
  }, [profileStatus.state, fetchProfile])

  const isLoading = profileStatus.state === 'idle' || profileStatus.state === 'loading'
  const isError = profileStatus.state === 'error'

  return (
    <PageTransition>
      <section className="surface surface--padded stack" aria-labelledby="page-title">
        <PageHeader title="Profile" subtitle="Preferences and account details." />

        {isError ? (
          <div role="alert" className="stack" style={{ gap: 'var(--space-3)' }}>
            <p style={{ margin: 0 }}>{profileStatus.error ?? 'Failed to load profile.'}</p>
            <Button type="button" onClick={() => void fetchProfile()}>
              Retry
            </Button>
          </div>
        ) : isLoading ? (
          <div className="stack" style={{ gap: 'var(--space-3)' }} aria-label="Loading profile">
            <Skeleton className="skeleton--title" />
            <Skeleton className="skeleton--meta" />
            <Skeleton className="skeleton--meta" />
          </div>
        ) : (
          <form
            className="stack"
            style={{ gap: 'var(--space-4)' }}
            onSubmit={(e) => {
              e.preventDefault()
              void saveProfileDraft()
            }}
            aria-describedby="profile-help"
          >
            <p id="profile-help" className="muted" style={{ margin: 0 }}>
              Changes save to JSON Server and persist your theme preference locally.
            </p>

            <div className="field">
              <label className="field__label" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                className="field__input"
                type="text"
                value={profileDraft.name}
                onChange={(e) => setProfileDraftField('name', e.target.value)}
                autoComplete="name"
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                className="field__input"
                type="email"
                value={profileDraft.email}
                onChange={(e) => setProfileDraftField('email', e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="theme">
                Theme
              </label>
              <select
                id="theme"
                className="field__input"
                value={profileDraft.theme}
                onChange={(e) => setProfileDraftField('theme', e.target.value)}
                aria-label="Theme preference"
              >
                <option value="dark">Dark</option>
                <option value="light">Light</option>
              </select>
            </div>

            <div className="badges" aria-label="Account info">
              <span className="badge">Member: {profile?.membership ?? '—'}</span>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <Button type="submit" disabled={profileStatus.state === 'loading'}>
                Save
              </Button>
              <Button type="button" variant="ghost" disabled>
                Sign out (later)
              </Button>
            </div>
          </form>
        )}
      </section>
    </PageTransition>
  )
}
