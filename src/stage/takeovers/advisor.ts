import { D, G, H, TAU, W, clamp, eased, font, mix, random, sheet, span } from '../canvas'
import { COURSES, drawPaper } from '../paper'
import { asPicture, pieces } from '../pieces'
import type { Origin, Takeover } from '../types'

/* Buried in the catalog, until it turns into one line. */
type Paper = { x: number; y: number; a: number; v: number; o: number; t: number; i: number }

export default function advisorTakeover(o: Origin): Takeover {
  const page = asPicture(pieces()),
    big = Math.min(W * 0.62, H * 0.4, 330),
    bh = big * 1.28,
    cell = big * 0.52,
    S: Paper[] = [],
    COVER = 1.8,
    LINE = 2.05,
    TELL = 2.75,
    OPEN = 3.75,
    cx = o.left + o.width / 2,
    cy = o.top + o.height / 2
  for (let y = 0; y < Math.ceil(H / cell) + 1; y++)
    for (let x = 0; x < Math.ceil(W / cell) + 1; x++)
      S.push({
        x: (x + random(-0.2, 0.7)) * cell,
        y: (y + random(-0.2, 0.7)) * cell,
        a: random(-0.5, 0.5),
        v: Math.floor(Math.random() * COURSES.length),
        o: Math.random(),
        t: 0,
        i: 0,
      })
  S.sort((a, b) => a.o - b.o)
  const n = S.length
  S.forEach((s, i) => {
    s.t = COVER * Math.pow((i + 0.5) / n, 0.55) - 0.3
  })
  ;[...S].sort((a, b) => a.x - b.x).forEach((s, i) => (s.i = i))
  const pap = COURSES.map((p) => sheet(big, bh, (x) => drawPaper(x, p, big, bh))),
    layer = sheet(W, H),
    Y = layer.getContext('2d')!
  let laid = 0
  const bt = font('bt'),
    adv = font('advisor')
  const x0 = W * 0.1,
    x1 = W * 0.9,
    yy = H * 0.54,
    th = clamp(13, 28, Math.min(H * 0.03, W * 0.034)),
    nodes = ['CMSC131', 'CMSC132', 'CMSC216', 'CMSC330'],
    node = (i: number) => mix(x0, x1, i / 3)
  const put = (
    x: CanvasRenderingContext2D,
    s: Paper,
    px: number,
    py: number,
    k: number,
    a: number,
  ) => {
    x.save()
    x.translate(px, py)
    x.rotate(a)
    x.scale(k, k)
    x.shadowColor = '#0006'
    x.shadowBlur = 18 * D
    x.shadowOffsetY = 6 * D * k
    x.drawImage(pap[s.v], -big / 2, -bh / 2, big, bh)
    x.restore()
  }
  return {
    swapAt: OPEN - 0.1,
    duration: OPEN + 0.75,
    draw(t) {
      if (t < LINE) {
        G.drawImage(page, 0, 0, W, H)
        while (laid < n && S[laid].t + 0.34 <= t) {
          const s = S[laid++]
          put(Y, s, s.x, s.y, 1, s.a)
        }
        G.drawImage(layer, 0, 0, W, H)
        for (let i = laid; i < n && S[i].t < t; i++) {
          const s = S[i],
            k = span(s.t, s.t + 0.34, t),
            e = k * k * (3 - 2 * k)
          put(
            G,
            s,
            mix(cx, s.x, e),
            mix(cy, s.y, e) - Math.sin(k * Math.PI) * H * 0.12,
            mix(0.15, 1, e) + Math.sin(k * Math.PI) * 0.75,
            s.a + (1 - e) * 4 * (s.o - 0.5),
          )
        }
        return
      }
      const e0 = eased(OPEN, OPEN + 0.75, t)
      G.save()
      if (e0 > 0) {
        G.beginPath()
        G.rect(0, 0, W, H)
        G.arc(node(3), yy, e0 * Math.hypot(W, H), 0, TAU, true)
        G.clip()
      }
      G.fillStyle = '#fff'
      G.fillRect(0, 0, W, H)
      if (t < TELL + 0.05) {
        for (const s of S) {
          const e = eased(LINE + s.o * 0.14, TELL - 0.12 + s.o * 0.1, t),
            w = mix(big, (x1 - x0) / n + 1.5, e),
            h = mix(bh, th, e),
            x = mix(s.x, x0 + ((s.i + 0.5) / n) * (x1 - x0), e),
            y = mix(s.y, yy, e)
          G.save()
          G.translate(x, y)
          G.rotate(s.a * (1 - e))
          G.drawImage(pap[s.v], -w / 2, -h / 2, w, h)
          G.globalAlpha = eased(0.35, 1, e)
          G.fillStyle = '#000'
          G.fillRect(-w / 2, -h / 2, w, h)
          G.restore()
        }
      }
      if (t >= TELL - 0.06) {
        G.strokeStyle = '#000'
        G.lineCap = 'round'
        G.lineWidth = th
        G.beginPath()
        G.moveTo(x0, yy)
        G.lineTo(x1, yy)
        G.stroke()
        nodes.forEach((c, i) => {
          const k = span(TELL + i * 0.09, TELL + 0.32 + i * 0.09, t),
            b = k <= 0 ? 0 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2
          if (!k) return
          G.fillStyle = i < 2 ? '#000' : '#fff'
          G.lineWidth = th * 0.62
          G.beginPath()
          G.arc(node(i), yy, th * 1.25 * b, 0, TAU)
          G.fill()
          G.stroke()
          if (i < 2) {
            G.strokeStyle = '#fff'
            G.lineWidth = th * 0.24
            G.beginPath()
            G.moveTo(node(i) - th * 0.42, yy)
            G.lineTo(node(i) - th * 0.1, yy + th * 0.36)
            G.lineTo(node(i) + th * 0.5, yy - th * 0.34)
            G.stroke()
            G.strokeStyle = '#000'
          }
          G.globalAlpha = clamp(0, 1, k * 1.6)
          G.fillStyle = '#000'
          G.textAlign = 'center'
          G.textBaseline = 'alphabetic'
          G.font = `${i === 2 ? 700 : 500} ${clamp(14, 24, W * 0.019)}px ${bt}`
          G.fillText(c, node(i), yy + th * 4)
          G.globalAlpha = 1
        })
        const k = eased(TELL + 0.12, TELL + 0.55, t)
        G.globalAlpha = k
        G.fillStyle = '#000'
        G.textAlign = 'center'
        const f = clamp(27, 72, W * 0.05)
        G.font = `400 ${f}px ${adv}`
        const m = 'Here’s what you take next.'
        if (G.measureText(m).width < W * 0.9) G.fillText(m, W / 2, yy - th * 3.4)
        else {
          G.fillText('Here’s what', W / 2, yy - th * 3.4 - f * 1.1)
          G.fillText('you take next.', W / 2, yy - th * 3.4)
        }
        G.globalAlpha = 1
        G.textAlign = 'left'
      }
      G.restore()
    },
  }
}
