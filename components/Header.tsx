import type { MouseEvent, ReactNode, Ref } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Mark, Wordmark } from './Logo'

const PAGES = [
  { href: '/', label: 'Projects', also: '/projects' },
  { href: '/events', label: 'Events' },
  { href: '/workshops', label: 'Workshops' },
]

type Props = {
  /** White, for sitting on a project's art. */
  light?: boolean
  children?: ReactNode
  markRef?: Ref<HTMLSpanElement>
  /** Runs when a link back to the catalogue is clicked. */
  onHome?: (e: MouseEvent<HTMLElement>) => void
}

export default function Header({ light, children, markRef, onHome }: Props) {
  const path = useRouter()?.pathname ?? ''
  const here = (p: (typeof PAGES)[number]) =>
    path === p.href || Boolean(p.also && path.startsWith(p.also))
  return (
    <header className={`header${light ? ' header--light' : ''}`}>
      <Link className="header__brand" href="/" aria-label="BigThink AI home" onClick={onHome}>
        <span className="header__mark" ref={markRef} data-piece="logo">
          <Mark />
        </span>
        <span className="header__word" data-piece="logo">
          <Wordmark />
        </span>
      </Link>
      <nav aria-label="Main">
        {children}
        {PAGES.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            data-piece="link"
            aria-current={here(p) ? 'page' : undefined}
            onClick={p.href === '/' ? onHome : undefined}
          >
            {p.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
