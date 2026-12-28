import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import Image from 'next/image'
import type { Build, SpecialEvent, WeeklyEvent } from '../src/content/events'
import { PROJECTS } from '../src/content/projects'
import {
  addDays,
  dayOfMonth,
  daysAway,
  mondayOf,
  month,
  shortDate,
  whenLabel,
} from '../src/lib/dates'
import { nextUp, revealDay, type Column } from '../src/lib/season'

type Week = Extract<Column, { type: 'week' }>

/* How wide columns are next to each other, and never narrower than `least`. When they do not
   all fit, the row scrolls sideways. The same numbers are in season.css. */
const SIZES = {
  week: { closed: 1, open: 9, least: 62, leastOpen: 540 },
  special: { closed: 1.75, open: 13, least: 112, leastOpen: 720 },
}
const GAP = 8
const BREAK = 30

/** How wide a column of this type is once it opens. */
function openWidth(type: 'week' | 'special', columns: Column[], room: number) {
  const fits = columns.reduce(
    (r, c) => (c.type === 'break' ? r - BREAK : r),
    room - GAP * (columns.length - 1),
  )
  const others = columns.flatMap((c) => (c.type === 'break' ? [] : [SIZES[c.type]]))
  others.splice(others.indexOf(SIZES[type]), 1)
  const { open, leastOpen } = SIZES[type]
  // columns held at their least width give up their share, the way flexbox does it
  let free = fits
  let loose = others
  for (;;) {
    const share = free / (open + loose.reduce((n, c) => n + c.closed, 0))
    const tight = loose.filter((c) => c.closed * share < c.least)
    if (!tight.length || share <= 0) return Math.max(leastOpen, open * share)
    free -= tight.reduce((n, c) => n + c.least, 0)
    loose = loose.filter((c) => !tight.includes(c))
  }
}

type Props = { columns: Column[]; builds: Build[]; today: string }

export default function Season({ columns, builds, today }: Props) {
  const row = useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = useState<number | null>(null)
  const arriving = useArrival(row)
  const open = chosen ?? nextUp(columns, today)
  const openType = columns[open]?.type === 'special' ? 'special' : 'week'

  // work out how wide a column will be once open, before it opens
  useEffect(() => {
    const el = row.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      const pad = parseFloat(getComputedStyle(el).paddingLeft) * 2
      for (const type of ['week', 'special'] as const)
        if (columns.some((c) => c.type === type))
          el.style.setProperty(
            `--open-${type}`,
            `${openWidth(type, columns, el.clientWidth - pad)}px`,
          )
    }
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [columns])

  // keep the open one in view when the row scrolls sideways
  useEffect(() => {
    const el = row.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    const boxes = [...el.querySelectorAll<HTMLElement>('.column')]
    const at = boxes.findIndex((b) => b.classList.contains('column--open'))
    const box = boxes[at]
    if (!box) return
    const width = parseFloat(el.style.getPropertyValue(`--open-${openType}`))
    const shrinking = boxes.slice(0, at).reduce((n, b) => {
      const least = b.classList.contains('column--special') ? SIZES.special.least : SIZES.week.least
      return n + Math.max(0, b.offsetWidth - least)
    }, 0)
    const left = box.offsetLeft - shrinking + width / 2 - el.clientWidth / 2
    el.scrollTo({ left, behavior: chosen === null ? 'auto' : 'smooth' })
  }, [open, openType, chosen, columns])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    const buttons = [...e.currentTarget.querySelectorAll<HTMLElement>('.column__open')]
    const at = buttons.indexOf(document.activeElement as HTMLElement)
    const next = step && at >= 0 ? buttons[at + step] : undefined
    if (!next) return
    e.preventDefault()
    next.focus()
    setChosen(Number(next.dataset.index))
  }

  const anyOver = columns.some((c) => c.type !== 'break' && c.last < today)

  return (
    <>
      <div ref={row} className={`season__row${arriving}`} onKeyDown={onKeyDown}>
        {columns.map((c, k) => {
          const style = { '--k': k } as CSSProperties
          if (c.type === 'break')
            return (
              <div key={c.id} className="season__gap" style={style}>
                <span>{c.name}</span>
              </div>
            )
          const shared = { k, open: k === open, onOpen: () => setChosen(k), today }
          return c.type === 'week' ? (
            <WeekColumn key={c.id} week={c} {...shared} />
          ) : (
            <SpecialColumn key={c.id} event={c.event} {...shared} />
          )
        })}
        {anyOver && <p className="season__over">Already happened</p>}
      </div>
      <BuildStrip column={columns[open]} builds={builds} today={today} />
    </>
  )
}

