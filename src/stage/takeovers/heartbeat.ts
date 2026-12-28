import { D, G, H, W, clamp, eased, mix, span } from '../canvas'
import { asPicture, pieces } from '../pieces'
import { heartbeat, hush } from '../sound'
import type { Origin, Takeover } from '../types'

/* The page becomes its own waveform, louder and louder. Then nothing at all. */
export default function heartbeatTakeover(o: Origin): Takeover {
  const page = asPicture(pieces()),
    cx = o.left + o.width / 2,
    B = [0.04, 0.6, 1.04, 1.38, 1.63, 1.81, 1.94, 2.04, 2.12, 2.19],
    STOP = 2.28,
    OPEN = 3.3,
    n = Math.round(W / clamp(5, 7, W / 200)),
    w = W / n,
    seed = Array.from({ length: n }, () => Math.random())
  heartbeat(B, STOP)
  return {
    swapAt: STOP + 0.1,
    duration: OPEN + 0.95,
    stop: hush,
    draw(t) {
      if (t < STOP) {
        const L = t / STOP,
          red = eased(0.45, 0.92, L),
          sq = eased(0.5, 0.97, L),
          last = B.filter((b) => b <= t).pop() || 0,
          k = 1 + (0.02 + 0.07 * L) * Math.exp(-(t - last) * 9)
        G.fillStyle = `rgb(${mix(255, 143, red)},${mix(255, 174, red)},${mix(255, 228, red)})`
        G.fillRect(0, 0, W, H)
        G.save()
        G.translate(cx, H / 2)
        G.scale(k, k)
        G.translate(-cx, -H / 2)
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) * w,
            d = Math.abs(x - cx)
          let y = 0
          for (const b of B) {
            const g = t - b
            if (g < 0 || g > 1.1) continue
            y +=
              Math.exp(-(((d - g * W * 1.35) / (W * 0.055)) ** 2)) *
              Math.exp(-g * 1.5) *
              (26 + L * H * 0.2) *
              (i % 2 ? 1 : -1)
          }
          const J = (q: number) => {
              const j = Math.sin(i * 12.9 + q * 78.2) * 43758.5
              return (j - Math.floor(j)) * 2 - 1
            },
            q = t * 9,
            r = mix(J(Math.floor(q)), J(Math.floor(q) + 1), eased(0, 1, q % 1))
          y += r * L * L * L * H * 0.16
          const env =
              0.05 +
              0.95 *
                Math.pow(
                  Math.abs(
                    Math.sin(i * 0.21 + t * 5) * Math.sin(i * 0.067 + 1.3) * (0.4 + 0.6 * seed[i]),
                  ),
                  0.75,
                ),
            hh = H * mix(1, env * (0.5 + 0.6 * Math.exp(-(t - last) * 7)), sq),
            yy = H / 2 + y - hh / 2
          G.drawImage(page, i * w * D, 0, w * D, page.height, i * w, yy, w + 0.6, hh)
          if (red) {
            G.globalAlpha = red
            G.fillStyle = seed[i] > 0.86 ? '#10131c' : '#F5331F'
            G.fillRect(i * w, yy, w + 0.6, hh)
            G.globalAlpha = 1
          }
        }
        G.restore()
        return
      }
      // silence
      const e = eased(OPEN, OPEN + 0.95, t),
        h = (e * H) / 2
      G.fillStyle = '#fff'
      G.fillRect(0, 0, W, H / 2 - h)
      G.fillRect(0, H / 2 + h, W, H / 2 - h)
      const b = span(OPEN - 0.42, OPEN - 0.02, t)
      G.strokeStyle = '#000'
      G.lineWidth = 4
      G.lineJoin = 'round'
      if (e <= 0) {
        G.beginPath()
        G.moveTo(0, H / 2)
        if (b > 0 && b < 1) {
          const X = W * b,
            a = Math.min(60, H * 0.07)
          G.lineTo(X - 26, H / 2)
          G.lineTo(X - 13, H / 2 - a)
          G.lineTo(X + 4, H / 2 + a * 0.7)
          G.lineTo(X + 16, H / 2)
        }
        G.lineTo(W, H / 2)
        G.stroke()
      } else {
        G.fillStyle = '#000'
        G.globalAlpha = 1 - e
        G.fillRect(0, H / 2 - h - 4, W, 4)
        G.fillRect(0, H / 2 + h, W, 4)
        G.globalAlpha = 1
      }
    },
  }
}
