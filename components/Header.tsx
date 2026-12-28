import { useEffect, useState, type MouseEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { LINKS } from '../src/content/club'
import { goTo } from '../src/lib/glide'
import { Mark, Wordmark } from './Logo'

const SECTIONS = [
  { id: 'projects', label: 'Projects' },
  { id: 'events', label: 'Events' },
  { id: 'workshops', label: 'Workshops' },
]

type Props = {
  /** White, for sitting on a project's art. */
  light?: boolean
  /** Runs when a link back to the catalogue is clicked. */
  onProjects?: (e: MouseEvent<HTMLElement>) => void
}

/** On the home page the links scroll. Anywhere else they go home, to that section. */
export default function Header({ light, onProjects }: Props) {
  const home = useRouter().pathname === '/'
  const section = useSectionInView(home)

  const jump = (id: string) => (e: MouseEvent<HTMLElement>) => {
    const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
    if (home && plain && goTo(id)) e.preventDefault()
    else if (id === 'projects') onProjects?.(e)
  }

  return (
    <header className={`header${light ? ' header--light' : ''}`}>
      <Link className="header__brand" href="/" aria-label="BigThink AI home" onClick={jump('top')}>
        <span className="header__mark" data-piece="logo">
          <Mark />
        </span>
        <span className="header__word" data-piece="logo">
          <Wordmark />
        </span>
      </Link>
      <nav aria-label="Main">
        {SECTIONS.map((s) => (
          <Link
            key={s.id}
            href={`/#${s.id}`}
            data-piece="link"
            aria-current={section === s.id ? 'true' : undefined}
            onClick={jump(s.id)}
          >
            {s.label}
          </Link>
        ))}
        <a
          className="header__join"
          href={LINKS.discord}
          target="_blank"
          rel="noopener noreferrer"
          data-piece="button"
          aria-label="Join our Discord"
        >
          Join
        </a>
      </nav>
    </header>
  )
}

/** Which section is under the middle of the screen. */
function useSectionInView(on: boolean) {
  const [id, setId] = useState('')
  useEffect(() => {
    if (!on || typeof IntersectionObserver === 'undefined') return
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          setId((was) => (e.isIntersecting ? e.target.id : was === e.target.id ? '' : was))
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id)
      if (el) watch.observe(el)
    }
    return () => watch.disconnect()
  }, [on])
  return id
}
