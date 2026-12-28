/* ── Project teams ────────────────────────────────────────────────────
   Keyed by the project's id in projects.ts.

   'project-lantern': {
     lead: { name: 'Ada Lovelace', role: 'Team lead', photo: '/team/ada.jpg',
             email: 'ada@umd.edu', linkedin: 'https://linkedin.com/in/ada', discord: 'ada' },
     members: [{ name: '…', role: 'Computer vision' }],
   }

   Photos are square, in public/team. Contact details are public, so only add what the
   person agreed to. Anyone without a photo shows their initials, and anyone without
   contact details has no Contact button.

   An empty team is hidden on the live site. While you work on it (npm run dev) labelled
   gaps show where people will go.
   ─────────────────────────────────────────────────────────────────── */

export type Person = {
  name: string
  role: string
  photo?: string
  email?: string
  linkedin?: string
  discord?: string
}

export type Team = { lead?: Person; members: Person[] }

const EMPTY: Team = { members: [] }

export const TEAMS: Record<string, Team> = {
  'project-lantern': EMPTY,
  'world-model-benchmark': EMPTY,
  'heartbeat-challenge': EMPTY,
  'assembly-jarvis': EMPTY,
  'umd-ai-advisor': EMPTY,
}

/** On in development, off on the live site. NEXT_PUBLIC_PLACEHOLDERS=1 forces it on for a preview. */
export const SHOW_PLACEHOLDERS =
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_PLACEHOLDERS === '1'

const gap = (role: string): Person => ({
  name: '[Name]',
  role,
  email: '[email]',
  linkedin: '[profile]',
  discord: '[username]',
})

export function teamFor(projectId: string, placeholders = SHOW_PLACEHOLDERS): Team {
  const team = TEAMS[projectId] ?? EMPTY
  if (team.lead || team.members.length || !placeholders) return team
  return { lead: gap('Team lead'), members: Array.from({ length: 4 }, () => gap('[Role]')) }
}
