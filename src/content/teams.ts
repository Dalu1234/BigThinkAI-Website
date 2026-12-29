/* ── Project teams ────────────────────────────────────────────────────
   Keyed by the project's id in projects.ts.

   'project-lantern': {
     lead: { name: 'Ada Lovelace', role: 'Team lead', photo: '/team/ada.jpg',
             email: 'ada@umd.edu', linkedin: 'https://linkedin.com/in/ada', discord: 'ada' },
     members: [{ name: '…', role: 'Computer vision' }],
   }

   Photos are square, in public/team. Contact details are public, so only add what the
   person agreed to. Anyone without a photo shows their
   character, or their initials, and anyone without
   contact details has no Contact button.

   Members are listed alphabetically, so the order never reads as a ranking.

   An empty team is hidden on the live site. While you work on it (npm run dev) labelled
   gaps show where people will go.
   ─────────────────────────────────────────────────────────────────── */

export type Person = {
  name: string
  role?: string
  /** Stands in until there is a photo. Any file name in public/characters. */
  character?: string
  photo?: string
  email?: string
  linkedin?: string
  discord?: string
}

export type Team = { lead?: Person; members: Person[] }

const EMPTY: Team = { members: [] }

export const TEAMS: Record<string, Team> = {
  'project-lantern': {
    lead: { name: 'Aaryan Katoch', role: 'Team lead', character: 'lanternfly' },
    members: [
      { name: 'Aayush Singh', character: 'spider' },
      { name: 'Alvin Cheriyan', character: 'bee' },
      { name: 'Michael Felder', character: 'ladybug' },
      { name: 'Oluwaseyitan Fashina', character: 'mantis' },
      { name: 'Rishabh Prasad', character: 'beetle' },
      { name: 'Suchet Ramakkapeta', character: 'moth' },
      { name: 'Sujan Poudel', character: 'firefly' },
    ],
  },
  'world-model-benchmark': {
    lead: { name: 'Sanskar Shrivastava', role: 'Team lead', character: 'sun' },
    members: [
      { name: 'Abhijeet Ghodgaonkar', character: 'ringed' },
      { name: 'Agastya Choudhary', character: 'volcanic' },
      { name: 'Israel Ogwu', character: 'moon' },
      { name: 'Soham Aggarwal', character: 'ocean' },
      { name: 'Vihan Bansal', character: 'giant' },
      { name: 'Vishal Senthilkumar', character: 'comet' },
    ],
  },
  'heartbeat-challenge': {
    lead: { name: 'Aman Deva', role: 'Team lead', character: 'dj' },
    members: [
      { name: 'Andy Liao', character: 'rocker' },
      { name: 'Joshua Varghese', character: 'crooner' },
      { name: 'Mihith Sudheer', character: 'singer' },
      { name: 'Rachana Nallamotu', character: 'drummer' },
      { name: 'Shaurya Kumar', character: 'saxophonist' },
    ],
  },
  'assembly-jarvis': {
    lead: { name: 'Tanay Vajhala', role: 'Team lead', character: 'foreman' },
    members: [
      { name: 'Darsh Senthil', character: 'toaster' },
      { name: 'Dayang (Neil) Niu', character: 'welder' },
      { name: 'Dhairya Sarvaiya', character: 'cyclops' },
      { name: 'Ertan Dogan', character: 'diver' },
      { name: 'Jeff Thayil', character: 'bolt' },
      { name: 'Mihika Chand', character: 'screen' },
      { name: 'Varun Pannala', character: 'kettle' },
    ],
  },
  'umd-ai-advisor': {
    lead: { name: 'Rohan Kalidas', role: 'Team lead', character: 'owl' },
    members: [
      { name: 'Anica Desai', character: 'calculator' },
      { name: 'Ansh Dalsania', character: 'backpack' },
      { name: 'Aryaa Dube', character: 'book' },
      { name: 'Ayden Barrios', character: 'alarm' },
      { name: 'Juanita Bhatia', character: 'globe' },
      { name: 'Michael Shayevich', character: 'apple' },
      { name: 'Nihal Rao', character: 'mug' },
      { name: 'Nishant Vellanki', character: 'pencil' },
    ],
  },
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
