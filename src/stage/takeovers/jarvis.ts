import { TAU, D, G, H, W, clamp, eased, easeInOut, easeOut, mix, random, span } from '../canvas'
import { heroPicture } from '../art'
import { brackets } from '../brackets'
import { asPicture, pieces, type Piece } from '../pieces'
import type { Takeover } from '../types'

/* Everything is identified, taken apart, and put back together as something else. */
type Tile = { x: number; y: number; side: number; r: number; at: number }

export default function jarvisTakeover(): Takeover {
  const ps = pieces(),
    page = asPicture(ps),
    hero = heroPicture('jarvis'),
    gold = '#EDB869',
    nx = Math.max(4, Math.round(W / 170)),
    ny = Math.max(4, Math.round(H / 165)),
    tw = W / nx,
    th = H / ny,
    T: Tile[] = [],
    APART = 1.15,
    GO = 1.65,
    DONE = 3.05,
    END = 3.5
  for (let y = 0; y < ny; y++)
    for (let x = 0; x < nx; x++) T.push({ x, y, side: x < nx / 2 ? 0 : 1, r: random(-1, 1), at: 0 })
  const hands = [0, 1].map((s) => {
    const q = T.filter((a) => a.side === s).sort(
      (a, b) => a.y - b.y || (a.y % 2 ? -1 : 1) * (a.x - b.x) * (s ? -1 : 1),
    )
    q.forEach((a, i) => (a.at = GO + ((i + 0.5) / q.length) * (DONE - GO - 0.25)))
    return q
  })
  const seen: Pick<Piece, 'name' | 'x' | 'y' | 'w' | 'h'>[] = ps.filter((p) => p.name !== 'letter')
  const L = ps.filter((p) => p.name === 'letter')
  if (L.length) {
    const a = L[0],
      z = L[L.length - 1]
    seen.push({ name: 'words', x: a.x, y: a.y, w: z.x + z.w - a.x, h: a.h })
  }
  const mid = (a: Tile, g: number): [number, number] => [
    (a.x + 0.5) * tw + ((a.x + 0.5) / nx - 0.5) * W * 0.1 * g,
    (a.y + 0.5) * th + ((a.y + 0.5) / ny - 0.5) * H * 0.1 * g,
  ]
  return {
    swapAt: END,
    duration: END + 0.3,
    draw(t) {
      if (t >= END) {
        G.globalAlpha = 1 - span(END, END + 0.3, t)
        G.drawImage(hero, 0, 0, W, H)
        G.globalAlpha = 1
        return
      }
      const g = eased(APART, APART + 0.5, t) * (1 - eased(DONE, END, t)),
        dim = eased(0.1, 1, t) * 0.72
      G.fillStyle = '#0a0c16'
      G.fillRect(0, 0, W, H)
      if (t < APART) {
        G.drawImage(page, 0, 0, W, H)
        G.fillStyle = `rgba(10,12,26,${dim})`
        G.fillRect(0, 0, W, H)
      } else {
        G.strokeStyle = '#EDB86922'
        G.lineWidth = 1
        for (let x = 0; x <= W; x += tw / 2) {
          G.beginPath()
          G.moveTo(x, 0)
          G.lineTo(x, H)
          G.stroke()
        }
        for (let y = 0; y <= H; y += th / 2) {
          G.beginPath()
          G.moveTo(0, y)
          G.lineTo(W, y)
          G.stroke()
        }
        for (const a of T) {
          const f = span(a.at - 0.02, a.at + 0.24, t),
            done = f >= 0.5,
            [x, y] = mid(a, g),
            s = 1 - 0.1 * g,
            fl = Math.abs(1 - 2 * easeInOut(f))
          G.save()
          G.translate(x, y)
          G.rotate(a.r * 0.1 * g * (1 - span(a.at, a.at + 0.24, t)))
          G.scale(Math.max(0.02, fl) * s, s)
          G.drawImage(
            done ? hero : page,
            a.x * tw * D,
            a.y * th * D,
            tw * D,
            th * D,
            -tw / 2,
            -th / 2,
            tw + 0.7,
            th + 0.7,
          )
          if (!done) {
            G.fillStyle = `rgba(10,12,26,${dim})`
            G.fillRect(-tw / 2, -th / 2, tw + 0.7, th + 0.7)
          }
          const lit = f > 0 ? Math.max(0, 1 - (t - a.at) * 2.6) : 0,
            edge = Math.max(lit, g * 0.35)
          if (edge > 0.01) {
            G.globalAlpha = edge
            G.strokeStyle = gold
            G.lineWidth = lit > 0.05 ? 3 : 1.5
            G.strokeRect(-tw / 2, -th / 2, tw, th)
          }
          G.restore()
        }
        // two arms, one for each half
        const inn = eased(GO - 0.45, GO, t) * (1 - eased(DONE - 0.1, DONE + 0.35, t))
        if (inn > 0)
          hands.forEach((q, s) => {
            const i = q.findIndex((a) => a.at > t),
              b = q[i < 0 ? q.length - 1 : i],
              a = q[Math.max(0, (i < 0 ? q.length : i) - 1)],
              k = b === a ? 1 : easeOut(span(a.at, b.at, t)),
              [ax, ay] = mid(a, g),
              [bx, by] = mid(b, g),
              bxx = s ? W + 40 : -40,
              byy = H * 1.08,
              hx = mix(s ? W + 160 : -160, mix(ax, bx, k), inn),
              hy = mix(H * 1.1, mix(ay, by, k), inn)
            arm(bxx, byy, hx, hy, s)
          })
      }
      // the scan
      const X = eased(0, 1, t) * (W + 40)
      if (t < 1) {
        const gr = G.createLinearGradient(X - 160, 0, X, 0)
        gr.addColorStop(0, '#EDB86900')
        gr.addColorStop(1, '#EDB86955')
        G.fillStyle = gr
        G.fillRect(X - 160, 0, 160, H)
        G.fillStyle = gold
        G.fillRect(X - 2, 0, 3, H)
      }
      const gone = 1 - span(APART, APART + 0.2, t)
      if (gone > 0) {
        G.globalAlpha = gone
        for (const p of seen) {
          const k = span(0, 0.24, t - ((p.x + p.w * 0.3) / W) * 0.62 - 0.1)
          if (k > 0) brackets(p.x, p.y, p.w, p.h, easeOut(k), p.name)
        }
        G.globalAlpha = 1
      }
    },
  }
}

