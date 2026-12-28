import { font } from './canvas'

/** Code, name, paper colour, ink. */
export type Course = [code: string, name: string, paper: string, ink: string]

/* Real UMD courses. Check the names against the catalog when it changes. */
export const COURSES: Course[] = [
  ['CMSC131', 'Object-Oriented Programming I', '#fff', '#111'],
  ['CMSC132', 'Object-Oriented Programming II', '#F4EFE2', '#111'],
  ['MATH140', 'Calculus I', '#fff', '#7D3A33'],
  ['CMSC216', 'Introduction to Computer Systems', '#7D4B45', '#fff'],
  ['CMSC250', 'Discrete Structures', '#F4EFE2', '#5B5A30'],
  ['MATH141', 'Calculus II', '#C9BE86', '#111'],
  ['CMSC330', 'Organization of Programming Languages', '#fff', '#111'],
  ['CMSC351', 'Algorithms', '#1A1A1A', '#fff'],
  ['STAT400', 'Applied Probability and Statistics I', '#F4EFE2', '#7D3A33'],
  ['ENGL101', 'Academic Writing', '#fff', '#5B5A30'],
]

/** One course sheet, w by h. */
export function drawPaper(
  x: CanvasRenderingContext2D,
  [c, n, bg, fg]: Course,
  w: number,
  h: number,
) {
  x.fillStyle = bg
  x.fillRect(0, 0, w, h)
  x.fillStyle = fg
  x.textBaseline = 'alphabetic'
  x.font = `400 ${w * 0.155}px ${font('advisor')}`
  x.fillText(c, w * 0.08, h * 0.17)
  x.font = `600 ${w * 0.06}px ${font('bt')}`
  let l = '',
    y = h * 0.255
  for (const q of n.split(' ')) {
    if (x.measureText(l + q).width > w * 0.82) {
      x.fillText(l, w * 0.08, y)
      l = ''
      y += w * 0.074
    }
    l += q + ' '
  }
  x.fillText(l, w * 0.08, y)
  x.globalAlpha = 0.35
  for (let i = 0; i < 11; i++)
    x.fillRect(
      w * 0.08,
      y + h * 0.06 + i * h * 0.048,
      w * (0.55 + 0.29 * Math.abs(Math.sin(i * 7.3 + w + c.length * c.charCodeAt(6)))),
      h * 0.014,
    )
  x.globalAlpha = 1
}
