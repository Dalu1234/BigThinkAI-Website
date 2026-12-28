/* ── Event date helpers ───────────────────────────────────────────────
   Events carry a plain 'YYYY-MM-DD'. Parse it as local time (not UTC) so
   an event never shows up a day early for visitors behind GMT.

   Nothing here reads the clock on its own: "today" is always passed in,
   because the site is statically generated and a build-time Date would
   freeze on whatever day it was last deployed.
   ─────────────────────────────────────────────────────────────────── */

export function parseDay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const FULL_MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

/** "Mon · Nov 23" */
export function longDate(iso: string) {
  const d = parseDay(iso)
  return `${DAYS[d.getDay()]} · ${MONTHS[d.getMonth()]} ${d.getDate()}`
}

/** "October 7, 2026" */
export function fullDate(iso: string) {
  const d = parseDay(iso)
  return `${FULL_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

/** A Date as a local 'YYYY-MM-DD'. */
export function toDay(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
