import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import ButtonLink from './ButtonLink'
import { Wordmark } from './Logo'
import { LINKS } from '../src/content/club'

const PAGES = [
  { href: '/projects', label: 'Projects' },
  { href: '/events', label: 'Events' },
  { href: '/workshops', label: 'Workshops' },
  { href: '/#partners', label: 'Partners' },
]

export default function Navigation() {
  const path = useRouter()?.pathname ?? ''
  const navRef = useRef<HTMLElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement | null>(null)
  const [open, setOpen] = useState(false)

  // Escape and click-outside close the mobile menu.
  useEffect(() => {
    if (!open) return

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    function onDocClick(e: MouseEvent) {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false)
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onDocClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onDocClick)
    }
  }, [open])

  return (
    <header className="site-header">
      <nav ref={navRef} className="site-nav shell" aria-label="Main navigation" data-open={open}>
        <a className="site-nav__home" href="/" aria-label="BigThink AI home">
          <Wordmark />
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="nav-toggle"
          aria-controls="main-menu"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((s) => !s)}
        >
          <span className="nav-toggle__bars" aria-hidden="true" />
        </button>

        <ul className="site-nav__links" id="main-menu">
          {PAGES.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={path.startsWith(l.href) ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <ButtonLink href={LINKS.discord} small aria-label="Join our Discord">
              Join
            </ButtonLink>
          </li>
        </ul>
      </nav>
    </header>
  )
}
