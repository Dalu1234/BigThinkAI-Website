import Head from 'next/head'
import { CLUB, ORGANIZATION, SITE } from '../src/content/club'
import type { Project } from '../src/content/projects'

/* What search engines and link previews are told about a page. */

type Page = { path: string; title: string; description: string; image: string; data: object[] }

const HOME: Page = {
  path: '/',
  title: `${CLUB.name} | AI Club at the University of Maryland (UMD)`,
  description: CLUB.about,
  image: '/brand/share.png',
  data: [
    ORGANIZATION,
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      name: CLUB.name,
      url: `${SITE}/`,
      publisher: { '@id': ORGANIZATION['@id'] },
    },
  ],
}

const forProject = (p: Project): Page => ({
  path: `/projects/${p.id}`,
  title: `${p.name} | ${CLUB.name}, AI Club at UMD`,
  description: `${p.blurb} A project by ${CLUB.name}, a student-run AI club at the University of Maryland.`,
  image: p.image,
  data: [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: CLUB.name, item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: p.name, item: `${SITE}/projects/${p.id}` },
      ],
    },
  ],
})

export default function Seo({ project }: { project?: Project }) {
  const { path, title, description, image, data } = project ? forProject(project) : HOME
  const url = SITE + path
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={CLUB.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={SITE + image} />
      <meta name="twitter:card" content="summary_large_image" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': data }).replace(
            /</g,
            '\\u003c',
          ),
        }}
      />
    </Head>
  )
}
