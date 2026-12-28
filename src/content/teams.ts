/* ── Project teams ────────────────────────────────────────────────────
   Who is on each project, what they need, and what they have shipped.
   Keyed by the project's id in projects.ts.

   'project-lantern': {
     lead: { name: 'Ada Lovelace', role: 'Project lead', photo: '/team/ada.jpg' },
     members: [{ name: '…', role: 'Computer vision', photo: '/team/….jpg', link: 'https://…' }],
     roles: [{ title: 'Data engineer', note: 'Own the sightings pipeline.' }],
     updates: [{ date: '2027-02-01', text: 'First model running on a phone.', link: '/…' }],
   }

   Photos are square, in public/team. Ask people before adding them.

   Anything left empty is hidden on the live site. While you work on it
   (npm run dev) a labelled placeholder shows where it will go.
   ─────────────────────────────────────────────────────────────────── */

export type Person = { name: string; role: string; photo?: string; link?: string }
export type Role = { title: string; note: string; apply?: string }
export type Update = { date: string; text: string; link?: string }

export type Team = {
  lead?: Person
  members: Person[]
  roles: Role[]
  updates: Update[]
}

const EMPTY: Team = { members: [], roles: [], updates: [] }

export const TEAMS: Record<string, Team> = {
  'project-lantern': EMPTY,
  'world-model-benchmark': EMPTY,
  'heartbeat-challenge': EMPTY,
  'assembly-jarvis': EMPTY,
  'umd-ai-advisor': EMPTY,
}

/** On in development, off on the live site. NEXT_PUBLIC_PLACEHOLDERS=1 forces it on for a preview deploy. */
export const SHOW_PLACEHOLDERS =
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_PLACEHOLDERS === '1'

const PLACEHOLDER: Team = {
  lead: { name: '[Name]', role: 'Project lead' },
  members: Array.from({ length: 4 }, () => ({ name: '[Name]', role: '[Role]' })),
  roles: Array.from({ length: 3 }, () => ({
    title: '[Open role]',
    note: '[What they would own, and what they need to know.]',
  })),
  updates: [
    { date: '', text: '[Latest update]' },
    { date: '', text: '[Earlier update]' },
  ],
}

export function teamFor(projectId: string, placeholders = SHOW_PLACEHOLDERS): Team {
  const team = TEAMS[projectId] ?? EMPTY
  if (!placeholders) return team
  const noPeople = !team.lead && team.members.length === 0
  return {
    lead: noPeople ? PLACEHOLDER.lead : team.lead,
    members: noPeople ? PLACEHOLDER.members : team.members,
    roles: team.roles.length ? team.roles : PLACEHOLDER.roles,
    updates: team.updates.length ? team.updates : PLACEHOLDER.updates,
  }
}
