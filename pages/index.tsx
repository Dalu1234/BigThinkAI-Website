import type { GetStaticProps } from 'next'
import ButtonLink from '../components/ButtonLink'
import EventArt from '../components/EventArt'
import Layout from '../components/Layout'
import { MarkWithStem } from '../components/Logo'
import ProjectCard from '../components/ProjectCard'
import { CLUB, LINKS, PARTNER_WAYS, mailto } from '../src/content/club'
import { EVENTS, FORMATS, NO_EVENTS, formatName, splitEvents } from '../src/content/events'
import { PROJECTS } from '../src/content/projects'
import { longDate, toDay } from '../src/lib/dates'
import { useToday } from '../src/lib/useToday'

export default function Home({ builtOn }: { builtOn: string }) {
  const next = splitEvents(EVENTS, useToday(builtOn)).upcoming[0]

  return (
    <Layout description={CLUB.pitch}>
      <section className="hero">
        <div className="shell hero__inner">
          <div className="hero__copy">
            <h1>
              Push beyond <br />
              the frontier <br />
              of AI
            </h1>
            <p className="lead">{CLUB.pitch}</p>
            <div className="btn-row">
              <ButtonLink href="#projects">Join a team</ButtonLink>
              <ButtonLink href="#partners" look="hollow">
                Partner with us
              </ButtonLink>
            </div>
          </div>
          <MarkWithStem className="hero__mark" label="BigThink AI logo" />
        </div>
      </section>

      <section className="next-event" aria-label="Next event">
        <div className="shell split">
          <div>
            <h2>{next ? next.title : NO_EVENTS.title}</h2>
            <p>
              {next
                ? [formatName(next.format), longDate(next.date), next.time, next.location]
                    .filter(Boolean)
                    .join(', ')
                : NO_EVENTS.note}
            </p>
          </div>
          {next ? (
            <ButtonLink href={next.signup ?? '/events'} invert>
              {next.signup ? 'Sign up' : 'See events'}
            </ButtonLink>
          ) : (
            <ButtonLink href={LINKS.discord} invert>
              Hear first on Discord
            </ButtonLink>
          )}
        </div>
      </section>

      <section className="section shell" id="projects">
        <h2>
          Every project runs <br />
          like a startup
        </h2>
        <p className="lead">Its own team, its own goal, its own launch. Pick one and join it.</p>
        <div className="projects">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={p.id} project={p} wide={i === 0} />
          ))}
        </div>
      </section>

      <section className="section shell">
        <div className="split split--end">
          <h2>Show up and compete</h2>
          <ButtonLink href="/events" look="hollow">
            All events
          </ButtonLink>
        </div>
        <ul className="formats">
          {FORMATS.slice(0, 3).map((f) => (
            <li key={f.format}>
              <EventArt format={f.format} />
              <h3>{f.name}</h3>
              <p>{f.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section shell">
        <div className="frame split">
          <div>
            <h2>Missed a workshop?</h2>
            <p className="lead">Every slide deck and notebook, free to use.</p>
          </div>
          <ButtonLink href="/workshops">Open the library</ButtonLink>
        </div>
      </section>

      <section className="partners" id="partners">
        <div className="shell">
          <h2>Partner with us</h2>
          <ul className="partners__ways">
            {PARTNER_WAYS.map((w) => (
              <li key={w.name}>
                <h3>{w.name}</h3>
                <p>{w.note}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href={mailto(`Partnering with ${CLUB.name}`)} invert>
            Work with us
          </ButtonLink>
        </div>
      </section>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async () => ({
  props: { builtOn: toDay(new Date()) },
})
