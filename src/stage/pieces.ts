import type { ProjectTheme } from '../content/projects'
import { H, W, sheet } from './canvas'
import { cover } from './art'

/* The catalogue as loose parts, so a takeover can throw it around. Anything on the page
   with data-piece="name" becomes a part. The search text becomes one part per letter. */

export type Piece = {
  name: string
  theme?: ProjectTheme
  x: number
  y: number
  w: number
  h: number
  c: HTMLCanvasElement
}

type Box = { left: number; top: number; width: number; height: number }

function words(x: CanvasRenderingContext2D, el: Element, ox: number, oy: number) {
  const node = el.firstChild
  if (!(node instanceof Text)) return
  const st = getComputedStyle(el)
  const lines: { s: string; x: number; y: number; h: number }[] = []
  x.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`
  x.fillStyle = st.color
  if ('letterSpacing' in x)
    x.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing
  const r = document.createRange()
  for (const m of node.data.matchAll(/\S+/g)) {
    r.setStart(node, m.index)
    r.setEnd(node, m.index + m[0].length)
    const b = r.getBoundingClientRect()
    const line = lines.find((l) => Math.abs(l.y - b.top) < 4)
    if (line) line.s += ` ${m[0]}`
    else lines.push({ s: m[0], x: b.left, y: b.top, h: b.height })
  }
  for (const l of lines) {
    const s = st.textTransform === 'uppercase' ? l.s.toUpperCase() : l.s
    const m = x.measureText(s)
    const mid = (l.h + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2
    x.fillText(s, l.x - ox, l.y - oy + mid)
  }
}

export function pieces(): Piece[] {
  const out: Piece[] = []
  const add = (
    name: string,
    r: Box,
    draw: (x: CanvasRenderingContext2D) => void,
    theme?: ProjectTheme,
  ) => {
    if (r.width && r.top + r.height > 0 && r.top < H)
      out.push({
        name,
        theme,
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
        c: sheet(r.width, r.height, draw),
      })
  }

  for (const e of document.querySelectorAll<HTMLElement>('[data-poster]')) {
    const r = e.getBoundingClientRect()
    const theme = e.dataset.poster as ProjectTheme
    add(
      'poster',
      r,
      (x) => {
        x.beginPath()
        x.roundRect(0, 0, r.width, r.height, 16)
        x.clip()
        cover(x, theme, 0, 0, r.width, r.height)
        const g = x.createLinearGradient(0, r.height * 0.45, 0, r.height)
        g.addColorStop(0, '#0000')
        g.addColorStop(1, '#000d')
        x.fillStyle = g
        x.fillRect(0, 0, r.width, r.height)
        const title = e.querySelector('b')
        if (title) words(x, title, r.left, r.top)
      },
      theme,
    )
  }

  for (const e of document.querySelectorAll<HTMLElement>('[data-piece]')) {
    const r = e.getBoundingClientRect()
    const path = e.querySelector('path')
    const svg = e.querySelector('svg')
    add(e.dataset.piece!, r, (x) => {
      if (!svg || !path) {
        const st = getComputedStyle(e)
        x.fillStyle = st.backgroundColor
        x.beginPath()
        x.roundRect(
          0,
          0,
          r.width,
          r.height,
          Math.min(parseFloat(st.borderRadius) || 0, r.height / 2),
        )
        x.fill()
        return words(x, e, r.left, r.top)
      }
      const v = svg.viewBox.baseVal
      x.scale(r.width / v.width, r.height / v.height)
      x.translate(-v.x, -v.y)
      x.fill(new Path2D(path.getAttribute('d')!), 'evenodd')
    })
  }

  const q = document.querySelector<HTMLInputElement>('.search')
  if (q) {
    const r = q.getBoundingClientRect()
    const st = getComputedStyle(q)
    const bar = parseFloat(st.borderBottomWidth)
    const size = parseFloat(st.fontSize)
    const measure = document.createElement('canvas').getContext('2d')!
    measure.font = `600 ${size}px ${st.fontFamily}`
    let left = r.left
    for (const ch of q.value || q.placeholder) {
      const w = measure.measureText(ch).width
      if (ch !== ' ')
        add('letter', { left, top: r.top, width: w, height: size * 1.1 }, (x) => {
          x.font = measure.font
          x.fillStyle = q.value ? '#000' : '#767676'
          x.textBaseline = 'middle'
          x.fillText(ch, 0, size * 0.57)
        })
      left += w - 0.03 * size
    }
    add('search bar', { left: r.left, top: r.bottom - bar, width: r.width, height: bar }, (x) =>
      x.fillRect(0, 0, r.width, bar),
    )
  }
  return out
}

/** The parts put back together as one picture of the screen. */
export const asPicture = (parts: Piece[]) =>
  sheet(W, H, (x) => {
    x.fillStyle = '#fff'
    x.fillRect(0, 0, W, H)
    for (const p of parts) x.drawImage(p.c, p.x, p.y, p.w, p.h)
  })
