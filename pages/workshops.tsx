import { useState } from 'react'
import Footer from '../components/Footer'
import Header from '../components/Header'
import Seo from '../components/Seo'
import { LINKS } from '../src/content/club'
import { SHOW_PLACEHOLDERS } from '../src/content/teams'
import { LEVELS, WORKSHOPS, type Workshop } from '../src/content/workshops'
import { parseDay, shortDate } from '../src/lib/dates'

const GAPS: Workshop[] = SHOW_PLACEHOLDERS
  ? Array.from({ length: Math.max(0, 4 - WORKSHOPS.length) }, (_, i) => ({
      id: `gap-${i}`,
      title: '[Workshop title]',
      level: LEVELS[i % LEVELS.length],
      date: '',
    }))
  : []

const LIBRARY = [...[...WORKSHOPS].sort((a, b) => b.date.localeCompare(a.date)), ...GAPS]

const fullDate = (iso: string) =>
  iso ? `${shortDate(iso)}, ${parseDay(iso).getFullYear()}` : '[Date]'

const linksOf = (w: Workshop) =>
  [
    ['Slides', w.slides],
    ['Notebook', w.notebook],
    ['Recording', w.recording],
  ].filter((l): l is [string, string] => Boolean(l[1]))

export default function WorkshopsPage() {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const found = LIBRARY.filter((w) => `${w.title} ${w.level}`.toLowerCase().includes(q))

  return (
    <main className="library">
      <Seo
        title="Workshops"
        description="Slides and notebooks from every BigThink AI workshop, free to use."
      />
      <Header light />
      <h1 className="visually-hidden">Workshops</h1>
      <input
        className="search"
        type="search"
        placeholder="Search workshops"
        aria-label="Search workshops"
        autoComplete="off"
        spellCheck={false}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {found.length ? (
        <ul>
          {found.map((w) => {
            const links = linksOf(w)
            return (
              <li key={w.id} className="lesson">
                <div>
                  <h2>{w.title}</h2>
                  <p>
                    {w.level}, {fullDate(w.date)}
                  </p>
                </div>
                <div className="lesson__links">
                  {links.map(([label, href]) => (
                    <a
                      key={label}
                      className="pill"
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${label} for ${w.title}`}
                    >
                      {label}
                    </a>
                  ))}
                  {!links.length && <span>Slides on the way</span>}
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="nobody" role="status">
          We haven’t taught that yet.{' '}
          <a href={LINKS.discord} target="_blank" rel="noopener noreferrer">
            Ask for it.
          </a>
        </p>
      )}
      <Footer />
    </main>
  )
}