/** The columns drop in when the season is first scrolled to. */
function useArrival(ref: RefObject<HTMLElement | null>) {
  const [state, setState] = useState('')
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    let timer = 0
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return setState(' season__row--waiting')
        watch.disconnect()
        setState(' season__row--new')
        timer = window.setTimeout(() => setState(''), 2300)
      },
      { threshold: 0.15 },
    )
    watch.observe(el)
    return () => {
      watch.disconnect()
      clearTimeout(timer)
    }
  }, [ref])
  return state
}

type ColumnProps = { k: number; open: boolean; onOpen: () => void; today: string }

function Frame({
  k,
  open,
  onOpen,
  className,
  label,
  style,
  children,
}: Omit<ColumnProps, 'today'> & {
  className: string
  label: string
  style: Record<string, string>
  children: ReactNode
}) {
  return (
    <section
      className={`column ${className}${open ? ' column--open' : ''}`}
      style={{ '--k': k, ...style } as CSSProperties}
    >
      <button
        type="button"
        className="column__open"
        data-index={k}
        aria-expanded={open}
        aria-label={label}
        onClick={onOpen}
      />
      {children}
    </section>
  )
}

const DateTile = ({ date }: { date: string }) => (
  <span className="column__date" aria-hidden="true">
    <small>{month(date)}</small> {dayOfMonth(date)}
  </span>
)

const seatLink = (href: string, label: string, what: string) => (
  <a
    className="seat"
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={`${label}: ${what}`}
  >
    {label}
  </a>
)

const nameOf = (e: WeeklyEvent) => e.title ?? 'a surprise community event'

function WeekColumn({ week, today, ...frame }: ColumnProps & { week: Week }) {
  const halves = [week.workshop, week.community].filter((e): e is WeeklyEvent => Boolean(e))
  const over = week.last < today
  return (
    <Frame
      {...frame}
      className={`column--week${over ? ' column--over' : ''}${halves.length < 2 ? ' column--single' : ''}`}
      style={{ '--open': 'var(--open-week)' }}
      label={halves.map((e) => `${shortDate(e.date)}: ${nameOf(e)}`).join('. ')}
    >
      {halves.map((e) => (
        <Half key={e.id} event={e} today={today} />
      ))}
    </Frame>
  )
}

function Half({ event: e, today }: { event: WeeklyEvent; today: string }) {
  const over = e.date < today
  const secret = !e.title
  const reveal = revealDay(e.date)
  const note = !secret
    ? e.note
    : over
      ? 'You had to be there.'
      : reveal > today
        ? `We’ll tell you Monday, ${shortDate(reveal)}. Come anyway.`
        : 'We’ll tell you very soon. Come anyway.'
  const when = [whenLabel(e.date, today, e.time), !over && e.place].filter(Boolean).join(', ')
  return (
    <div className={`half half--${e.kind}${secret ? ' half--secret' : ''}`}>
      <DateTile date={e.date} />
      <span className="column__title" aria-hidden="true">
        {e.title ?? '?'}
      </span>
      {secret && (
        <span className="half__mystery" aria-hidden="true">
          ?
        </span>
      )}
      <div className="inside">
        <div className="inside__kind">
          <span>{e.kind === 'workshop' ? 'Workshop' : 'Community event'}</span>
          <span>{when}</span>
        </div>
        <div>
          <h3>{e.title ?? 'It’s a surprise'}</h3>
          <div className="inside__row">
            {note && <p>{note}</p>}
            {!over && e.rsvp && seatLink(e.rsvp, 'Save my seat', nameOf(e))}
          </div>
        </div>
      </div>
    </div>
  )
}

