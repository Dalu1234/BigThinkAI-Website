import type { ClubEvent, SpecialEvent, WeeklyEvent } from '../content/events'
import { mondayOf } from './dates'

export type Column =
  | { type: 'week'; id: string; workshop?: WeeklyEvent; community?: WeeklyEvent; last: string }
  | { type: 'special'; id: string; event: SpecialEvent; last: string }
  | { type: 'break'; id: string; name: string }

/** Turn a flat list of events into what the season page draws, in date order. */
export function buildSeason(
  events: ClubEvent[],
  breaks: { name: string; start: string; end: string }[] = [],
): Column[] {
  const items: { at: string; column: Column }[] = []
  const slots = new Map<string, Extract<Column, { type: 'week' }>>()

  for (const e of [...events].sort((a, b) => a.date.localeCompare(b.date))) {
    if (e.kind === 'special') {
      items.push({
        at: e.date,
        column: { type: 'special', id: e.id, event: e, last: e.endDate ?? e.date },
      })
      continue
    }
    // a second workshop in the same week starts a column of its own
    const key = mondayOf(e.date)
    let week = slots.get(key)
    if (!week || week[e.kind]) {
      week = { type: 'week', id: e.id, last: e.date }
      slots.set(key, week)
      items.push({ at: e.date, column: week })
    }
    week[e.kind] = e
    week.last = e.date
  }

  for (const b of breaks) {
    if (items.some((i) => i.at < b.start) && items.some((i) => i.at > b.end))
      items.push({ at: b.start, column: { type: 'break', id: b.name, name: b.name } })
  }
  return items.sort((a, b) => a.at.localeCompare(b.at)).map((i) => i.column)
}

/** The Monday a secret event is announced. */
export const revealDay = (date: string) => mondayOf(date)

/** Index of whatever is next, or the last column once everything is over. */
export function nextUp(columns: Column[], today: string) {
  const i = columns.findIndex((c) => c.type !== 'break' && c.last >= today)
  return i >= 0 ? i : columns.length - 1
}

/** The soonest event that is not over. */
export const nextEvent = (events: ClubEvent[], today: string) =>
  [...events]
    .sort((a, b) => a.date.localeCompare(b.date))
    .find((e) => ((e.kind === 'special' && e.endDate) || e.date) >= today)
