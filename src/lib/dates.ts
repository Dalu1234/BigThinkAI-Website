/* Events carry a plain 'YYYY-MM-DD'. They are parsed as local time, so an event never shows
   up a day early. Nothing here reads the clock: "today" is always passed in, because pages
   are built ahead of time. */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function parseDay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** A Date as a local 'YYYY-MM-DD'. */
export function toDay(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function addDays(iso: string, n: number) {
  const d = parseDay(iso)
  d.setDate(d.getDate() + n)
  return toDay(d)
}

export const mondayOf = (iso: string) => addDays(iso, -((parseDay(iso).getDay() + 6) % 7))

/** Whole days from today. Rounded, so a clock change in between does not matter. */
export const daysAway = (iso: string, today: string) =>
  Math.round((parseDay(iso).getTime() - parseDay(today).getTime()) / 864e5)

export const month = (iso: string) => MONTHS[parseDay(iso).getMonth()]
export const dayOfMonth = (iso: string) => parseDay(iso).getDate()
export const weekday = (iso: string) => DAYS[parseDay(iso).getDay()]

/** "Mar 2" */
export const shortDate = (iso: string) => `${month(iso)} ${dayOfMonth(iso)}`

/** "Today, 6 PM", "Tomorrow, Mar 2, 6 PM", "This Thursday, Mar 4", "Tue, Mar 9, 6 PM" */
export function whenLabel(iso: string, today: string, time?: string) {
  const n = daysAway(iso, today)
  const at = time && n >= 0 ? `, ${time}` : ''
  if (n === 0) return `Today${at}`
  if (n === 1) return `Tomorrow, ${shortDate(iso)}${at}`
  if (n > 1 && n < 7) return `This ${weekday(iso)}, ${shortDate(iso)}${at}`
  return `${weekday(iso).slice(0, 3)}, ${shortDate(iso)}${at}`
}
