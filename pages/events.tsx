import Image from 'next/image'
import type { GetStaticProps } from 'next'
import ButtonLink from '../components/ButtonLink'
import EventArt from '../components/EventArt'
import Layout from '../components/Layout'
import { CLUB, LINKS } from '../src/content/club'
import {
  EVENTS,
  FORMATS,
  NO_EVENTS,
  formatName,
  splitEvents,
  type ClubEvent,
} from '../src/content/events'
import { fullDate, longDate, toDay } from '../src/lib/dates'
import { useToday } from '../src/lib/useToday'

export default function EventsPage({ builtOn }: { builtOn: string }) {
  const { upcoming, past } = splitEvents(EVENTS, useToday(builtOn))

  return (
    <Layout
      title="Events"
      description={`1v1 hackathons, tournaments, professor debates, seminars and workshops at ${CLUB.name}, ${CLUB.school}.`}
    >
      <section className="page-head shell">
        <h1>Events</h1>
        <p className="lead">Come compete, argue, learn, or just watch.</p>
      </section>

      <section className="upcoming" aria-label="Upcoming events">
        <div className="shell">
          {upcoming.length > 0 ? (
            <>
              <h2>Coming up</h2>
              <ol className="upcoming__list">
                {upcoming.map((e) => (
                  <li key={e.id}>
                    <p className="upcoming__date">
                      <time dateTime={e.date}>{longDate(e.date)}</time>
                    </p>
                    <div>
                      <h3>{e.title}</h3>
                      <p>
                        {[formatName(e.format), e.time, e.location].filter(Boolean).join(', ')}
                      </p>
                      {e.note && <p>{e.note}</p>}
                    </div>
                    {e.signup && (
                      <ButtonLink href={e.signup} invert small aria-label={`Sign up: ${e.title}`}>
                        Sign up
                      </ButtonLink>
                    )}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <div className="split">
              <div>
                <h2>{NO_EVENTS.title}</h2>
                <p>Discord hears first. Dates, rooms and sign-ups land here next.</p>
              </div>
              <ButtonLink href={LINKS.discord} invert>
                Join the Discord
              </ButtonLink>
            </div>
          )}
        </div>
      </section>

      <section className="section shell">
        <h2>Pick your format</h2>
        <ul className="formats formats--all">
          {FORMATS.map((f) => (
            <li key={f.format}>
              <EventArt format={f.format} />
              <h3>{f.name}</h3>
              <p>{f.note}</p>
            </li>
          ))}
        </ul>
      </section>

      {past.length > 0 && (
        <section className="section shell">
          <h2>Past events</h2>
          <ul className="past">
            {past.map((e) => (
              <PastEvent key={e.id} event={e} />
            ))}
          </ul>
        </section>
      )}
    </Layout>
  )
}

function PastEvent({ event: e }: { event: ClubEvent }) {
  return (
    <li>
      <div className="past__art">
        {e.poster ? (
          <Image src={e.poster} alt={e.posterAlt ?? `${e.title} poster`} width={720} height={900} />
        ) : (
          <EventArt format={e.format} />
        )}
      </div>
      <div>
        <span className="chip chip--solid">{formatName(e.format)}</span>
        <h3>{e.title}</h3>
        {e.note && <p className="past__note">{e.note}</p>}
        <p>{[fullDate(e.date), e.location].filter(Boolean).join(', ')}</p>
        {(e.recap || e.workshopId) && (
          <div className="btn-row">
            {e.workshopId && (
              <ButtonLink href={`/workshops#${e.workshopId}`}>Find it in the library</ButtonLink>
            )}
            {e.recap && (
              <ButtonLink href={e.recap} look="hollow">
                See the recap
              </ButtonLink>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

export const getStaticProps: GetStaticProps = async () => ({
  props: { builtOn: toDay(new Date()) },
})
