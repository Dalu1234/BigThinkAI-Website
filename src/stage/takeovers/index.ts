import type { ProjectTheme } from '../../content/projects'
import { G, H, TAU, W, clamp, eased } from '../canvas'
import type { Origin, Takeover } from '../types'
import advisor from './advisor'
import heartbeat from './heartbeat'
import jarvis from './jarvis'
import lantern from './lantern'
import worldmodel from './worldmodel'

const ENTER: Record<ProjectTheme, (o: Origin) => Takeover> = {
  lantern: (o) => lantern(o),
  worldmodel,
  heartbeat,
  jarvis,
  advisor,
}

export const makeTakeover = (theme: ProjectTheme, origin: Origin) => ENTER[theme](origin)

/* Leaving is quick: white closes in the project's own way, and the catalogue is there.
   Each draws the closed part, k from 0 (open) to 1 (all white). */
const CLOSE: Record<Exclude<ProjectTheme, 'lantern'>, (k: number) => void> = {
  heartbeat: (k) => {
    G.fillRect(0, 0, W, (H / 2) * k)
    G.fillRect(0, H - (H / 2) * k, W, (H / 2) * k + 1)
  },
  worldmodel: (k) => G.fillRect(0, 0, W, H * k),
  jarvis: (k) => {
    const nx = Math.round(W / 170)
    const ny = Math.round(H / 165)
    for (let y = 0; y < ny; y++)
      for (let x = 0; x < nx; x++) {
        const q = clamp(0, 1, k * 2 - (x / nx + y / ny) / 2)
        G.fillRect((x * W) / nx, (y * H) / ny, (W / nx) * q + (q >= 1 ? 1 : 0), H / ny + 1)
      }
  },
  advisor: (k) => {
    G.beginPath()
    G.rect(0, 0, W, H)
    G.arc(W / 2, H / 2, (Math.max(0, 1 - k) * Math.hypot(W, H)) / 2, 0, TAU, true)
    G.fill()
  },
}

export function makeLeave(theme: ProjectTheme): Takeover {
  if (theme === 'lantern')
    return lantern({ left: W * 0.3, top: H * 0.75, width: W * 0.4, height: H * 0.25 }, 0.62)
  return {
    swapAt: 0.55,
    duration: 0.95,
    draw(t) {
      G.fillStyle = '#fff'
      if (t >= 0.55) G.globalAlpha = 1 - eased(0.6, 0.95, t)
      CLOSE[theme](t >= 0.55 ? 1 : eased(0, 0.55, t))
      G.globalAlpha = 1
    },
  }
}
