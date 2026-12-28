import { clamp, mix } from './canvas'
import { MARK } from '../brand/paths'

/* The startup. One line draws the logo and three seams. The line swells, two of three
   panels fill, and the panels slide apart. The logo travels to its place in the hero.

   It is also the loading screen: the panels stay shut until the posters are ready. */

/** Ease in and out. A higher n holds the ends longer. */
const io = (a: number, b: number, t: number, n = 3) => {
  const x = clamp(0, 1, (t - a) / (b - a))
  return x < 0.5 ? (2 * x) ** n / 2 : 1 - (2 - 2 * x) ** n / 2
}

/** Centre lines of the logo in its own 400 x 400 space: path, when it starts, when it ends. */
const STROKES: [string, number, number][] = [
  ['M377.45 186A178 178 0 0 1 22.55 214A178 178 0 0 1 377.45 186', 0.35, 1.75],
  ['M377.45 186H108', 1.45, 2.2],
  ['M291 186V346', 1.62, 2.2],
  ['M196 186C206 170 204 146 196 128C186 108 170 100 150 100H108V186', 1.78, 2.45],
  ['M196 186C216 198 222 220 221 242C219 276 196 296 164 296H108V186', 1.78, 2.45],
]
const SEAMS = [90, 210, 330]
/** Direction each panel leaves in, and whether it is solid. */
const PANELS: [number, boolean][] = [
  [270, true],
  [30, true],
  [150, false],
]
/** The lock-up is complete here, and OPENING later the panels are gone. */
const REST = 3.95
const OPENING = 1.46

const direction = (deg: number) => [
  Math.cos((deg * Math.PI) / 180),
  Math.sin((deg * Math.PI) / 180),
]

type Options = {
  short: boolean
  /** Where the logo should land. The ring fills the top square of this box. */
  target: Element
  isReady: () => boolean
  onOpen: () => void
  onDone: () => void
}

