import type { ReactNode } from 'react'
import Head from 'next/head'
import Navigation from './Navigation'
import SiteFooter from './SiteFooter'
import { CLUB } from '../src/content/club'

type Props = { title?: string; description: string; children: ReactNode }

export default function Layout({ title, description, children }: Props) {
  const full = title ? `${title} · ${CLUB.name}` : `${CLUB.name} · ${CLUB.school}`
  return (
    <>
      <Head>
        <title>{full}</title>
        <meta name="description" content={description} />
        <meta key="og:title" property="og:title" content={full} />
        <meta key="og:description" property="og:description" content={description} />
      </Head>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navigation />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  )
}
