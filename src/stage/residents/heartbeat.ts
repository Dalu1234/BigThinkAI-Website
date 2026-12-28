import { G, H, W, clamp, cssPixels } from '../canvas'
import { pointer } from '../pointer'
import type { Resident } from '../types'

/** One line across the page. It only makes a sound when you do. */
export default function heartbeat(): Resident {
  let loud = 0
  let phase = 0
  return (dt) => {
    pointer.energy *= Math.exp(-dt * 2.2)
    loud += (pointer.energy - loud) * (1 - Math.exp(-dt * (pointer.energy > loud ? 9 : 2.4)))
    phase += dt * (1 + loud * 6)
    const y = H * 0.2 - window.scrollY
    if (y < -H * 0.3) return

    cssPixels()
    G.strokeStyle = '#fff'
    G.lineWidth = clamp(7, 13, W * 0.009)
    G.lineJoin = G.lineCap = 'round'
    G.beginPath()
    G.moveTo(-20, y)
    const n = Math.max(8, Math.round(W / 90))
    const w = W / n
    const at = pointer.x < 0 ? W / 2 : pointer.x
    for (let i = 0; i < n; i++) {
      const x = i * w
      const near = Math.exp(-((((i + 0.5) * w - at) / (W * 0.22)) ** 2))
      const h = loud * near * H * 0.17 * (0.45 + 0.55 * Math.abs(Math.sin(i * 2.1 + phase)))
      const up = y + (i % 2 ? 0.5 : -1) * h
      G.bezierCurveTo(x + w * 0.4, y, x + w * 0.3, up, x + w * 0.5, up)
      G.bezierCurveTo(x + w * 0.7, up, x + w * 0.6, y, x + w, y)
    }
    G.stroke()
  }
}
