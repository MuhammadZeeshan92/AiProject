import { ChevronRight } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import Container from '../common/Container'
import { navLinks } from '../../constants/landingContent'
import { cn } from '../../utils/cn'

const linkClassName = ({ isActive }) =>
  cn(
    'relative px-1 py-2 text-sm font-medium transition-colors',
    isActive ? 'text-brand-600' : 'text-muted hover:text-ink',
  )

function SiteNavbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/90 backdrop-blur">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="text-xl font-semibold tracking-[-0.03em] text-brand-600">
            SmartOR AI
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            {navLinks.map((item) =>
              item.href.startsWith('/') ? (
                <NavLink key={item.label} to={item.href} className={linkClassName}>
                  {item.label}
                </NavLink>
              ) : (
                <a key={item.label} href={item.href} className="px-1 py-2 text-sm font-medium text-muted transition-colors hover:text-ink">
                  {item.label}
                </a>
              ),
            )}
          </nav>

          <Link
            to="/scheduler"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-[0_10px_20px_rgba(47,79,209,0.18)] transition hover:bg-brand-700"
          >
            Get Started
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </Container>
    </header>
  )
}

export default SiteNavbar
