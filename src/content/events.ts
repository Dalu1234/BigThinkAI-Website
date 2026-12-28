/* ── The season ───────────────────────────────────────────────────────
   Every week has a workshop (black) and a community event (white). Anything special
   gets its own colour. Add an event to EVENTS and the page does the rest: it groups the
   week, opens on whatever is next, and files things as finished once their day is over.

   A workshop or community event:
   { id: 'fine-tuning', kind: 'workshop', date: '2027-03-02', time: '6 PM', place: 'ARM 0131',
     title: 'Fine-tuning', note: 'One line about it.', rsvp: 'https://lu.ma/…' }

   A community event you want to keep secret: leave out the title. The page shows a
   question mark and promises to tell people that Monday.

   A special event:
   { id: 'demo-day', kind: 'special', date: '2027-05-07', time: '6 PM', title: 'Demo Day',
     headline: 'Demo Day', note: '…', promo: 'projects', color: '#000', ink: '#fff' }
   ─────────────────────────────────────────────────────────────────── */

export type WeeklyEvent = {
  id: string
  kind: 'workshop' | 'community'
  date: string
  time?: string
  place?: string
  title?: string
  note?: string
  rsvp?: string
}

export type SpecialEvent = {
  id: string
  kind: 'special'
  date: string
  endDate?: string
  time?: string
  place?: string
  title: string
  /** The big text. \n starts a new line. */
  headline: string
  note: string
  rsvp?: string
  /** Text on the button. Only shown when there is an rsvp link. */
  action?: string
  color: string
  ink: string
  /** What moves behind the headline. `words` swaps the {word} in the headline. */
  promo?: 'words' | 'bracket' | 'projects'
  words?: string[]
}

export type ClubEvent = WeeklyEvent | SpecialEvent

/** The build anyone can do from home. `from` is the Monday it opens, `due` the Sunday it closes. */
export type Build = { from: string; due: string; theme: string; link?: string }

export const SEASON = {
  name: 'Spring 2027',
  /** Events before this day belong to an earlier season and are left out. */
  start: '2027-01-27',
  /** For example 'Every Tuesday and Thursday, 6 PM'. Empty until the days are set. */
  rhythm: '',
} as const

export const BREAKS = [{ name: 'Spring break', start: '2027-03-14', end: '2027-03-21' }]

export const EVENTS: ClubEvent[] = [
  {
    id: 'reinforcement-learning',
    kind: 'workshop',
    date: '2026-10-07',
    time: '5 PM',
    place: 'ARM 0131',
    title: 'Reinforcement Learning',
    note: 'Agents, rewards, and trial and error.',
  },
]

export const BUILDS: Build[] = []

/* ── A made-up season ─────────────────────────────────────────────────
   Shown only while you work on the site, so the page can be seen full. */

const weekly = (
  a: string,
  z: string,
  title: string,
  note: string,
  community?: [string, string],
): ClubEvent[] => [
  { id: `w-${a}`, kind: 'workshop', date: `2027-${a}`, time: '6 PM', title, note, rsvp: '#' },
  {
    id: `c-${z}`,
    kind: 'community',
    date: `2027-${z}`,
    time: '6 PM',
    ...(community ? { title: community[0], note: community[1], rsvp: '#' } : {}),
  },
]

export const SAMPLE_EVENTS: ClubEvent[] = [
  ...weekly(
    '02-02',
    '02-04',
    'Tokens and embeddings',
    'How a machine turns words into numbers it can think with.',
    ['Kickoff social', 'Meet everyone. Leave with a team.'],
  ),
  ...weekly('02-09', '02-11', 'Attention', 'The idea that made all of this work.', [
    'Guess the model',
    'Real or AI? The room votes, live.',
  ]),
  ...weekly('02-16', '02-18', 'Transformers', 'Build a tiny one, line by line.', [
    '1v1 build-off',
    'Two builders, one prompt, one clock.',
  ]),
  ...weekly('02-23', '02-25', 'Training', 'Watch a model go from useless to useful.', [
    'Break the robot',
    'Try to fool a live system. Best trick wins.',
  ]),
  ...weekly(
    '03-02',
    '03-04',
    'Fine-tuning',
    'Take a model that knows everything and teach it one thing well.',
    ['Professor vs Professor', 'Two faculty, one question, no slides. You pick the winner.'],
  ),
  ...weekly(
    '03-09',
    '03-11',
    'Build and deploy',
    'Put something you made on the internet before you leave.',
  ),
  ...weekly('03-23', '03-25', 'Reinforcement learning', 'Agents, rewards, and trial and error.'),
  {
    id: 'campus-build',
    kind: 'special',
    date: '2027-03-26',
    endDate: '2027-03-28',
    title: 'Campus Build',
    headline: 'Make a {word}\nwith AI',
    note: 'One theme, the whole campus, one weekend. You don’t need to code. You need an idea.',
    color: '#FF5B1F',
    ink: '#000',
    promo: 'words',
    words: ['film', 'game', 'song', 'robot', 'mess'],
    action: 'Tell me when it opens',
    rsvp: '#',
  },
  ...weekly('03-30', '04-01', 'Computer vision', 'Teach a laptop to see.'),
  ...weekly('04-06', '04-08', 'World models', 'Can a model imagine what happens next?'),
  ...weekly('04-13', '04-15', 'AI audio', 'Voices, sound, and knowing when to stay quiet.'),
  {
    id: 'tournament',
    kind: 'special',
    date: '2027-04-16',
    time: '6 PM',
    title: 'The Tournament',
    headline: 'Win your round.\nMove up.',
    note: 'Eight teams, three rounds, one night. The final is live.',
    color: '#1F3DFF',
    ink: '#fff',
    promo: 'bracket',
    action: 'Enter a team',
    rsvp: '#',
  },
  ...weekly('04-20', '04-22', 'Agents', 'Give a model a goal and some tools.'),
  ...weekly('04-27', '04-29', 'You choose', 'The room votes on the last topic.'),
  {
    id: 'demo-day',
    kind: 'special',
    date: '2027-05-07',
    time: '6 PM',
    title: 'Demo Day',
    headline: 'Demo Day',
    note: 'Every team. One stage. Everything we built this semester, live.',
    color: '#000',
    ink: '#fff',
    promo: 'projects',
    rsvp: '#',
  },
]

export const SAMPLE_BUILDS: Build[] = [
  { from: '2027-02-01', due: '2027-02-07', theme: 'Make something with one prompt' },
  { from: '2027-02-08', due: '2027-02-14', theme: 'Make a poster for a fake movie' },
]
