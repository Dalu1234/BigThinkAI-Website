import Head from 'next/head'
import { CLUB } from '../src/content/club'

export default function Seo({ title, description }: { title?: string; description: string }) {
  const full = title ? `${title} · ${CLUB.name}` : `${CLUB.name} · ${CLUB.school}`
  return (
    <Head>
      <title>{full}</title>
      <meta name="description" content={description} />
      <meta key="og:title" property="og:title" content={full} />
      <meta key="og:description" property="og:description" content={description} />
    </Head>
  )
}
