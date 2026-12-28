import { H, cssPixels, easeOut } from '../canvas'
import { brackets } from '../brackets'
import { pointer } from '../pointer'
import type { Resident } from '../types'

const NAMES: Record<string, string> = {
  H1: 'title',
  H2: 'heading',
  H3: 'name',
  P: 'text',
  LI: 'skill',
  A: 'link',
  BUTTON: 'button',
  INPUT: 'field',
  SELECT: 'field',
  DIV: 'person',
  IMG: 'metal',
}
const THINGS = ['h1', 'h2', 'h3', 'p', 'li', 'a', 'button', 'input', 'select', 'img', '.portrait']
  .map((t) => `.project ${t}`)
  .join()

/** It names whatever you point at. With nobody pointing, it looks around by itself. */
export default function jarvis(): Resident {
  let lock: { x: number; y: number; w: number; h: number; name: string; k: number } | null = null
  return (dt, now) => {
    let el: Element | null =
      pointer.x >= 0
        ? (document.elementFromPoint(pointer.x, pointer.y)?.closest(THINGS) ?? null)
        : null
    if (!el) {
      const seen = [...document.querySelectorAll('.hero h1, .hero p, .about h2, .about p')].filter(
        (q) => {
          const r = q.getBoundingClientRect()
          return r.top > 40 && r.bottom < H
        },
      )
      el = seen[Math.floor(now / 1.8) % seen.length] ?? null
    }
    // gold on gold cannot be seen, and nobody wants it in the way of a form
    if (!el || el.closest('.join')) return
    const name = NAMES[el.tagName] ?? 'part'
    const r = el.getBoundingClientRect()
    const box =
      el.tagName === 'IMG'
        ? { x: pointer.x - 70, y: pointer.y - 70, w: 140, h: 140 }
        : { x: r.left, y: r.top, w: r.width, h: r.height }
    lock = lock ?? { ...box, name, k: 0 }
    if (lock.name !== name) Object.assign(lock, { name, k: 0 })
    lock.k = Math.min(1, lock.k + dt * 4)
    const f = 1 - Math.exp(-dt * 16)
    for (const key of ['x', 'y', 'w', 'h'] as const) lock[key] += (box[key] - lock[key]) * f
    cssPixels()
    brackets(lock.x, lock.y, lock.w, lock.h, easeOut(lock.k), name)
  }
}
