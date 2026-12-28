import ButtonLink from '../../components/ButtonLink'
import Layout from '../../components/Layout'
import ProjectCard from '../../components/ProjectCard'
import { CLUB } from '../../src/content/club'
import { PROJECTS } from '../../src/content/projects'

export default function ProjectsIndex() {
  return (
    <Layout
      title="Projects"
      description={`AI projects built by student teams at ${CLUB.name}, ${CLUB.school}: ${PROJECTS.map(
        (p) => p.name
      ).join(', ')}.`}
    >
      <section className="page-head shell">
        <h1>Projects</h1>
        <p className="lead">Each one is a team with a goal and a launch. Pick one and join it.</p>
        <div className="projects">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={p.id} project={p} wide={i === 0} priority={i === 0} />
          ))}
        </div>
      </section>

      <section className="section shell">
        <div className="frame split">
          <div>
            <h2>Have a problem for us?</h2>
            <p className="lead">Companies and labs can bring one to a team.</p>
          </div>
          <ButtonLink href="/#partners">Partner with us</ButtonLink>
        </div>
      </section>
    </Layout>
  )
}
