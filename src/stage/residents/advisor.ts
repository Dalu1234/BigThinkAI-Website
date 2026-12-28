import { D, G, H, W, clamp, cssPixels, sheet } from '../canvas'
import { COURSES, drawPaper } from '../paper'
import { pointer } from '../pointer'
import type { Resident } from '../types'

/** A few loose course sheets that blow away from you. They stay with the top of the page. */
export default function advisor(): Resident {
  const w = clamp(84, 130, W * 0.09)
  const h = w * 1.28
  const pages = [
    { hx: 0.62, hy: 0.2, a: 0.2, v: 3 },
    { hx: 0.83, hy: 0.42, a: -0.25, v: 1 },
    { hx: 0.72, hy: 0.7, a: 0.12, v: 7 },
  ].map((p) => ({
    ...p,
    x: p.hx * W,
    y: p.hy * H,
    vx: 0,
    vy: 0,
    va: 0,
    c: sheet(w, h, (x) => drawPaper(x, COURSES[p.v], w, h)),
  }))
  return (dt, now) => {
    cssPixels()
    const drag = Math.exp(-dt * 1.9)
    for (const s of pages) {
      const dx = s.x - pointer.x
      const dy = s.y - window.scrollY - pointer.y
      const d = Math.hypot(dx, dy) || 1
      if (d < w * 1.5) {
        s.vx += (dx / d) * 4200 * dt
        s.vy += (dy / d) * 4200 * dt
        s.va += (dx > 0 ? 1 : -1) * 9 * dt
      }
      s.vx = (s.vx + (s.hx * W + Math.sin(now * 0.5 + s.v) * 16 - s.x) * 1.6 * dt) * drag
      const home = s.hy * H + Math.sin(now * 0.8 + s.v) * 12
      s.vy = (s.vy + (home - s.y) * 1.6 * dt) * drag
      s.va = (s.va - (s.a - Math.sin(now * 0.6 + s.v) * 0.2) * 1.4 * dt) * drag
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.a += s.va * dt
      G.save()
      G.translate(s.x, s.y - window.scrollY)
      G.rotate(s.a)
      G.shadowColor = '#0008'
      G.shadowBlur = 20 * D
      G.shadowOffsetY = 8 * D
      G.drawImage(s.c, -w / 2, -h / 2, w, h)
      G.restore()
    }
  }
}
