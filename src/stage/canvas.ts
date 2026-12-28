/* The one canvas every takeover and every leftover creature is drawn on. It sits above the
   page and ignores the pointer, except while a takeover is playing.

   G, W, H and D are live bindings: import them and they always hold the current value. */

export let G: CanvasRenderingContext2D
export let W = 0
export let H = 0
/** Pixel density of the canvas. */
export let D = 1
/** Roughly one insect. Scales with the screen. */
export let unit = 90

export const TAU = Math.PI * 2

let canvas: HTMLCanvasElement | null = null

export function attach(el: HTMLCanvasElement | null) {
  canvas = el
  const ctx = el?.getContext('2d') ?? null
  if (!ctx) return false
  G = ctx
  resize()
  return true
}

export function resize() {
  W = window.innerWidth
  H = window.innerHeight
  unit = clamp(62, 118, Math.sqrt(W * H) / 11.5)
  density(Math.min(window.devicePixelRatio || 1, W * H > 1.6e6 ? 1.25 : 1.75))
}

/** Lowered mid-swarm on slow machines, so it stays smooth instead of sharp. */
export function density(d: number) {
  if (!canvas) return
  D = d
  canvas.width = W * D
  canvas.height = H * D
}

export function wipe() {
  if (!canvas) return
  G.setTransform(1, 0, 0, 1, 0, 0)
  G.clearRect(0, 0, canvas.width, canvas.height)
}

/** Draw in CSS pixels from here on. */
export const cssPixels = () => G.setTransform(D, 0, 0, D, 0, 0)

export const clamp = (lo: number, hi: number, x: number) => Math.min(hi, Math.max(lo, x))
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const random = (a: number, b: number) => a + Math.random() * (b - a)
/** How far t is from a to b, 0 to 1. */
export const span = (a: number, b: number, t: number) => clamp(0, 1, (t - a) / (b - a))
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeOut = (t: number) => 1 - (1 - t) ** 3
export const eased = (a: number, b: number, t: number) => easeInOut(span(a, b, t))

/** A small offscreen canvas, w by h CSS pixels. */
export function sheet(w: number, h: number, draw?: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, w * D)
  c.height = Math.max(1, h * D)
  const x = c.getContext('2d')!
  x.scale(D, D)
  draw?.(x)
  return c
}

export const font = (name: string) =>
  getComputedStyle(document.querySelector('.app') ?? document.body)
    .getPropertyValue(`--font-${name}`)
    .trim() || 'sans-serif'
