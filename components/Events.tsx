import { LINKS } from '../src/content/club'
import { SEASON, type Build } from '../src/content/events'
import type { Column } from '../src/lib/season'
import SeasonRow from './Season'

type Props = { columns: Column[]; builds: Build[]; today: string; sample: boolean }

export default function Events({ columns, builds, today, sample }: Props) {
  return (
    <section className="season" id="events" tabIndex={-1} aria-label="Events">
      <div className="season__top">
        <h2>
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
        </h2>
        {columns.length > 0 && SEASON.rhythm && <p>{SEASON.rhythm}</p>}
      </div>

      {columns.length > 0 ? (
        <SeasonRow columns={columns} builds={builds} today={today} />
      ) : (
        <>
          <div className="soon">
            <div className="half--workshop">
              <span>Every week</span>
              <div>
                <h3>A workshop</h3>
                <p>Learn how one piece of AI works, starting from zero.</p>
              </div>
            </div>
            <div className="half--community">
              <span>Every week</span>
              <div>
                <h3>A community event</h3>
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
      {sample && (
        <p className="season__note">
          This is a made-up season so you can see the page full. The live site doesn’t show it. Add
          real events in src/content/events.ts.
        </p>
      )}
    </section>
  )
}
