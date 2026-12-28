import { useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { GetStaticPaths, GetStaticProps } from 'next'
import Footer from '../../components/Footer'
import Header from '../../components/Header'
import JoinForm from '../../components/JoinForm'
import Seo from '../../components/Seo'
import Team from '../../components/Team'
import { PROJECTS, projectById } from '../../src/content/projects'
import { teamFor } from '../../src/content/teams'
import { useTakeover } from '../../src/lib/useTakeover'
import { loadArt } from '../../src/stage/art'

type Props = { slug: string }

export default function ProjectPage({ slug }: Props) {
  const project = projectById(slug) ?? PROJECTS[0]
  const team = teamFor(project.id)
  const { leave } = useTakeover()
  const name = useRef<HTMLInputElement>(null)

  useEffect(() => loadArt([project.theme]), [project.theme])

  const toForm = () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('join')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
    name.current?.focus({ preventScroll: true })
  }

  return (
    <main className="project" data-theme={project.theme}>
      <Seo title={project.name} description={project.blurb} />
      <Header light onProjects={leave(project.theme)} />

      <section className="hero">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          unoptimized
          priority
          style={{ objectPosition: project.focus }}
        />
        <div className="hero__copy">
          <h1 className={`title--${project.theme}`}>{project.name}</h1>
          <p>{project.blurb}</p>
        </div>
      </section>

      <section className="about">
        <div>
          <p className="about__lead">{project.description}</p>
          <div className="about__buttons">
            <button type="button" className="pill" onClick={toForm}>
              Join this team
            </button>
            {project.demos?.map((d) => (
              <a key={d.href} className="pill pill--hollow" href={d.href}>
                {d.label}
              </a>
            ))}
          </div>
        </div>
        <div className="about__side">
          <h2>Why it matters</h2>
          <p>{project.why}</p>
          <h2>The goal</h2>
          <p>{project.goal}</p>
          <h2>What the team works with</h2>
          <ul>
            {project.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      {(team.lead || team.members.length > 0) && (
        <section className="team">
          <h2>The team</h2>
          <Team team={team} theme={project.theme} />
        </section>
      )}

      <section className="join" id="join">
        <JoinForm key={project.id} project={project} nameRef={name} />
      </section>

      <Footer>
        <Link className="pill pill--hollow" href="/#projects" onClick={leave(project.theme)}>
          All projects
        </Link>
      </Footer>
    </main>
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
