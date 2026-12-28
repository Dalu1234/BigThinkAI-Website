import { projectByTheme, type ProjectTheme } from '../content/projects'
import { H, W, sheet } from './canvas'

const images = new Map<ProjectTheme, HTMLImageElement>()

/** Have the project art ready before anyone clicks. The posters use the same files. */
export function loadArt(themes: ProjectTheme[]) {
  for (const t of themes) {
    if (images.has(t)) continue
    const img = new Image()
    img.src = projectByTheme(t).image
    images.set(t, img)
  }
}

export const artReady = () => images.size > 0 && [...images.values()].every((i) => i.naturalWidth)

/** Settles once every picture has arrived, or failed to. */
export const artLoaded = () =>
  Promise.all([...images.values()].map((i) => i.decode().catch(() => undefined)))

/** object-fit: cover, for canvas, keeping the same part of the art in frame as the page does. */
export function cover(
  x: CanvasRenderingContext2D,
  theme: ProjectTheme,
  left: number,
  top: number,
  w: number,
  h: number,
) {
  const i = images.get(theme)
  if (!i?.naturalWidth) return
  const [fx, fy] = projectByTheme(theme)
    .focus.split(' ')
    .map((v) => parseFloat(v) / 100)
  const s = Math.max(w / i.naturalWidth, h / i.naturalHeight)
  const sw = w / s
  const sh = h / s
  x.drawImage(i, (i.naturalWidth - sw) * fx, (i.naturalHeight - sh) * fy, sw, sh, left, top, w, h)
}

/** The top of a project page, as a picture. */
export const heroPicture = (theme: ProjectTheme) =>
  sheet(W, H, (x) => {
    cover(x, theme, 0, 0, W, Math.max(H, 520))
    const g = x.createLinearGradient(0, H * 0.35, 0, H)
    g.addColorStop(0, '#0000')
    g.addColorStop(1, '#000')
    x.fillStyle = g
    x.fillRect(0, 0, W, H)
  })
