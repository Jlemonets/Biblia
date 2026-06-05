import { Link, useLocation } from 'react-router-dom'
import { Home, BookOpen, BarChart3, User, Heart } from 'lucide-react'
import { navItems } from '../../lib/routes'
import './BottomNav.css'

export function BottomNav() {
  const location = useLocation()

  const navConfig = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: BookOpen, label: 'Books', path: '/books' },
    { icon: Heart, label: 'Favorites', path: '/favorites' },
    { icon: BarChart3, label: 'Dashboard', path: '/dashboard' },
    { icon: User, label: 'Profile', path: '/profile' },
  ]

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/' || location.pathname === ''
    return location.pathname === path
  }

  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      <ul className="bottom-nav__list">
        {navConfig.map(({ icon: Icon, label, path }) => (
          <li key={path} className="bottom-nav__item">
            <Link
              to={path}
              className={`bottom-nav__link ${isActive(path) ? 'bottom-nav__link--active' : ''}`}
              aria-current={isActive(path) ? 'page' : undefined}
              title={label}
            >
              <Icon size={24} strokeWidth={1.5} />
              <span className="bottom-nav__label">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
