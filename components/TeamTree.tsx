import Avatar from './Avatar'
import type { Person } from '../src/content/teams'

const W = 1312 // matches the content width, so one unit is one pixel on desktop
const BAR = 60
const CORNER = 40
const PER_ROW = 5

/* The lead on top, members below, joined by the logo's thick line. */
export default function TeamTree({ lead, members }: { lead?: Person; members: Person[] }) {
  const cols = Math.min(members.length, PER_ROW)
  return (
    <div className="team">
      {lead && <PersonCard person={lead} size="lg" />}
      {lead && cols > 0 && <Branches n={cols} />}
      {cols > 0 && (
        <ul className="team__members" style={{ ['--cols' as string]: cols }}>
          {members.map((m, i) => (
            <li key={i}>
              <PersonCard person={m} size="md" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Branches({ n }: { n: number }) {
  const xs = Array.from({ length: n }, (_, i) => (W * (i + 0.5)) / n)
  const first = xs[0]
  const last = xs[n - 1]
  const d =
    n === 1
      ? `M${W / 2} 0V128`
      : [
          `M${W / 2} 0V${BAR}`,
          `M${first} 128V${BAR + CORNER}Q${first} ${BAR} ${first + CORNER} ${BAR}`,
          `H${last - CORNER}Q${last} ${BAR} ${last} ${BAR + CORNER}V128`,
          ...xs.slice(1, -1).map((x) => `M${x} ${BAR}V128`),
        ].join('')
  return (
    <svg className="team__branches" viewBox={`0 0 ${W} 128`} aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="28" />
    </svg>
  )
}

function PersonCard({ person, size }: { person: Person; size: 'md' | 'lg' }) {
  return (
    <div className="person">
      <Avatar person={person} size={size} />
      <h3>
        {person.link ? (
          <a href={person.link} target="_blank" rel="noopener noreferrer">
            {person.name}
          </a>
        ) : (
          person.name
        )}
      </h3>
      <p>{person.role}</p>
    </div>
  )
}
