import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import type { ProjectTheme } from '../src/content/projects'
import type { Person, Team as TeamData } from '../src/content/teams'

/* The same people, arranged the way each project would do it (src/styles/project.css). */

const TILT = [1.6, -2.1, 1.1, -1.4, 2, -1]

const initials = (name: string) => {
  const w = name.trim().split(/\s+/)
  return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase()
}

/** Where member i of n sits around the lead, as percentages. Two orbits, taking turns.
    Nobody goes straight below the lead, where the lead's name is. */
function orbit(i: number, n: number) {
  const a = Math.PI * (0.5 + (1 + i * 2) / n)
  return [50 + Math.cos(a) * (i % 2 ? 41 : 31), 50 + Math.sin(a) * (i % 2 ? 36 : 33)]
}

export default function Team({ team, theme }: { team: TeamData; theme: ProjectTheme }) {
  const people = [...(team.lead ? [team.lead] : []), ...team.members]
  const crew = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(-1)

  useEffect(() => {
    if (open < 0) return
    const away = (e: MouseEvent) => {
      if (!(e.target as Element).closest('.person--open')) setOpen(-1)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      crew.current?.querySelector<HTMLElement>('.person--open button')?.focus()
      setOpen(-1)
    }
    document.addEventListener('click', away)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('click', away)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div className="crew" ref={crew} style={{ '--n': people.length - 1 } as CSSProperties}>
      <Thread theme={theme} count={people.length} />
      {people.map((p, i) => {
        const lead = team.lead ? i === 0 : false
        const [x, y] = lead ? [50, 50] : orbit(team.lead ? i - 1 : i, team.members.length)
        return (
          <PersonCard
            key={i}
            person={p}
            lead={lead}
            open={open === i}
            onToggle={() => setOpen(open === i ? -1 : i)}
            style={
              {
                '--i': i,
                '--r': `${lead ? -1 : TILT[i % TILT.length]}deg`,
                '--x': `${x}%`,
                '--y': `${y}%`,
              } as CSSProperties
            }
          />
        )
      })}
    </div>
  )
}

type CardProps = {
  person: Person
  lead: boolean
  open: boolean
  onToggle: () => void
  style: CSSProperties
}

function PersonCard({ person: p, lead, open, onToggle, style }: CardProps) {
  const id = useId()
  const picture = p.photo ?? (p.character && `/characters/${p.character}.webp`)
  const blank = p.name.startsWith('[')
  const reachable = p.email || p.linkedin || p.discord
  return (
    <article
      className={`person${lead ? ' person--lead' : ''}${open ? ' person--open' : ''}`}
      style={style}
    >
      <div className="portrait">
        {picture ? (
          <Image src={picture} alt="" fill sizes="340px" />
        ) : blank ? (
          'Photo'
        ) : (
          initials(p.name)
        )}
      </div>
      <h3>{p.name}</h3>
      {p.role && <p>{p.role}</p>}
      {reachable && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`Contact ${p.name}`}
          onClick={onToggle}
        >
          Contact
        </button>
      )}
      {reachable && (
        <ul id={id} hidden={!open}>
          {p.email && (
            <li>
              <b>Email</b> {blank ? p.email : <a href={`mailto:${p.email}`}>{p.email}</a>}
            </li>
          )}
          {p.linkedin && (
            <li>
              <b>LinkedIn</b>{' '}
              {blank ? (
                p.linkedin
              ) : (
                <a href={p.linkedin} target="_blank" rel="noopener noreferrer">
                  {p.linkedin
                    .replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//, '')
                    .replace(/\/$/, '')}
                </a>
              )}
            </li>
          )}
          {p.discord && (
            <li>
              <b>Discord</b> {p.discord}
            </li>
          )}
        </ul>
      )}
    </article>
  )
}

type Dot = { x: number; y: number; r: number }

/** The line that ties a team together: a pulse, a path, or a pair of orbits. */
function Thread({ theme, count }: { theme: ProjectTheme; count: number }) {
  const ref = useRef<SVGSVGElement>(null)
  const [d, setD] = useState('')
  const drawn = theme === 'heartbeat' || theme === 'advisor' || theme === 'worldmodel'

  useIsomorphicLayoutEffect(() => {
    const crew = ref.current?.parentElement
    if (!crew || !drawn || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      const b = crew.getBoundingClientRect()
      const dots = [...crew.querySelectorAll('.portrait')].map((e) => {
        const r = e.getBoundingClientRect()
        return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, r: r.width / 2 }
      })
      setD(dots.length ? PATHS[theme as keyof typeof PATHS](dots, b) : '')
    }
    const watch = new ResizeObserver(measure)
    watch.observe(crew)
    return () => watch.disconnect()
  }, [theme, count, drawn])

  return (
    <svg ref={ref} aria-hidden="true">
      <path d={d} fill="none" strokeLinejoin="round" />
    </svg>
  )
}

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

const PATHS = {
  heartbeat(dots: Dot[], b: DOMRect) {
    const y = dots[0].y
    let d = `M${-b.left} ${y}`
    dots.forEach((p, i) => {
      d += `H${p.x - p.r}M${p.x + p.r} ${y}`
      const next = dots[i + 1]
      if (!next) return
      const from = p.x + p.r
      const to = next.x - next.r
      const g = Math.min(to - from, 150)
      const c = (from + to) / 2
      if (g > 34)
        d += `H${c - g * 0.3}L${c - g * 0.12} ${y - 52}L${c + g * 0.1} ${y + 40}L${c + g * 0.26} ${y}`
    })
    return `${d}H${b.width + b.left}`
  },
  advisor(dots: Dot[], b: DOMRect) {
    let d = `M${-b.left} ${dots[0].y}H${dots[0].x}`
    dots.forEach((p, i) => {
      const q = dots[i + 1]
      if (!q) {
        d += `M${p.x} ${p.y}H${b.width + b.left}`
        return
      }
      const c = (p.x + p.r + q.x - q.r) / 2
      const r = Math.max(0, Math.min(18, (q.y - p.y) / 2))
      d += `M${p.x} ${p.y}H${c - r}Q${c} ${p.y} ${c} ${p.y + r}V${q.y - r}Q${c} ${q.y} ${c + r} ${q.y}H${q.x}`
    })
    return d
  },
  worldmodel(_: Dot[], b: DOMRect) {
    const cx = b.width / 2
    const cy = b.height / 2 - 28
    return [
      [0.31, 0.33],
      [0.41, 0.36],
    ]
      .map(([a, e]) => {
        const rx = b.width * a
        const ry = b.height * e
        return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 1 ${cx + rx} ${cy}A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}`
      })
      .join('')
  },
}
