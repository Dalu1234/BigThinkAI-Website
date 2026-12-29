import { useRef } from 'react'
import type { GetStaticProps } from 'next'
import Catalogue from '../components/Catalogue'
import Events from '../components/Events'
import Footer from '../components/Footer'
import Header from '../components/Header'
import Hero from '../components/Hero'
import Library from '../components/Library'
import Questions from '../components/Questions'
import Seo from '../components/Seo'
import Startup from '../components/Startup'
import { BREAKS, BUILDS, EVENTS, SAMPLE_BUILDS, SAMPLE_EVENTS, SEASON } from '../src/content/events'
import { SHOW_PLACEHOLDERS } from '../src/content/teams'
import { toDay } from '../src/lib/dates'
import { buildSeason, nextEvent } from '../src/lib/season'
import { useToday } from '../src/lib/useToday'

const REAL = EVENTS.filter((e) => e.date >= SEASON.start)
const SAMPLE = SHOW_PLACEHOLDERS && REAL.length === 0
const SHOWN = SAMPLE ? SAMPLE_EVENTS : REAL
const COLUMNS = buildSeason(SHOWN, BREAKS)

export default function Home({ builtOn }: { builtOn: string }) {
  const mark = useRef<HTMLDivElement>(null)
  const today = useToday(builtOn)
  return (
    <>
      <Seo />
      <Header />
      <main className="home">
        <Hero markRef={mark} next={nextEvent(SHOWN, today)} today={today} />
        <Catalogue />
        <Events
          columns={COLUMNS}
          builds={SAMPLE ? SAMPLE_BUILDS : BUILDS}
          today={today}
          sample={SAMPLE}
        />
        <Library />
        <Questions />
      </main>
      <Footer />
      <Startup target={mark} />
    </>
  )
}

export const getStaticProps: GetStaticProps = async () => ({
  props: { builtOn: toDay(new Date()) },
})
