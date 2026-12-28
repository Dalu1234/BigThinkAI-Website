/* ── Workshop library ─────────────────────────────────────────────────
   One entry per session. Newest first is easiest to keep, but the page
   sorts by date either way.

   `slides` takes any link: Google Slides or Canva. Make sure the deck is
   shared as "anyone with the link can view". Leave a link out and the
   card says it is on the way.
   ─────────────────────────────────────────────────────────────────── */

export const LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Level = (typeof LEVELS)[number]

export type Workshop = {
  id: string
  title: string
  level: Level
  date: string
  slides?: string
  notebook?: string
  recording?: string
}

export const WORKSHOPS: Workshop[] = [
  {
    id: 'reinforcement-learning',
    title: 'Reinforcement Learning',
    level: 'Beginner',
    date: '2026-10-07',
  },
]
