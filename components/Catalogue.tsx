import { useEffect, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { LINKS } from '../src/content/club'
import { PROJECTS, searchProjects } from '../src/content/projects'
import { useTakeover } from '../src/lib/useTakeover'
import { loadArt } from '../src/stage/art'
import { setSound } from '../src/stage/sound'

export default function Catalogue() {
  const [query, setQuery] = useState('')
  const [sound, setSoundOn] = useState(true)
  const { enter } = useTakeover()
  const found = searchProjects(query)

  useEffect(() => loadArt(PROJECTS.map((p) => p.theme)), [])
  useEffect(() => setSound(sound), [sound])

  return (
    <section className="projects" id="projects" tabIndex={-1} aria-labelledby="projects-title">
      <div className="intro">
        <h2 id="projects-title">
          Every project runs <br />
          like a startup
        </h2>
        <p>Its own team, its own goal, its own launch. Pick one and join it.</p>
      </div>
      <div className="catalogue">
        <div className="catalogue__bar">
          <input
            className="search"
            type="search"
            placeholder="Search projects"
            aria-label="Search projects"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" data-piece="button" onClick={() => setSoundOn((s) => !s)}>
            {sound ? 'Sound on' : 'Sound off'}
          </button>
        </div>
        <div className="posters">
          {PROJECTS.map((p, i) => (
            <Link
              key={p.id}
              className={`poster poster--${p.theme}`}
              href={`/projects/${p.id}`}
              data-poster={p.theme}
              hidden={!found.includes(p)}
              style={{ '--i': i } as CSSProperties}
              onClick={enter(p.theme, `/projects/${p.id}`)}
            >
              <Image
                src={p.image}
                alt=""
                fill
                unoptimized
                loading="eager"
                style={{ objectPosition: p.focus }}
              />
              <b className={`title title--${p.theme}`}>{p.name}</b>
            </Link>
          ))}
          {found.length === 0 && (
            <p className="nobody" role="status">
              Nobody’s building that yet.{' '}
              <a href={LINKS.discord} target="_blank" rel="noopener noreferrer">
                You could.
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
