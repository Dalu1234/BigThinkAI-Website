import Matter from 'matter-js'
import { G, H, W, eased, mix, random, span } from '../canvas'
import { cover } from '../art'
import { pieces, type Piece } from '../pieces'
import type { Takeover } from '../types'

/* Gravity switches off, slams back on, and then one poster falls through the floor. */
type Body = Piece & { size: number; b: Matter.Body }

export default function worldmodelTakeover(): Takeover {
  const M = Matter,
    en = M.Engine.create({ gravity: { x: 0, y: 0 } }),
    FL = H * 0.965,
    SINK = 2.3,
    GROW = 2.95,
    END = 3.7,
    sc = W < 820 ? 0.8 : 0.7,
    small = sc
  const wall = (x: number, y: number, w: number, h: number) =>
    M.Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.7 })
  M.Composite.add(en.world, [
    wall(W / 2, FL + 100, W * 3, 200),
    wall(-100, H / 2 - H, 200, H * 5),
    wall(W + 100, H / 2 - H, 200, H * 5),
  ])
  const ps: Body[] = pieces().map((p) => {
    const size = p.theme ? small : 1
    const b = M.Bodies.rectangle(
      p.x + p.w / 2,
      p.y + p.h / 2,
      p.w * size,
      Math.max(8, p.h * size),
      {
        restitution: 0.22,
        friction: 0.5,
        frictionAir: 0.004,
        density: p.theme ? 0.002 : 0.0008,
        ...(p.theme ? { chamfer: { radius: 10 } } : {}),
      },
    )
    M.Body.setVelocity(b, { x: random(-1.4, 1.4), y: random(-3.4, -1.2) })
    M.Body.setAngularVelocity(b, random(-0.018, 0.018) * (p.theme ? 1 : 3))
    M.Composite.add(en.world, b)
    return { ...p, size, b }
  })
  const me = ps.find((p) => p.theme === 'worldmodel')!
  let kicked = false
  const stars = Array.from(
    { length: 240 },
    () => [Math.random(), Math.random(), random(0.5, 2)] as const,
  )
  let acc = 0,
    sim = 0
  let from: { x: number; y: number; a: number } | null = null
  const upright = () => ({
    x: me.b.position.x,
    y: me.b.position.y,
    a: Math.atan2(Math.sin(me.b.angle), Math.cos(me.b.angle)),
  })
  const box = (p: Body, s: number) => {
    G.save()
    G.translate(p.b.position.x, p.b.position.y)
    G.rotate(p.b.angle)
    G.scale(s, s)
    G.drawImage(p.c, -p.w / 2, -p.h / 2, p.w, p.h)
    G.restore()
  }
  return {
    swapAt: END,
    duration: END + 0.35,
    draw(t, dt) {
      if (t >= END) {
        G.globalAlpha = 1 - span(END, END + 0.35, t)
        cover(G, 'worldmodel', 0, 0, W, Math.max(H, 520))
        G.globalAlpha = 1
        return
      }
      acc = Math.min(0.1, acc + dt)
      while (acc >= 1 / 60) {
        acc -= 1 / 60
        sim += 1 / 60
        en.gravity.y = sim < 0.8 ? -0.05 : 2.1
        if (sim > 0.8 && !kicked) {
          kicked = true
          for (const p of ps)
            if (p.theme)
              M.Body.setAngularVelocity(p.b, random(0.02, 0.05) * (Math.random() < 0.5 ? -1 : 1))
        }
        if (sim >= SINK && !from) {
          M.Composite.remove(en.world, me.b)
          from = upright()
        }
        M.Engine.update(en, 1000 / 60)
      }
      if (!from && t >= SINK) from = upright()
      const s = t - SINK,
        deep = from && s > 0 ? s * s * H * 1.9 + s * 40 : 0,
        cam = from ? Math.max(0, from.y + deep - H * 0.52) * eased(SINK + 0.12, SINK + 0.6, t) : 0
      G.fillStyle = '#fff'
      G.fillRect(0, 0, W, H)
      G.save()
      G.translate(0, -cam)
      G.fillStyle = '#02060d'
      G.fillRect(0, FL, W, H * 6)
      G.fillStyle = '#cfe3ff'
      for (const [a, b, r] of stars) {
        G.globalAlpha = 0.25 + 0.3 * r
        G.fillRect(a * W, FL + 40 + b * H * 2.4, r, r * (1 + Math.min(16, s > 0 ? s * 18 : 0)))
      }
      G.globalAlpha = 1
      G.fillStyle = '#000'
      G.fillRect(0, FL - 3, W, 14)
      for (const p of ps) if (p !== me || !from) box(p, p.theme ? mix(1, sc, eased(0, 0.6, t)) : 1)
      G.restore()
      if (from) {
        const g = eased(GROW, END, t),
          y0 = from.y + deep - cam,
          w = mix(me.w * sc, W, g),
          h = mix(me.h * sc, H, g),
          x = mix(from.x, W / 2, g),
          y = mix(y0, H / 2, g)
        if (g <= 0) {
          G.save()
          G.translate(from.x, y)
          G.rotate(from.a + s * 0.25)
          G.scale(sc, sc)
          G.drawImage(me.c, -me.w / 2, -me.h / 2, me.w, me.h)
          G.restore()
        } else {
          G.save()
          G.translate(x, y)
          G.rotate((from.a + 0.17) * (1 - g))
          G.beginPath()
          G.roundRect(-w / 2, -h / 2, w, h, 11 * (1 - g))
          G.clip()
          cover(G, 'worldmodel', -w / 2, -h / 2, w, h)
          G.restore()
        }
      }
    },
  }
}
