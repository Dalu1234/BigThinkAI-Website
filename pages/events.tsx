import type { GetStaticProps } from 'next'
import Footer from '../components/Footer'
import Header from '../components/Header'
import SeasonRow from '../components/Season'
import Seo from '../components/Seo'
import { LINKS } from '../src/content/club'
import { BREAKS, BUILDS, EVENTS, SAMPLE_BUILDS, SAMPLE_EVENTS, SEASON } from '../src/content/events'
import { SHOW_PLACEHOLDERS } from '../src/content/teams'
import { toDay } from '../src/lib/dates'
import { buildSeason } from '../src/lib/season'
import { useToday } from '../src/lib/useToday'

const REAL = EVENTS.filter((e) => e.date >= SEASON.start)
const SAMPLE = SHOW_PLACEHOLDERS && REAL.length === 0
const COLUMNS = buildSeason(SAMPLE ? SAMPLE_EVENTS : REAL, BREAKS)
const WEEKLY_BUILDS = SAMPLE ? SAMPLE_BUILDS : BUILDS

export default function EventsPage({ builtOn }: { builtOn: string }) {
  const today = useToday(builtOn)
  return (
    <main className="season">
      <Seo
        title="Events"
        description="Workshops and community events at BigThink AI, University of Maryland."
      />
      <Header />
      <div className="season__top">
        <h1>
          <span>
            Learn something in{' '}
            <b>
              <i className="in-black">black</i>.
            </b>{' '}
            Show up for something in{' '}
            <b>
              <i className="in-white">white</i>.
            </b>
          </span>{' '}
          <span>
            When it’s in{' '}
            <b>
              <i className="in-colour">color</i>,
            </b>{' '}
            clear your night.
          </span>
        </h1>
        {COLUMNS.length > 0 && SEASON.rhythm && <p>{SEASON.rhythm}</p>}
      </div>

      {COLUMNS.length > 0 ? (
        <SeasonRow columns={COLUMNS} builds={WEEKLY_BUILDS} today={today} />
      ) : (
        <>
          <div className="soon">
            <div className="half--workshop">
              <span>Every week</span>
              <div>
                <h2>A workshop</h2>
                <p>Learn how one piece of AI works, starting from zero.</p>
              </div>
            </div>
            <div className="half--community">
              <span>Every week</span>
              <div>
                <h2>A community event</h2>
                <p>A new one each time. Come for the people.</p>
              </div>
            </div>
          </div>
          <div className="season__news">
            {SEASON.name} dates drop soon.
            <a className="pill" href={LINKS.discord} target="_blank" rel="noopener noreferrer">
              Hear first on Discord
            </a>
          </div>
        </>
      )}
      {SAMPLE && (
        <p className="season__note">
          This is a made-up season so you can see the page full. The live site doesn’t show it. Add
          real events in src/content/events.ts.
        </p>
      )}
      <Footer />
    </main>
  )
}

export const getStaticProps: GetStaticProps = async () => ({
  props: { builtOn: toDay(new Date()) },
})
