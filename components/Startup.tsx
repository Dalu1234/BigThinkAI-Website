import { useEffect, useRef, type RefObject } from 'react'
import { playStartup } from '../src/stage/startup'

const COOKIE = 'bt-started'
const HALF_A_YEAR = 60 * 60 * 24 * 182

/* pages/_document.tsx puts `boot` on <html> before anything is drawn, but only when the
   first page someone lands on is the home page. Moving around the site never triggers it. */
export default function Startup({ target }: { target: RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const skip = useRef<() => void>(() => {})

  useEffect(() => {
    const root = document.documentElement
    if (!root.classList.contains('boot') || !target.current || !canvas.current) return
    const main = document.querySelector('main')
    const open = () => {
      document.cookie = `${COOKIE}=1; max-age=${HALF_A_YEAR}; path=/; samesite=lax`
      root.classList.remove('boot')
      root.classList.add('opening')
      main?.removeAttribute('inert')
    }
    let timer = 0
    const done = () => {
      root.classList.replace('opening', 'opened')
      timer = window.setTimeout(() => root.classList.remove('opened'), 1300)
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      open()
      root.classList.remove('opening')
      return
    }

    let ready = false
    const posters = [...document.querySelectorAll<HTMLImageElement>('[data-poster] img')]
    const waiting = posters.map((i) => i.decode().catch(() => undefined))
    const patience = new Promise((r) => setTimeout(r, 8000))
    Promise.race([Promise.all([document.fonts?.ready, ...waiting]), patience]).then(
      () => (ready = true),
    )

    main?.setAttribute('inert', '')
    const play = playStartup(canvas.current, {
      short: document.cookie.includes(`${COOKIE}=1`),
      target: target.current,
      isReady: () => ready,
      onOpen: open,
      onDone: done,
    })
    skip.current = play.skip
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') play.skip()
    }
    addEventListener('keydown', onKey)
    return () => {
      play.stop()
      clearTimeout(timer)
      removeEventListener('keydown', onKey)
      root.classList.remove('boot', 'opening', 'opened')
      main?.removeAttribute('inert')
    }
  }, [target])

  return (
    <div className="startup" onClick={() => skip.current()}>
      <canvas ref={canvas} aria-hidden="true" />
      <button type="button">Skip</button>
    </div>
  )
}
