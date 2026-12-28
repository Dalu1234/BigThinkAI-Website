import type { ProjectTheme } from '../content/projects'
import { D, W, H, attach, cssPixels, density, G, resize, wipe } from './canvas'
import { artReady } from './art'
import { watchPointer } from './pointer'
import { makeResident } from './residents'
import { makeLeave, makeTakeover } from './takeovers'
import type { Origin, Resident, Takeover } from './types'

/* Runs the canvas. One takeover at a time; otherwise whatever lives on the current page. */

type Run = Takeover & { t: number; swap: () => Promise<unknown>; swapped: boolean; landed: boolean }

let run: Run | null = null
let place: ProjectTheme | 'catalogue' | null = null
let resident: Resident | null = null
let mounted = false
let slow = 0.016

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const busy = (on: boolean) => document.documentElement.classList.toggle('takeover', on)

function settle() {
  resident = mounted && !run && place && !calm() ? makeResident(place) : null
}

/** Tell the stage which page it is on, so the right creatures move in. */
export function setPlace(p: typeof place) {
  place = p
  settle()
}

export const isPlaying = () => run !== null

/** Without a canvas, without the art, or for anyone who prefers less motion, links are links. */
export const canPlay = () => mounted && !run && !calm() && artReady()

function begin(take: Takeover, swap: () => Promise<unknown>) {
  run = { ...take, t: 0, swap, swapped: false, landed: false }
  resident = null
  busy(true)
}

/** Play a project's takeover from its poster. False means it cannot play, so just navigate. */
export function playTakeover(theme: ProjectTheme, from: Element, swap: () => Promise<unknown>) {
  if (!canPlay()) return false
  const r = from.getBoundingClientRect()
  const origin: Origin = { left: r.left, top: r.top, width: r.width, height: r.height }
  const take = makeTakeover(theme, origin)
  if (!take) return false
  begin(take, swap)
  return true
}

/** The quick way back out to the catalogue. */
export function playLeave(theme: ProjectTheme, swap: () => Promise<unknown>) {
  if (!mounted || run || calm()) return false
  begin(makeLeave(theme), swap)
  return true
}

export function skip() {
  if (!run) return
  run.stop?.()
  run.t = run.swapped ? run.duration : Math.max(run.t, run.swapAt - 0.02)
}

function finish() {
  run = null
  slow = 0.016
  resize()
  busy(false)
  settle()
}

function step(raw: number, now: number) {
  const r = run!
  r.t += raw / (r.pace ?? 1)
  if (!r.swapped && r.t >= r.swapAt) {
    r.swapped = true
    r.swap().then(
      () => (r.landed = true),
      () => (r.landed = true),
    )
  }
  // stay covered until the next page is really there
  if (r.swapped && !r.landed) r.t = Math.min(r.t, r.swapAt + 0.01)
  if (r.t >= r.duration) return finish()
  cssPixels()
  G.globalAlpha = 1
  r.draw(r.t, raw, now)
}

/** Start the stage on a canvas. Returns how to stop it. */
export function mountStage(canvas: HTMLCanvasElement) {
  if (!attach(canvas)) return () => {}
  mounted = true
  const unwatch = watchPointer()
  const onResize = () => {
    resize()
    if (!run) settle()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') skip()
  }
  addEventListener('resize', onResize)
  addEventListener('keydown', onKey)
  canvas.addEventListener('click', skip)

  let last = 0
  let frame = requestAnimationFrame(function tick(ms) {
    const now = ms / 1000
    const raw = Math.min(0.1, now - last || 0)
    last = now
    wipe()
    if (run) {
      slow = slow * 0.85 + raw * 0.15
      if (slow > 0.026 && D > 0.8) density(0.8)
      step(raw, now)
    } else if (resident && W && H) {
      G.globalAlpha = 1
      resident(Math.min(0.034, raw), now)
    }
    frame = requestAnimationFrame(tick)
  })
  settle()

  return () => {
    mounted = false
    run = null
    resident = null
    busy(false)
    cancelAnimationFrame(frame)
    unwatch()
    removeEventListener('resize', onResize)
    removeEventListener('keydown', onKey)
    canvas.removeEventListener('click', skip)
    attach(null)
  }
}
