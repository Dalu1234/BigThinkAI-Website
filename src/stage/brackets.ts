import { G, mix } from './canvas'
import { font } from './canvas'

/** Four gold corners closing in on a box, with a label. Jarvis's way of looking at things. */
export function brackets(x: number, y: number, w: number, h: number, k: number, label?: string) {
  const g = mix(26, 5, k),
    l = Math.min(24, w * 0.3, Math.max(9, h * 0.4))
  x -= g
  y -= g
  w += g * 2
  h += g * 2
  G.strokeStyle = '#EDB869'
  G.lineWidth = 3
  G.lineCap = 'butt'
  G.beginPath()
  for (const [a, b, c, d] of [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ]) {
    G.moveTo(a + c * l, b)
    G.lineTo(a, b)
    G.lineTo(a, b + d * l)
  }
  G.stroke()
  if (label) {
    G.font = `600 15px ${font('jarvis')}`
    G.textBaseline = 'middle'
    const m = G.measureText(label).width + 14,
      ly = y > 30 ? y - 13 : y + h + 13
    G.fillStyle = '#EDB869'
    G.fillRect(x - 1.5, ly - 11, m * k, 22)
    if (k > 0.7) {
      G.fillStyle = '#0a0c16'
      G.fillText(label, x + 5.5, ly + 1)
    }
  }
}
