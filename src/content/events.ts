/* ── Events ───────────────────────────────────────────────────────────
   Add an event to EVENTS and it appears on /events and, if it is the
   soonest one, in the bar on the home page. Once its date passes it
   moves to "Past events" on its own.

   {
     id: 'spring-duel',
     title: '1v1 Hackathon: Round One',
     date: '2027-02-10',              // YYYY-MM-DD
     time: '6:00–8:00 PM',            // optional
     location: 'IRB 0324',            // optional
     format: 'duel',                  // see FORMATS below
     note: 'One line about it.',      // optional
     signup: 'https://lu.ma/...',     // optional, adds a Sign up button
     poster: '/events/duel.jpg',      // optional, 4:5, in public/events
     recap: 'https://...',            // optional, shown once it is past
   }
   ─────────────────────────────────────────────────────────────────── */

export type EventFormat = 'duel' | 'tournament' | 'debate' | 'seminar' | 'workshop'

export type ClubEvent = {
  id: string
  title: string
  date: string
  time?: string
  location?: string
  format: EventFormat
  note?: string
  signup?: string
  poster?: string
  posterAlt?: string
  recap?: string
  /** Id of the matching session in workshops.ts. */
  workshopId?: string
}

/** What we run, in display order. */
export const FORMATS: { format: EventFormat; name: string; note: string }[] = [
  { format: 'duel', name: '1v1 Hackathon', note: 'Two builders, one prompt, one clock.' },
  {
    format: 'tournament',
    name: 'Hackathon Tournament',
    note: 'Win your round, move up the bracket.',
  },
  {
    format: 'debate',
    name: 'Professor vs Professor',
    note: 'Two faculty, one question, a live debate.',
  },
  { format: 'seminar', name: 'Seminar', note: 'One speaker, one idea, open questions.' },
  { format: 'workshop', name: 'Workshop', note: 'Weekly, hands-on, no background needed.' },
]

export const formatName = (format: EventFormat) =>
  FORMATS.find((f) => f.format === format)?.name ?? ''

/** Shown while nothing is on the calendar. */
export const NO_EVENTS = {
  title: 'Spring 2027 events drop soon',
  note: 'Hackathons, tournaments, debates, seminars and weekly workshops.',
} as const

export const EVENTS: ClubEvent[] = [
  {
    id: 'rl-workshop',
    title: 'Reinforcement Learning',
    date: '2026-10-07',
    time: '5:00–6:00 PM',
    location: 'ARM 0131',
    format: 'workshop',
    poster: '/events/reinforcement-learning.jpg',
    posterAlt: 'Reinforcement Learning workshop poster',
    note: 'Agents, rewards, and trial and error. No background needed.',
    workshopId: 'reinforcement-learning',
  },
]

/** Split events around "today", which is always passed in. ISO days sort as text. */
export function splitEvents(events: ClubEvent[], today: string) {
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
  return {
    upcoming: sorted.filter((e) => e.date >= today),
    past: sorted.filter((e) => e.date < today).reverse(),
  }
}