function SpecialColumn({ event: e, today, ...frame }: ColumnProps & { event: SpecialEvent }) {
  const last = e.endDate ?? e.date
  const over = last < today
  const when = e.endDate
    ? `${whenLabel(e.date, today)} to ${shortDate(e.endDate)}`
    : [whenLabel(e.date, today, e.time), !over && e.place].filter(Boolean).join(', ')
  return (
    <Frame
      {...frame}
      className={`column--special${over ? ' column--over' : ''}`}
      style={{ '--open': 'var(--open-special)', '--colour': e.color, '--ink': e.ink }}
      label={`${shortDate(e.date)}: ${e.title}`}
    >
      {e.promo === 'bracket' && <Bracket />}
      {e.promo === 'projects' && (
        <div className="fan">
          {PROJECTS.map((p, i) => (
            <Image
              key={p.id}
              src={p.image}
              alt=""
              width={320}
              height={480}
              unoptimized
              style={
                {
                  '--i': i,
                  '--from': i % 2 ? '100%' : '-100%',
                  objectPosition: p.focus,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
      <DateTile date={e.date} />
      <span className="column__title" aria-hidden="true">
        {e.title}
      </span>
      <div className="inside">
        <div className="inside__kind">
          <span>{e.title === e.headline ? 'Special event' : e.title}</span>
          <span>{when}</span>
        </div>
        <div>
          <h3>
            {e.words?.length ? <Swapping headline={e.headline} words={e.words} /> : e.headline}
          </h3>
          <div className="inside__row">
            <p>{e.note}</p>
            {!over && e.rsvp && seatLink(e.rsvp, e.action ?? 'Save my seat', e.title)}
          </div>
        </div>
      </div>
    </Frame>
  )
}

/** "Make a {word} with AI", where the word keeps changing. */
function Swapping({ headline, words }: { headline: string; words: string[] }) {
  const [before, after = ''] = headline.split('{word}')
  return (
    <>
      <span className="visually-hidden">{headline.replace('{word}', words[0])}</span>
      <span aria-hidden="true">
        {before}
        <span className="swap" style={{ '--count': words.length } as CSSProperties}>
          {words.map((w, i) => (
            <span key={w} style={{ '--i': i } as CSSProperties}>
              {w}
            </span>
          ))}
        </span>
        {after}
      </span>
    </>
  )
}

/* Eight teams, three rounds, one circle left at the end. */
const ROUNDS = [330, 480, 630, 780]
const BRACKET = [0, 1, 2]
  .flatMap((round) => {
    const teams = 8 >> round
    const slot = 560 / teams
    return Array.from({ length: teams }, (_, i) => {
      const y = 20 + slot * (i + 0.5)
      const meet = 20 + slot * (i - (i % 2) + 1)
      return { round, d: `M${ROUNDS[round]} ${y}H${ROUNDS[round + 1]}V${meet}` }
    })
  })
  .concat({ round: 3, d: 'M780 300H880' })

const Bracket = () => (
  <svg
    className="rounds"
    viewBox="0 0 1000 600"
    preserveAspectRatio="xMaxYMid meet"
    fill="none"
    stroke="currentColor"
    strokeOpacity=".3"
    strokeWidth="13"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden="true"
  >
    {BRACKET.map(({ round, d }) => (
      <path key={d} pathLength={1} d={d} style={{ '--round': round } as CSSProperties} />
    ))}
    <circle cx="925" cy="300" r="40" strokeOpacity="1" strokeWidth="15" />
  </svg>
)

/** The weekly build that goes with whichever column is open. */
function BuildStrip({
  column,
  builds,
  today,
}: {
  column?: Column
  builds: Build[]
  today: string
}) {
  if (!column || column.type === 'break' || !builds.length) return null
  const monday = mondayOf(column.type === 'week' ? column.last : column.event.date)
  const build = builds.find((b) => mondayOf(b.from) === monday)
  if (!build && monday <= today) return null
  const due = build?.due ?? addDays(monday, 6)
  const over = daysAway(due, today) < 0
  const theme = build?.theme ?? `Theme drops Monday, ${shortDate(monday)}`
  return (
    <div className="build">
      <div>
        {over ? 'The build that week, from anywhere' : 'Build from anywhere'}
        <b>
          {build?.link ? (
            <a href={build.link} target="_blank" rel="noopener noreferrer">
              {theme}
            </a>
          ) : (
            theme
          )}
        </b>
      </div>
      <span>
        {over
          ? `Closed ${shortDate(due)}.`
          : `Make it on your own time. Post it by Sunday, ${shortDate(due)}.`}
      </span>
    </div>
  )
}
