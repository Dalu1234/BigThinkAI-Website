import Image from 'next/image'
import type { GetStaticPaths, GetStaticProps } from 'next'
import ButtonLink from '../../components/ButtonLink'
import Layout from '../../components/Layout'
import TeamTree from '../../components/TeamTree'
import ProjectMotif from '../../components/projects/ProjectMotif'
import { EDGE_APPLICATIONS_OPEN, LINKS, mailto } from '../../src/content/club'
import { PROJECTS, projectById, projectNeighbours } from '../../src/content/projects'
import { teamFor } from '../../src/content/teams'
import { fullDate } from '../../src/lib/dates'

type Props = { slug: string }

const joinHref = EDGE_APPLICATIONS_OPEN ? LINKS.edgeApplication : LINKS.discord
const joinLabel = EDGE_APPLICATIONS_OPEN ? 'Apply' : 'Ask on Discord'

export default function ProjectPage({ slug }: Props) {
  const project = projectById(slug) ?? PROJECTS[0]
  const { next } = projectNeighbours(project.id)
  const team = teamFor(project.id)
  const hasPeople = Boolean(team.lead) || team.members.length > 0

  return (
    <Layout title={project.name} description={project.blurb}>
      <section className="page-head shell">
        <div className="split split--end">
          <div className="project-title">
            <h1>{project.name}</h1>
            <p className="lead">{project.blurb}</p>
          </div>
          <ul className="chips" aria-label="Stage and field">
            <li className="chip chip--solid">{project.stage}</li>
            {project.sector.split(' · ').map((s) => (
              <li className="chip" key={s}>
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="project-art" data-team={project.theme}>
          <div className="scene">
            <div className="scene__plate">
              <Image
                className="scene__art"
                src={project.image}
                alt={project.imageAlt}
                fill
                sizes="(max-width: 1400px) 120vw, 1600px"
                priority
              />
              <ProjectMotif theme={project.theme} />
            </div>
          </div>
        </div>

        <div className="btn-row">
          <ButtonLink href="#join">Join this team</ButtonLink>
          {project.demos?.map((d) => (
            <ButtonLink key={d.href} href={d.href} look="hollow">
              {d.label}
            </ButtonLink>
          ))}
        </div>
      </section>

      <section className="section shell columns">
        <h2>The problem</h2>
        <div className="brief">
          <p className="brief__main">{project.description}</p>
          <p>{project.why}</p>
          <h3>The goal</h3>
          <p>{project.goal}</p>
          <h3>What the team works with</h3>
          <ul className="brief__skills">
            {project.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p>
            Company or lab working on this?{' '}
            <a href={mailto(`Partnering on ${project.name}`)}>Get in touch</a>
          </p>
        </div>
      </section>

      {hasPeople && (
        <section className="section shell">
          <h2>The team</h2>
          <TeamTree lead={team.lead} members={team.members} />
        </section>
      )}

      <section className="section shell" id="join">
        {team.roles.length > 0 ? (
          <>
            <h2>Open roles</h2>
            <ul className="roles">
              {team.roles.map((r, i) => (
                <li className={`role${i === 0 ? ' role--solid' : ''}`} key={i}>
                  <h3>{r.title}</h3>
                  <p>{r.note}</p>
                  <ButtonLink
                    href={r.apply ?? joinHref}
                    invert={i === 0}
                    small
                    aria-label={`${r.apply ? 'Apply' : joinLabel}: ${r.title}`}
                  >
                    {r.apply ? 'Apply' : joinLabel}
                  </ButtonLink>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="frame split">
            <div>
              <h2>Join this team</h2>
              <p className="lead">
                {EDGE_APPLICATIONS_OPEN
                  ? 'Applications are open.'
                  : 'Applications are closed right now. Discord hears first when they open.'}
              </p>
            </div>
            <ButtonLink href={joinHref}>{joinLabel}</ButtonLink>
          </div>
        )}
      </section>

      {team.updates.length > 0 && (
        <section className="section shell columns">
          <div>
            <h2>Progress</h2>
            <p className="lead">Teams post here every time something ships.</p>
          </div>
          <ol className="progress">
            {team.updates.map((u, i) => (
              <li key={i}>
                <h3>{u.link ? <a href={u.link}>{u.text}</a> : u.text}</h3>
                <p>{u.date ? fullDate(u.date) : '[Date]'}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {next && (
        <section className="next-project" aria-label="Keep going">
          <div className="shell split">
            <h2>
              <a href={`/projects/${next.id}`}>Next: {next.name}</a>
            </h2>
            <ButtonLink href="/projects" invert>
              All projects
            </ButtonLink>
          </div>
        </section>
      )}
    </Layout>
  )
}

export const getStaticPaths: GetStaticPaths = async () => ({
  paths: PROJECTS.map((p) => ({ params: { slug: p.id } })),
  fallback: false,
})

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  if (!projectById(slug)) return { notFound: true }
  return { props: { slug } }
}
