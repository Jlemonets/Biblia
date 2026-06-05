import { Link } from 'react-router-dom'
import { PageHeader } from '../molecules/PageHeader'
import { PageTransition } from '../templates/PageTransition'
import { Button } from '../atoms/Button'
import { routes } from '../../lib/routes'

/**
 * NotFoundPage (page)
 * - Nielsen: Help users recognize, diagnose, recover -> clear 404 with a way out.
 */

export function NotFoundPage() {
  return (
    <PageTransition>
      <section className="surface surface--padded stack" aria-labelledby="page-title">
        <PageHeader title="Page not found" subtitle="That route doesn't exist." />
        <Button asChild>
          <Link to={routes.landing}>Go home</Link>
        </Button>
      </section>
    </PageTransition>
  )
}
