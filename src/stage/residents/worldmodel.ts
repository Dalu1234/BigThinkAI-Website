import { G, H, TAU, W, clamp, cssPixels, random } from '../canvas'
import { pointer } from '../pointer'
import type { Resident } from '../types'

/** One small planet that obeys gravity, three times out of four. */
export default function worldmodel(): Resident {
  const r = clamp(20, 34, W * 0.022)
  const b = { x: W * 0.8, y: -r, vx: -90, vy: 0, bounces: 0, falling: false }
  return (dt) => {
    b.vy += 1500 * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
    const d = Math.hypot(b.x - pointer.x, b.y - pointer.y)
    if (d < r * 3.2 && d > 0) {
      b.vx += ((b.x - pointer.x) / d) * 7800 * dt
      b.vy -= 4160 * dt
    }
    if ((b.x < r && b.vx < 0) || (b.x > W - r && b.vx > 0)) b.vx *= -0.85
    b.vx = clamp(-900, 900, b.vx)
    if (!b.falling && b.y > H - r && b.vy > 0) {
      if (++b.bounces % 4 === 0) b.falling = true
      else {
        b.y = H - r
        b.vy = -Math.max(620, b.vy * 0.82)
        b.vx += random(-60, 60)
      }
    }
    if (b.y > H + r * 7)
      Object.assign(b, { y: -r * 2, vy: 0, falling: false, x: clamp(r, W - r, b.x) })

    cssPixels()
    const g = G.createRadialGradient(b.x - r * 0.4, b.y - r * 0.4, r * 0.1, b.x, b.y, r)
    g.addColorStop(0, '#FFF1D2')
    g.addColorStop(0.5, '#F0CF9B')
    g.addColorStop(1, '#8b6a3c')
    G.fillStyle = g
    G.beginPath()
    G.arc(b.x, b.y, r, 0, TAU)
    G.fill()
  }
}
