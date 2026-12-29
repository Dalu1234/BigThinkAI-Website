/* Club facts and links. Edit this file, not the components. */

/** The site's address, with no slash at the end. If it changes, also change public/robots.txt
    and public/sitemap.xml. A test checks that all three agree. */
export const SITE = 'https://bigthink-tau.vercel.app'

/** From Google Search Console, "HTML tag" method: only the part inside content="…". */
export const GOOGLE_VERIFICATION = ''

export const CLUB = {
  name: 'BigThink AI',
  school: 'University of Maryland',
  email: 'bigthinkai@gmail.com',
  line: 'Think Big',
  pitch: 'The student-run AI club at the University of Maryland, building real AI projects.',
  /** Use these same words everywhere the club is described: TerpLink, LinkedIn, Instagram. */
  about:
    'BigThink AI is a student-run AI club at the University of Maryland, College Park. Weekly workshops, hackathons and project teams, open to every major.',
} as const

export const LINKS = {
  discord: 'https://discord.gg/CC6ZQ4cnkn',
  instagram: 'https://www.instagram.com/bigthinkai/',
  terplink: 'https://terplink.umd.edu/organization/bigthinkai',
} as const

/** Told to search engines, not shown on the page. */
export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: CLUB.name,
  alternateName: ['BigTh!nk AI', 'BigThinkAI'],
  url: `${SITE}/`,
  logo: `${SITE}/brand/favicon-512.png`,
  description: CLUB.about,
  disambiguatingDescription:
    'University of Maryland student organization, not the Big Think media company.',
  email: CLUB.email,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'College Park',
    addressRegion: 'MD',
    postalCode: '20742',
    addressCountry: 'US',
  },
  areaServed: 'University of Maryland, College Park',
  knowsAbout: [
    'Artificial intelligence',
    'Machine learning',
    'World models',
    'Computer vision',
    'AI agents',
  ],
  sameAs: [
    LINKS.terplink,
    LINKS.instagram,
    'https://x.com/bigthinkai',
    'https://www.linkedin.com/company/bigthink-ai',
    'https://www.youtube.com/channel/UCNoEOswDp9hgumlEMkDS0lg',
  ],
}
