import Image from 'next/image'
import Avatar from './Avatar'
import type { Project } from '../src/content/projects'
import { teamFor } from '../src/content/teams'

type Props = { project: Project; wide?: boolean; priority?: boolean }

export default function ProjectCard({ project, wide, priority }: Props) {
  const team = teamFor(project.id)
  const people = [...(team.lead ? [team.lead] : []), ...team.members]
  return (
    <article className={`project-card${wide ? ' project-card--wide' : ''}`}>
      <div className="project-card__art">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          sizes={wide ? '(max-width: 1400px) 100vw, 1312px' : '(max-width: 900px) 100vw, 640px'}
          priority={priority}
        />
      </div>
      <div className="project-card__body">
        <div className="project-card__text">
          <h3>
            <a href={`/projects/${project.id}`}>{project.name}</a>
          </h3>
          <p>{project.blurb}</p>
        </div>
        <div className="project-card__meta">
          {people.length > 0 && (
            <span className="project-card__people">
              {people.slice(0, 4).map((p, i) => (
                <Avatar key={i} person={p} size="sm" />
              ))}
            </span>
          )}
          <span className="chip">{project.stage}</span>
        </div>
      </div>
    </article>
  )
}
