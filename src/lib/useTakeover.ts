import { useRef, type MouseEvent } from 'react'
import { useRouter } from 'next/router'
import type { ProjectTheme } from '../content/projects'
import { canPlay, isPlaying, playLeave, playTakeover } from '../stage/engine'
import { glide } from './glide'

/** Opening in a new tab and the like should behave like any other link. */
const plainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/** Links between the catalogue and a project, with the takeover on the way. */
export function useTakeover() {
  const router = useRouter()
  const lining = useRef(false)
  return {
    enter: (theme: ProjectTheme, href: string) => async (e: MouseEvent<HTMLElement>) => {
      if (!plainClick(e)) return
      if (isPlaying() || lining.current) return e.preventDefault()
      if (!canPlay()) return
      e.preventDefault()
      const poster = e.currentTarget
      // most takeovers throw the catalogue around, so have it fill the screen first
      const catalogue = poster.closest('.catalogue')
      if (catalogue) {
        lining.current = true
        await glide(catalogue.getBoundingClientRect().top + window.scrollY, 380)
        lining.current = false
      }
      const go = () => router.push(href)
      if (!playTakeover(theme, poster, go)) go()
    },
    leave: (theme: ProjectTheme) => (e: MouseEvent<HTMLElement>) => {
      if (!plainClick(e)) return
      if (isPlaying() || playLeave(theme, () => router.push('/#projects'))) e.preventDefault()
    },
  }
}
