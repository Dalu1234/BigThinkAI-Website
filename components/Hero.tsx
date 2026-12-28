import type { Ref } from 'react'
import { CLUB } from '../src/content/club'
import { SEASON, type ClubEvent } from '../src/content/events'
import { whenLabel } from '../src/lib/dates'
import { goTo } from '../src/lib/glide'
import { MarkWithStem } from './Logo'

type Props = { markRef: Ref<HTMLDivElement>; next?: ClubEvent; today: string }

export default function Hero({ markRef, next, today }: Props) {
  const to = (id: string) => (e: { preventDefault: () => void }) => {
    if (goTo(id)) e.preventDefault()
  }
  return (
    <>
      <section className="top" id="top" tabIndex={-1}>
        <div className="top__copy">
          <h1>
            Push beyond <br />
            the frontier <br />
            of AI
          </h1>
          <p>{CLUB.pitch}</p>
          <div className="top__buttons">
            <a className="pill pill--solid" href="#projects" onClick={to('projects')}>
              Join a team
            </a>
            <a
              className="pill"
              href={`mailto:${CLUB.email}?subject=${encodeURIComponent(`Partnering with ${CLUB.name}`)}`}
            >
              Partner with us
            </a>
          </div>
        </div>
        <div className="top__mark" ref={markRef}>
          <MarkWithStem />
        </div>
      </section>

      <section className="next" aria-label="Next event">
        <div>
          <h2>
            {next ? (next.title ?? 'A surprise community event') : `${SEASON.name} dates drop soon`}
          </h2>
          <p>
            {next
              ? [whenLabel(next.date, today, next.time), next.place].filter(Boolean).join(', ')
              : 'A workshop and a community event, every week.'}
          </p>
        </div>
        <a className="pill" href="#events" onClick={to('events')}>
          See events
        </a>
      </section>
    </>
  )
}
