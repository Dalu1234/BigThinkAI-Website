import { G, H, TAU, W, clamp, cssPixels, mix, random, sheet, unit } from '../canvas'
import { flap, stamp } from '../lanternfly'
import type { Origin, Takeover } from '../types'

/* They pour out of the poster, cover everything, then lift off. */

type Fly = {
  x: number
  y: number
  x0: number
  y0: number
  t0: number
  t1: number
  s: number
  set: number
  w: number
  ph: number
  a: number
  d: number
  off: boolean
  in: boolean
  out: number
  oa: number
  sp: number
}

/** Fully covered at FULL, then GONE seconds to clear. */
const FULL = 1.98
const GONE = 1.5

let ink: HTMLCanvasElement | null = null
/** The dark that spreads underneath them. */
function blob() {
  if (ink) return ink
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!,
    r = g.createRadialGradient(32, 32, 8, 32, 32, 32)
  r.addColorStop(0, '#03090b')
  r.addColorStop(0.6, '#03090bdd')
  r.addColorStop(1, '#03090b00')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return (ink = c)
}

export default function lanternTakeover(o: Origin, pace = 0.9): Takeover {
  const dark = sheet(W / 4, H / 4)
  const K = dark.getContext('2d')!
  K.setTransform(1, 0, 0, 1, 0, 0)
  const scale = dark.width / (W / 4)
  const blot = (x: number, y: number, r: number, op: GlobalCompositeOperation) => {
    K.globalCompositeOperation = op
    K.drawImage(
      blob(),
      ((x - r) / 4) * scale,
      ((y - r) / 4) * scale,
      (r / 2) * scale,
      (r / 2) * scale,
    )
  }
  const cx = o.left + o.width / 2,
    cy = o.top + o.height / 2,
    far = Math.max(
      Math.hypot(cx, cy),
      Math.hypot(W - cx, cy),
      Math.hypot(cx, H - cy),
      Math.hypot(W - cx, H - cy),
    )
  const cell = unit * 0.8,
    cols = Math.ceil(W / cell) + 1,
    rows = Math.ceil(H / cell) + 1,
    f: Fly[] = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = (c + random(-0.1, 0.9)) * cell,
        y = (r + random(-0.1, 0.9)) * cell,
        d = Math.hypot(x - cx, y - cy) / far
      f.push({
        x,
        y,
        x0: clamp(o.left, o.left + o.width, cx + random(-0.5, 0.5) * o.width),
        y0: clamp(o.top, o.top + o.height, cy + random(-0.5, 0.5) * o.height),
        t0: 0.12 + Math.pow(d, 0.72) * 0.95 + random(0, 0.22),
        t1: 0.42 + d * 0.42 + random(0, 0.15),
        s: unit * random(0.72, 1.35),
        set: Math.random() < 0.07 ? 3 : Math.floor(random(0, 3)),
        w: random(-1, 1),
        ph: random(0, 9),
        a: random(0, TAU),
        d,
        off: false,
        in: false,
        out: (Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2)) * 0.38 + random(0, 0.34),
        oa: Math.atan2(y - H * 0.62, x - W / 2) + random(-0.5, 0.5),
        sp: random(0.8, 1.5),
      })
    }
  f.sort((a, b) => b.d - a.d)
  const cam = Array.from({ length: 30 }, (_, i) => ({
    t0: 0.75 + i * 0.034 + random(0, 0.06),
    x0: cx + random(-0.4, 0.4) * o.width,
    y0: cy + random(-0.4, 0.4) * o.height,
    x: random(-0.05, 1.05) * W,
    y: random(-0.05, 1.05) * H,
    s: unit * random(3.4, 7),
    a: random(-1, 1),
    set: Math.random() < 0.3 ? 3 : Math.floor(random(0, 3)),
    ph: random(0, 9),
  }))
  return {
    pace,
    swapAt: FULL - 0.06,
    duration: FULL + GONE,
    draw(t, _dt, now) {
      const u = t - FULL
      for (const p of f) {
        const k = (t - p.t0) / p.t1
        if (k > 0.72 && !p.in) {
          p.in = true
          blot(p.x, p.y, unit * 1.25, 'source-over')
        }
        if (u > p.out && !p.off) {
          p.off = true
          blot(p.x, p.y, unit * 1.9, 'destination-out')
          blot(p.x, p.y, unit * 1.9, 'destination-out')
        }
      }
      cssPixels()
      if (u < GONE) {
        G.globalAlpha = u > 1 ? clamp(0, 1, 1 - (u - 1) * 3) : 1
        G.drawImage(dark, 0, 0, W, H)
        G.globalAlpha = 1
      }
      const seal = clamp(0, 1, (t - FULL + 0.36) / 0.3) * clamp(0, 1, 1 - u / 0.16)
      if (seal > 0) {
        G.fillStyle = `rgba(3,9,11,${seal})`
        G.fillRect(0, 0, W, H)
      }
      for (const p of f) {
        let k = (t - p.t0) / p.t1
        if (k <= 0) continue
        if (u > p.out) {
          // startled: wings open, red shows, gone
          const q = (u - p.out) * p.sp,
            l = q * q * W * 1.5 + q * 140,
            x = p.x + Math.cos(p.oa) * l,
            y = p.y + Math.sin(p.oa) * l - q * q * H * 0.55,
            s = p.s * (1 + q * 2.6)
          if (x < -s || x > W + s || y < -s || y > H + s) continue
          stamp(x, y, mix(p.a, p.oa + Math.PI / 2, clamp(0, 1, q * 7)), s, p.set, flap(now, p.ph))
          continue
        }
        k = Math.min(1, k)
        const burst = k - 0.045 * Math.sin(k * TAU * 3),
          e = clamp(0, 1, burst * (2 - burst)) // scuttle, stop, scuttle
        const dx = p.x - p.x0,
          dy = p.y - p.y0,
          L = Math.hypot(dx, dy) || 1,
          sway = Math.sin(e * Math.PI) * Math.sin(e * 7 + p.ph) * L * 0.1 * p.w,
          x = p.x0 + dx * e - (dy / L) * sway,
          y = p.y0 + dy * e + (dx / L) * sway
        if (k < 1) {
          p.a = Math.atan2(dy, dx) + Math.PI / 2 + Math.cos(e * 7 + p.ph) * 0.35 * p.w
          stamp(
            x,
            y,
            p.a,
            p.s * Math.min(1, 0.35 + k * 3),
            p.set,
            Math.floor(((k * L) / unit) * 5 + p.ph) & 3,
          )
        } else {
          const j = Math.sin(now * 3 + p.ph * 9) > 0.86
          stamp(
            x,
            y,
            p.a + Math.sin(now * 2.2 + p.ph) * 0.07,
            p.s,
            p.set,
            j ? flap(now, p.ph) : Math.floor(now * (p.ph > 5 ? 7 : 0) + p.ph) & 3,
          )
        }
      }
      for (const c of cam) {
        const k = (t - c.t0) / 0.62
        if (k <= 0 || k >= 1) continue
        const e = k * k
        stamp(
          mix(c.x0, c.x, e),
          mix(c.y0, c.y, e),
          c.a + e * 0.8 * Math.sign(c.a),
          c.s * (0.12 + e * 1.5),
          c.set,
          flap(now, c.ph),
          true,
        )
      }
    },
  }
}