/** A two-jointed arm from (bx, by) to a hand at (hx, hy). `s` picks which way the elbow bends. */
function arm(bx: number, by: number, hx: number, hy: number, s: number) {
  const dx = hx - bx,
    dy = hy - by,
    d = Math.hypot(dx, dy),
    l = Math.max(d * 0.52, Math.min(W * 0.42, H * 0.62)),
    a = Math.atan2(dy, dx),
    q = Math.acos(clamp(-1, 1, d / (2 * l))) * (s ? 1 : -1),
    ex = bx + Math.cos(a + q) * l,
    ey = by + Math.sin(a + q) * l,
    u = clamp(26, 52, H * 0.055)
  G.lineCap = 'round'
  for (const [x1, y1, x2, y2, w] of [
    [bx, by, ex, ey, u],
    [ex, ey, hx, hy, u * 0.74],
  ]) {
    const n = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2,
      gr = G.createLinearGradient(
        x1 + (Math.cos(n) * w) / 2,
        y1 + (Math.sin(n) * w) / 2,
        x1 - (Math.cos(n) * w) / 2,
        y1 - (Math.sin(n) * w) / 2,
      )
    gr.addColorStop(0, '#2a2f45')
    gr.addColorStop(0.35, '#c9cede')
    gr.addColorStop(0.6, '#6b7390')
    gr.addColorStop(1, '#161a2b')
    G.strokeStyle = '#05060c'
    G.lineWidth = w + 7
    G.beginPath()
    G.moveTo(x1, y1)
    G.lineTo(x2, y2)
    G.stroke()
    G.strokeStyle = gr
    G.lineWidth = w
    G.stroke()
    G.strokeStyle = '#0a0c16'
    G.lineWidth = w * 0.16
    G.beginPath()
    G.moveTo(mix(x1, x2, 0.16), mix(y1, y2, 0.16))
    G.lineTo(mix(x1, x2, 0.84), mix(y1, y2, 0.84))
    G.stroke()
  }
  for (const [x, y, r] of [
    [ex, ey, u * 0.72],
    [hx, hy, u * 0.5],
  ]) {
    G.fillStyle = '#0a0c16'
    G.beginPath()
    G.arc(x, y, r + 4, 0, TAU)
    G.fill()
    G.fillStyle = '#EDB869'
    G.beginPath()
    G.arc(x, y, r, 0, TAU)
    G.fill()
    G.fillStyle = '#0a0c16'
    G.beginPath()
    G.arc(x, y, r * 0.45, 0, TAU)
    G.fill()
  }
  const v = Math.atan2(hy - ey, hx - ex)
  G.strokeStyle = '#c9cede'
  G.lineWidth = u * 0.24
  for (const z of [-1, 1]) {
    G.beginPath()
    G.moveTo(hx + Math.cos(v + z * 0.9) * u * 0.45, hy + Math.sin(v + z * 0.9) * u * 0.45)
    G.lineTo(hx + Math.cos(v + z * 0.55) * u * 1.15, hy + Math.sin(v + z * 0.55) * u * 1.15)
    G.lineTo(hx + Math.cos(v + z * 0.16) * u * 1.6, hy + Math.sin(v + z * 0.16) * u * 1.6)
    G.stroke()
  }
}
