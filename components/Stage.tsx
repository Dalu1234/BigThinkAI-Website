import { useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { mountStage, setPlace } from '../src/stage/engine'
import { projectById } from '../src/content/projects'

/** The canvas the takeovers play on. It lives above every page, so one can carry across. */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null)
  const { pathname, query } = useRouter()
  const slug = typeof query.slug === 'string' ? query.slug : ''

  useEffect(() => mountStage(ref.current!), [])
  useEffect(() => {
    setPlace(pathname === '/' ? 'catalogue' : (projectById(slug)?.theme ?? null))
  }, [pathname, slug])

  return <canvas ref={ref} className="stage" aria-hidden="true" />
}