export function playStartup(canvas: HTMLCanvasElement, o: Options) {
  const g = canvas.getContext('2d')
  if (!g) {
    o.onOpen()
    o.onDone()
    return { skip: () => {}, stop: () => {} }
  }
  const logo = new Path2D(MARK.d)
  const lines = STROKES.map(([d, a, b]) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    el.setAttribute('d', d)
    return { el, path: new Path2D(d), length: el.getTotalLength() + 2, a, b }
  })
  const ring = lines[0]

  let W = 0
  let H = 0
  let D = 1
  let S = 1
  let gap = 0
  let far = 0
  let to = { x: 0, y: 0, s: 1 }
  const size = () => {
    W = innerWidth
    H = innerHeight
    D = Math.min(devicePixelRatio || 1, 2)
    canvas.width = W * D
    canvas.height = H * D
    S = Math.min(H * 0.36, W * 0.56) / 384
    gap = 28 * S // the same thickness as the logo's own line
    far = Math.hypot(W, H) * 2.2
    const m = o.target.getBoundingClientRect()
    to = { x: m.left + m.width / 2, y: m.top + m.width / 2, s: m.width / 384 }
  }

  /** A third of the screen, `inset` short of its neighbours. */
  const wedge = (mid: number, inset: number) => {
    const [bx, by] = direction(mid)
    const [lx, ly] = direction(mid - 60)
    const [rx, ry] = direction(mid + 60)
    const v = inset / Math.sin(Math.PI / 3)
    g.moveTo(bx * v, by * v)
    g.lineTo(bx * v + lx * far, by * v + ly * far)
    g.lineTo(bx * (v + far * 2), by * (v + far * 2))
    g.lineTo(bx * v + rx * far, by * v + ry * far)
    g.closePath()
  }

  /** How far a panel has to slide to be off the screen. */
  const travel = (mid: number) => {
    const [bx, by] = direction(mid)
    let d = 0
    for (let i = 0; i <= 24; i++) {
      const k = i / 24 - 0.5
      for (const [x, y] of [
        [k * W, -H / 2],
        [k * W, H / 2],
        [-W / 2, k * H],
        [W / 2, k * H],
      ])
        d = Math.max(d, x * bx + y * by - Math.abs(x * by - y * bx) * 0.577)
    }
    return d + gap * 2
  }

  let t = o.short ? REST - 0.5 : 0
  let opened = -1
  let last = 0
  let frame = 0

  const draw = () => {
    const u = opened < 0 ? -1 : t - opened
    const R = 192 * S
    const reach = Math.hypot(W, H) / 2
    g.setTransform(D, 0, 0, D, 0, 0)
    g.clearRect(0, 0, W, H)
    if (u < 0.02) {
      g.fillStyle = '#fff'
      g.fillRect(0, 0, W, H)
    }
    const swell = io(2.3, 3.15, t, 4)
    const fill = io(2.95, 3.95, t, 4)

    if (fill > 0) {
      g.save()
      g.translate(W / 2, H / 2)
      if (fill < 1) {
        g.beginPath()
        g.arc(0, 0, mix(R, reach + 4, fill), 0, 7)
        g.clip()
      }
      PANELS.forEach(([mid, solid], k) => {
        const [bx, by] = direction(mid)
        const q = travel(mid) * io(k * 0.06, 1.2 + k * 0.06, u, 4)
        g.save()
        g.translate(bx * q, by * q)
        if (!solid) {
          g.beginPath()
          wedge(mid, gap * 1.4)
          g.fillStyle = '#fff'
          g.fill()
        }
        g.beginPath()
        wedge(mid, gap / 2)
        if (!solid) wedge(mid, gap * 1.5)
        g.fillStyle = '#000'
        g.fill('evenodd')
        g.restore()
      })
      g.restore()
    }

    // the seams, as hairlines from the ring to the edges of the screen
    const seam = io(1.15, 2.55, t)
    if (seam > 0.012 && t < 3.4 && u < 0) {
      g.save()
      g.translate(W / 2, H / 2)
      g.strokeStyle = '#000'
      g.lineWidth = 1.5
      g.globalAlpha = 1 - io(2.95, 3.35, t)
      for (const a of SEAMS) {
        const [x, y] = direction(a)
        const m = R + (reach - R) * seam
        g.beginPath()
        g.moveTo(x * R, y * R)
        g.lineTo(x * m, y * m)
        g.stroke()
      }
      g.restore()
    }

    // the logo, and its trip to the hero
    const f = u < 0 ? 0 : io(0.22, 1.3, u, 4)
    const s = S * Math.pow(to.s / S, f)
    g.save()
    g.translate(mix(W / 2, to.x, f), mix(H / 2, to.y, f))
    if (fill > 0) {
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(0, 0, 192 * s * mix(1, mix(1.17, 1, f), fill), 0, 7)
      g.fill()
    }
    g.scale(s, s)
    g.translate(-200, -200)
    g.strokeStyle = g.fillStyle = '#000'
    if (swell < 1) {
      g.save()
      if (swell > 0.5) g.clip(logo, 'evenodd')
      g.lineCap = g.lineJoin = 'round'
      g.lineWidth = mix(2.4 / s, 31, swell)
      for (const l of lines) {
        const k = io(l.a, l.b, t)
        if (k <= 0.004) continue
        g.setLineDash([l.length * k, l.length * 2])
        g.stroke(l.path)
      }
      g.restore()
      // the point the whole thing starts from
      const dot = io(0.08, 0.45, t) * (1 - io(1.5, 2, t))
      if (dot > 0) {
        const p = ring.el.getPointAtLength(ring.length * io(ring.a, ring.b, t))
        g.beginPath()
        g.arc(p.x, p.y, 9 * dot, 0, 7)
        g.fill()
      }
    }
    const solid = io(3.02, 3.16, t)
    if (solid > 0) {
      g.globalAlpha = solid
      g.fill(logo, 'evenodd')
    }
    g.restore()
  }

  const stop = () => {
    cancelAnimationFrame(frame)
    removeEventListener('resize', size)
  }
  const tick = (ms: number) => {
    const now = ms / 1000
    t += Math.min(0.05, now - last || 0)
    last = now
    if (opened < 0 && t >= REST + (o.short ? 0.1 : 0.35) && o.isReady()) {
      opened = t
      size()
      o.onOpen()
    }
    draw()
    if (opened >= 0 && t - opened > OPENING) {
      stop()
      o.onDone()
      return
    }
    frame = requestAnimationFrame(tick)
  }
  size()
  addEventListener('resize', size)
  frame = requestAnimationFrame(tick)

  /** Glide to the finished lock-up and open. */
  const skip = () => {
    if (opened < 0 && t < REST - 0.9) t = REST - 0.9
  }
  return { skip, stop }
}
