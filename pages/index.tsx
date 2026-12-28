import { useEffect, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Footer from '../components/Footer'
import Header from '../components/Header'
import Seo from '../components/Seo'
import Startup from '../components/Startup'
import { CLUB, LINKS } from '../src/content/club'
import { PROJECTS, searchProjects } from '../src/content/projects'
import { useTakeover } from '../src/lib/useTakeover'
import { loadArt } from '../src/stage/art'
import { setSound } from '../src/stage/sound'

export default function Catalogue() {
  const mark = useRef<HTMLSpanElement>(null)
  const [query, setQuery] = useState('')
  const [sound, setSoundOn] = useState(true)
  const { enter } = useTakeover()
  const found = searchProjects(query)

  useEffect(() => loadArt(PROJECTS.map((p) => p.theme)), [])
  useEffect(() => setSound(sound), [sound])

  // in the header, or in the footer on phones
  const soundButton = (className: string) => (
    <button
      type="button"
      className={className}
      data-piece="button"
      onClick={() => setSoundOn((s) => !s)}
    >
      {sound ? 'Sound on' : 'Sound off'}
    </button>
  )

  return (
    <>
      <Seo description={CLUB.pitch} />
      <main className="catalogue">
        <Header markRef={mark}>{soundButton('header__sound')}</Header>
        <h1 className="visually-hidden">Projects at {CLUB.name}</h1>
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
                priority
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
        <Footer>{soundButton('footer__sound')}</Footer>
      </main>
      <Startup target={mark} />
    </>
  )
}
