import { D, G, H, TAU, W, mix, random, unit } from '../canvas'
import { flap, stamp } from '../lanternfly'
import { pointer } from '../pointer'
import type { Resident } from '../types'

type Walker = {
  x: number
  y: number
  /** Heading. 0 is up. */
  a: number
  s: number
  set: number
  going: boolean
  rest: number
  v: number
  turn: number
  steps: number
  /** Above 0 while flying from (sx, sy) to (tx, ty). */
  air: number
  sx: number
  sy: number
  tx: number
  ty: number
  ph: number
  leaving: boolean
}

type Room = { left: number; top: number; right: number; bottom: number }

const born = (x: number, y: number): Walker => ({
  x,
  y,
  a: random(0, TAU),
  s: unit * random(0.62, 0.95),
  set: Math.floor(random(0, 4)),
  going: false,
  rest: random(0, 1.5),
  v: 0,
  turn: 0,
  steps: 0,
  air: 0,
  sx: 0,
  sy: 0,
  tx: 0,
  ty: 0,
  ph: random(0, 9),
  leaving: false,
})

/** Scuttle, stop, scuttle. Turns back at the walls of the room. */
function walk(b: Walker, room: Room, dt: number, now: number) {
  b.rest -= dt
  if (b.rest < 0) {
    b.going = !b.going
    b.rest = b.going ? random(0.25, 1) : random(0.2, 1.8)
    b.turn = random(-2.2, 2.2)
  }
  const speed = b.going || b.leaving ? unit * 1.5 : 0
  b.v += (speed - b.v) * Math.min(1, dt * 14)
  if (b.v > 4) b.a += b.turn * dt
  const m = b.s * 0.4
  const out =
    b.x < room.left + m || b.x > room.right - m || b.y < room.top + m || b.y > room.bottom - m
  if (!b.leaving && out) {
    const cx = (room.left + room.right) / 2
    const cy = (room.top + room.bottom) / 2
    const d = Math.atan2(cy - b.y, cx - b.x) + Math.PI / 2 - b.a
    b.a += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 6)
    b.going = true
  }
  b.x += Math.sin(b.a) * b.v * dt
  b.y -= Math.cos(b.a) * b.v * dt
  b.steps += ((b.v * dt) / unit) * 7
  const twitch = b.v < 4 && Math.sin(now * 1.7 + b.ph) > 0.965
  stamp(b.x, b.y, b.a, b.s, b.set, twitch ? flap(now, b.ph) : Math.floor(b.steps) & 3)
}

/** Four live on the project page, and fly off when you get close. */
export function onPage(): Resident {
  const flies = Array.from({ length: 4 }, () => born(random(0.35, 0.95) * W, random(0.1, 0.8) * H))
  return (dt, now) => {
    const room = { left: W * 0.04, top: H * 0.04, right: W * 0.96, bottom: H * 0.96 }
    for (const b of flies) {
      if (b.air > 0) {
        b.air -= dt * 1.15
        const k = 1 - Math.max(0, b.air)
        const e = k * k * (3 - 2 * k)
        const x = mix(b.sx, b.tx, e)
        const y = mix(b.sy, b.ty, e) - Math.sin(k * Math.PI) * H * 0.16
        b.a = Math.atan2(y - b.y, x - b.x) + Math.PI / 2
        b.x = x
        b.y = y
        stamp(x, y, b.a, b.s * (1 + Math.sin(k * Math.PI) * 0.9), b.set, flap(now, b.ph))
        continue
      }
      if (Math.hypot(b.x - pointer.x, b.y - pointer.y) < b.s * 1.25) {
        Object.assign(b, { air: 1, sx: b.x, sy: b.y })
        // land somewhere away from the cursor
        for (let i = 0; i < 20; i++) {
          b.tx = random(0.06, 0.94) * W
          b.ty = random(0.08, 0.92) * H
          if (Math.hypot(b.tx - pointer.x, b.ty - pointer.y) > Math.min(W, H) * 0.35) break
        }
        continue
      }
      walk(b, room, dt, now)
    }
  }
}

/** One lives on the Lantern poster. Hover, and more climb out. */
export function onPoster(): Resident {
  let flies: Walker[] = []
  return (dt, now) => {
    const box = document.querySelector('[data-poster="lantern"]')?.getBoundingClientRect()
    if (!box) return
    if (!flies.length) flies.push(born(box.left + box.width * 0.5, box.top + box.height * 0.3))
    const { x, y } = pointer
    const over = x > box.left && x < box.right && y > box.top && y < box.bottom
    const want = over ? 7 : 1
    if (flies.length < want && Math.random() < dt * 9)
      flies.push({
        ...born(random(box.left, box.right), box.bottom + 20),
        a: random(-0.5, 0.5),
        going: true,
        rest: 0,
      })
    if (flies.length > want && Math.random() < dt * 2) flies[flies.length - 1].leaving = true

    G.save()
    G.setTransform(D, 0, 0, D, 0, 0)
    G.beginPath()
    G.roundRect(box.left, box.top, box.width, box.height, 16)
    G.clip()
    const bar = document.querySelector('.header')?.getBoundingClientRect().bottom ?? 0
    G.beginPath()
    G.rect(0, bar, W, H - bar)
    G.clip()
    for (const b of flies) walk(b, box, dt, now)
    G.restore()
    const gone = (b: Walker) =>
      b.leaving &&
      (b.x < box.left - b.s ||
        b.x > box.right + b.s ||
        b.y < box.top - b.s ||
        b.y > box.bottom + b.s)
    flies = flies.filter((b) => !gone(b))
  }
}
