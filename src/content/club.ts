/* Club facts, links and partner copy. Edit this file, not the components.
   Events live in events.ts, slides in workshops.ts, people in teams.ts. */

export const CLUB = {
  name: 'BigThink AI',
  school: 'University of Maryland',
  location: 'College Park, MD 20742',
  email: 'bigthinkai@gmail.com',
  pitch: 'Student teams at the University of Maryland, building real AI projects.',
} as const

/* Applications to join a project team. Flip this to true when they open:
   the home and project pages switch from "closed, watch Discord" to live
   links to LINKS.edgeApplication. */
export const EDGE_APPLICATIONS_OPEN: boolean = false

export const LINKS = {
  discord: 'https://discord.gg/CC6ZQ4cnkn',
  instagram: 'https://www.instagram.com/bigthinkai/',
  edgeApplication: 'https://forms.gle/Q5zeqbd2UFwzD5gV6',
  leadershipApplication: 'https://forms.gle/MMpdyPmkhaHidDHR6',
} as const

export const PARTNER_WAYS = [
  {
    name: 'Bring a problem',
    note: 'A question you want answered, or a dataset that needs a team on it.',
  },
  {
    name: 'Back the build',
    note: 'Compute, API credits, hardware, or a submission fee.',
  },
  {
    name: 'Spend an hour with a team',
    note: 'Review an approach, sit in on a build session, or take a walkthrough.',
  },
] as const

export const mailto = (subject: string) =>
  `mailto:${CLUB.email}?subject=${encodeURIComponent(subject)}`
