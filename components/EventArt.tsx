import type { EventFormat } from '../src/content/events'
import { BRACKET, DUEL_LEFT, DUEL_RIGHT } from '../src/brand/paths'

/* One drawing per event format, all in the logo's stroke.
   Decorative: the format's name is always printed next to it. */

const INK = '#000'
const PAPER = '#fff'

export default function EventArt({ format }: { format: EventFormat }) {
  return (
    <svg className={`event-art event-art--${format}`} viewBox="0 0 400 300" aria-hidden="true">
      {ART[format]}
    </svg>
  )
}

const frame = (
  <rect x="7" y="7" width="386" height="286" rx="20" fill="none" stroke={INK} strokeWidth="14" />
)

function Person({ x, fill }: { x: number; fill: string }) {
  return (
    <g fill={fill}>
      <circle cx={x} cy="122" r="34" />
      <path
        d={`M${x - 64} 300V236A46 46 0 0 1 ${x - 18} 190H${x + 18}A46 46 0 0 1 ${x + 64} 236V300Z`}
      />
    </g>
  )
}

const audience = [
  { y: 206, from: 110, n: 6 },
  { y: 242, from: 92, n: 7 },
  { y: 278, from: 74, n: 8 },
]

const ART: Record<EventFormat, React.ReactNode> = {
  duel: (
    <>
      <path fill={PAPER} d="M200 0H400V300H200Z" />
      <path fill={PAPER} d={DUEL_LEFT} />
      <path fill={INK} d={DUEL_RIGHT} />
      <circle cx="200" cy="150" r="42" fill={PAPER} stroke={INK} strokeWidth="14" />
      <text className="event-art__text" x="200" y="165" fontSize="52" fill={INK}>
        v
      </text>
      {frame}
    </>
  ),
  tournament: <path fill={INK} fillRule="evenodd" d={BRACKET} />,
  debate: (
    <>
      <path fill={PAPER} d="M400 0V300H140L260 0Z" />
      <Person x={92} fill={PAPER} />
      <Person x={308} fill={INK} />
      <text
        className="event-art__text"
        x="200"
        y="170"
        fontSize="54"
        fill={PAPER}
        stroke={INK}
        strokeWidth="14"
        paintOrder="stroke"
      >
        vs
      </text>
      {frame}
    </>
  ),
  seminar: (
    <g fill={INK}>
      <circle cx="200" cy="104" r="52" fill="none" stroke={INK} strokeWidth="16" />
      <circle cx="200" cy="104" r="14" />
      {audience.flatMap((row) =>
        Array.from({ length: row.n }, (_, i) => (
          <circle key={`${row.y}-${i}`} cx={row.from + i * 36} cy={row.y} r="11" />
        ))
      )}
    </g>
  ),
  workshop: (
    <g strokeWidth="12" stroke={PAPER}>
      <rect x="140" y="40" width="200" height="130" rx="18" fill={INK} />
      <rect x="110" y="75" width="200" height="130" rx="18" fill={INK} />
      <rect x="80" y="110" width="200" height="130" rx="18" fill={PAPER} />
      <path d="M112 150H200M112 178H246M112 206H222" stroke={INK} strokeLinecap="round" />
    </g>
  ),
}
