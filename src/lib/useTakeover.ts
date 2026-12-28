import type { MouseEvent } from 'react'
import { useRouter } from 'next/router'
import type { ProjectTheme } from '../content/projects'
import { isPlaying, playLeave, playTakeover } from '../stage/engine'

/** Opening in a new tab and the like should behave like any other link. */
const plainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

/** Links between the catalogue and a project, with the takeover on the way. Without the
    stage, or for anyone who prefers less motion, they are ordinary links. */
export function useTakeover() {
  const router = useRouter()
  return {
    enter: (theme: ProjectTheme, href: string) => (e: MouseEvent<HTMLElement>) => {
      if (!plainClick(e)) return
      if (isPlaying() || playTakeover(theme, e.currentTarget, () => router.push(href)))
        e.preventDefault()
    },
    leave: (theme: ProjectTheme) => (e: MouseEvent<HTMLElement>) => {
      if (!plainClick(e)) return
      if (isPlaying() || playLeave(theme, () => router.push('/'))) e.preventDefault()
    },
  }
}
