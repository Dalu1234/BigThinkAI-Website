import { D, G, TAU } from './canvas'

/* A spotted lanternfly, drawn once per pose and stamped after that. Poses 0 to 3 walk,
   4 to 7 fly. Colour set 3 is the scarlet one. */

/* wing, wing shade, underwing */
const SETS = [
  ['#1F6570', '#0A2B32', '#B5211A'],
  ['#2F8490', '#0F3B43', '#CC2A1E'],
  ['#154B54', '#071E23', '#9C1A14'],
  ['#A81E17', '#3F0A07', '#E03A26'],
]
function draw(px: number, set: string[], pose: number) {
  const c = document.createElement('canvas')
  c.width = c.height = px
  const g = c.getContext('2d')!
  g.scale(px / 200, px / 200)
  g.translate(100, 100)
  const [w1, w2, red] = set,
    fly = pose >= 4
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const sides = (f: (s: number) => void) => {
    for (const s of [-1, 1]) {
      g.save()
      g.scale(s, 1)
      f(s)
      g.restore()
    }
  }
  const spots = (a: number[][], col = '#07090a') => {
    g.fillStyle = col
    for (const [x, y, r] of a) {
      g.beginPath()
      g.ellipse(x, y, r, r * 0.82, 0.4, 0, TAU)
      g.fill()
    }
  }
  if (!fly) {
    // walking: legs in two alternating sets of three
    const sw = [0, 1, 0, -1][pose]
    sides((s) => {
      g.strokeStyle = '#07090a'
      g.lineWidth = 4
      ;[
        [-34, -26],
        [-22, 2],
        [-8, 26],
      ].forEach(([y, d], i) => {
        const k = sw * (i % 2 === (s > 0 ? 0 : 1) ? 1 : -1) * 8
        g.beginPath()
        g.moveTo(8, y)
        g.lineTo(34, y + d * 0.45 + k * 0.5)
        g.lineTo(47, y + d + k)
        g.stroke()
      })
    })
  }
  // underwings: the red it only shows when it is startled
  if (fly) {
    const up = [0.1, 0.62, 1.05, 0.62][pose - 4]
    sides(() => {
      g.save()
      g.translate(6, -14)
      g.rotate(0.35 + up * 0.35)
      g.fillStyle = red
      g.beginPath()
      g.moveTo(0, 0)
      g.bezierCurveTo(30, -16, 74, 0, 72, 34)
      g.bezierCurveTo(66, 62, 28, 66, 6, 44)
      g.closePath()
      g.fill()
      g.save()
      g.clip()
      g.fillStyle = '#07090a'
      g.beginPath()
      g.ellipse(66, 48, 34, 27, -0.6, 0, TAU)
      g.fill()
      g.strokeStyle = '#9FB4B2'
      g.lineWidth = 4
      g.beginPath()
      g.arc(66, 52, 36, 2.6, 5.2)
      g.stroke()
      g.restore()
      spots([
        [22, 8, 4.5],
        [38, 14, 4],
        [24, 28, 4.5],
        [40, 2, 3.5],
      ])
      g.restore()
    })
    sides(() => {
      g.save()
      g.translate(7, -34)
      g.rotate(-0.75 + up * 0.7)
      wing()
      g.restore()
    })
  } else
    sides(() => {
      g.save()
      g.translate(5, -36)
      g.rotate(1.33)
      wing()
      g.restore()
    })
  function wing() {
    const L = g.createLinearGradient(0, 0, 98, 0)
    L.addColorStop(0, w1)
    L.addColorStop(0.62, w1)
    L.addColorStop(1, w2)
    g.fillStyle = L
    g.beginPath()
    g.moveTo(-2, 0)
    g.bezierCurveTo(16, -19, 72, -25, 98, -8)
    g.bezierCurveTo(108, 4, 92, 20, 68, 20)
    g.bezierCurveTo(38, 21, 8, 16, -2, 0)
    g.closePath()
    g.fill()
    g.strokeStyle = '#07090a'
    g.lineWidth = 2.5
    g.stroke()
    spots([
      [18, -2, 4.6],
      [31, -9, 4.4],
      [33, 7, 5],
      [47, -2, 5],
      [60, -11, 4.4],
      [61, 9, 4.8],
    ])
    g.strokeStyle = '#07090a99'
    g.lineWidth = 1.6
    for (let x = 74; x < 100; x += 6) {
      g.beginPath()
      g.moveTo(x, -15 + (x - 74) * 0.3)
      g.lineTo(x - 2, 17 - (x - 74) * 0.4)
      g.stroke()
    }
  }
  // body
  if (fly) {
    g.fillStyle = '#6E4A16'
    g.beginPath()
    g.ellipse(0, 12, 10, 34, 0, 0, TAU)
    g.fill()
    g.strokeStyle = '#07090a'
    g.lineWidth = 5
    for (let y = -8; y < 42; y += 10) {
      g.beginPath()
      g.moveTo(-9, y)
      g.lineTo(9, y)
      g.stroke()
    }
  }
  g.fillStyle = '#07090a'
  g.beginPath()
  g.ellipse(0, -34, 12, 14, 0, 0, TAU)
  g.fill()
  g.beginPath()
  g.ellipse(0, -52, 10, 9, 0, 0, TAU)
  g.fill()
  g.fillStyle = '#FF5A3C'
  sides(() => {
    g.beginPath()
    g.arc(8.5, -51, 3.2, 0, TAU)
    g.fill()
  })
  g.strokeStyle = '#07090a'
  g.lineWidth = 2
  sides(() => {
    g.beginPath()
    g.moveTo(5, -58)
    g.lineTo(11, -68)
    g.stroke()
  })
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalCompositeOperation = 'source-atop'
  const v = g.createRadialGradient(px * 0.46, px * 0.36, px * 0.06, px * 0.5, px * 0.48, px * 0.46)
  v.addColorStop(0, '#fff2')
  v.addColorStop(0.35, '#0000')
  v.addColorStop(1, '#000b')
  g.fillStyle = v
  g.fillRect(0, 0, px, px)
  return c
}
const shade = (im: HTMLCanvasElement) => {
  const c = document.createElement('canvas')
  c.width = c.height = im.width
  const g = c.getContext('2d')!
  g.filter = 'blur(5px)'
  g.drawImage(im, 0, 0)
  g.filter = 'none'
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = 'rgba(2,6,8,.8)'
  g.fillRect(0, 0, c.width, c.height)
  return c
}
let SP: HTMLCanvasElement[][][]
let SHADE: (HTMLCanvasElement | null)[][]

/** Drawn the first time they are needed. */
function hatch() {
  if (SP) return
  SP = SETS.map((s) => [120, 420].map((px) => Array.from({ length: 8 }, (_, i) => draw(px, s, i))))
  SHADE = [0, 3].map((s) => SP[s][1].map((c, i) => (i > 3 ? shade(c) : null)))
}

/** Stamp a fly at (x, y), facing `a`, `s` long. `dark` is the silhouette used up close. */
export function stamp(
  x: number,
  y: number,
  a: number,
  s: number,
  set: number,
  pose: number,
  dark = false,
) {
  hatch()
  const im = (dark ? SHADE[set === 3 ? 1 : 0][pose] : null) ?? SP[set][s * D > 110 ? 1 : 0][pose]
  G.setTransform(D * Math.cos(a), D * Math.sin(a), -D * Math.sin(a), D * Math.cos(a), x * D, y * D)
  G.drawImage(im, -s * 0.75, -s * 0.75, s * 1.5, s * 1.5)
}

export const flap = (t: number, o: number) => 4 + (Math.floor(t * 26 + o) & 3)
