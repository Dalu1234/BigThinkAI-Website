import { useState } from 'react'
import ButtonLink from '../components/ButtonLink'
import Layout from '../components/Layout'
import { CLUB } from '../src/content/club'
import { SHOW_PLACEHOLDERS } from '../src/content/teams'
import { LEVELS, WORKSHOPS, type Level, type Workshop } from '../src/content/workshops'
import { fullDate } from '../src/lib/dates'

const PLACEHOLDERS: Workshop[] = SHOW_PLACEHOLDERS
  ? Array.from({ length: Math.max(0, 6 - WORKSHOPS.length) }, (_, i) => ({
      id: `placeholder-${i}`,
      title: '[Workshop title]',
      level: LEVELS[i % LEVELS.length],
      date: '',
    }))
  : []

/* Numbered in the order they ran, so a session keeps its number for good. */
const LIBRARY = [...[...WORKSHOPS].sort((a, b) => a.date.localeCompare(b.date)), ...PLACEHOLDERS].map(
  (w, i) => ({ ...w, number: String(i + 1).padStart(2, '0') })
)
const USED_LEVELS = LEVELS.filter((l) => LIBRARY.some((w) => w.level === l))

export default function WorkshopsPage() {
  const [level, setLevel] = useState<Level | null>(null)
  const shown = LIBRARY.filter((w) => !level || w.level === level)

  return (
    <Layout
      title="Workshop library"
      description={`Slides and notebooks from ${CLUB.name}'s workshops at the ${CLUB.school}.`}
    >
      <section className="page-head shell">
        <h1>Workshop library</h1>
        <p className="lead">Every deck and notebook from our weekly sessions. Start anywhere.</p>

        {USED_LEVELS.length > 1 && (
          <div className="chips" role="group" aria-label="Filter by level">
            {[null, ...USED_LEVELS].map((l) => (
              <button
                key={l ?? 'all'}
                type="button"
                className={`chip${level === l ? ' chip--solid' : ''}`}
                aria-pressed={level === l}
                onClick={() => setLevel(l)}
              >
                {l ?? 'All'}
              </button>
            ))}
          </div>
        )}

        <ul className="decks">
          {shown.map((w) => (
            <li key={w.id} id={w.id}>
              <div className={`deck${Number(w.number) % 2 ? ' deck--solid' : ''}`}>
                <span className="deck__number" aria-hidden="true">
                  {w.number}
                </span>
                <h2 className="deck__title">{w.title}</h2>
              </div>
              <div className="deck__foot">
                <span>
                  {w.level}, {w.date ? fullDate(w.date) : '[Date]'}
                </span>
                <DeckLinks workshop={w} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section shell">
        <div className="frame split">
          <div>
            <h2>Better in the room</h2>
            <p className="lead">One hour, every week. Starter code provided.</p>
          </div>
          <ButtonLink href="/events">See events</ButtonLink>
        </div>
      </section>
    </Layout>
  )
}

function DeckLinks({ workshop: w }: { workshop: Workshop }) {
  const links = [
    { label: 'Slides', href: w.slides },
    { label: 'Notebook', href: w.notebook },
    { label: 'Recording', href: w.recording },
  ].filter((l): l is { label: string; href: string } => Boolean(l.href))

  if (links.length === 0) return <span className="deck__soon">Slides coming soon</span>
  return (
    <span className="deck__links">
      {links.map((l, i) => (
        <ButtonLink
          key={l.label}
          href={l.href}
          look={i === 0 ? 'solid' : 'hollow'}
          small
          aria-label={`${l.label}: ${w.title}`}
        >
          {l.label}
        </ButtonLink>
      ))}
    </span>
  )
}
