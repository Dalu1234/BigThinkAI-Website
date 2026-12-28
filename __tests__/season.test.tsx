import { fireEvent, render, screen } from '@testing-library/react'
import Season from '../components/Season'
import type { ClubEvent } from '../src/content/events'
import { whenLabel } from '../src/lib/dates'
import { buildSeason, nextUp } from '../src/lib/season'

const EVENTS: ClubEvent[] = [
  { id: 'c1', kind: 'community', date: '2027-03-04' },
  {
    id: 'w1',
    kind: 'workshop',
    date: '2027-03-02',
    time: '6 PM',
    title: 'Fine-tuning',
    rsvp: '/x',
  },
  { id: 'w2', kind: 'workshop', date: '2027-03-23', title: 'Agents' },
  {
    id: 's',
    kind: 'special',
    date: '2027-03-26',
    endDate: '2027-03-28',
    title: 'Campus Build',
    headline: 'Make something',
    note: 'Come.',
    color: '#f00',
    ink: '#000',
  },
]
const BREAKS = [{ name: 'Spring break', start: '2027-03-14', end: '2027-03-21' }]
const columns = buildSeason(EVENTS, BREAKS)

describe('the season', () => {
  test('puts a week in one column, in date order, with breaks between', () => {
    expect(columns.map((c) => c.type)).toEqual(['week', 'break', 'week', 'special'])
    expect(columns[0]).toMatchObject({ workshop: { id: 'w1' }, community: { id: 'c1' } })
  })

  test('a second workshop in a week gets its own column', () => {
    const extra: ClubEvent = { id: 'w3', kind: 'workshop', date: '2027-03-03', title: 'Extra' }
    expect(buildSeason([...EVENTS, extra]).filter((c) => c.type === 'week')).toHaveLength(3)
  })

  test('opens on whatever is next, and stays through the last day', () => {
    expect(nextUp(columns, '2027-01-01')).toBe(0)
    expect(nextUp(columns, '2027-03-04')).toBe(0)
    expect(nextUp(columns, '2027-03-05')).toBe(2)
    expect(nextUp(columns, '2027-03-28')).toBe(3)
    expect(nextUp(columns, '2027-06-01')).toBe(3)
  })

  test('says dates the way people do', () => {
    const at = (today: string) => whenLabel('2027-03-04', today, '6 PM')
    expect(at('2027-03-04')).toBe('Today, 6 PM')
    expect(at('2027-03-03')).toBe('Tomorrow, Mar 4, 6 PM')
    expect(at('2027-03-01')).toBe('This Thursday, Mar 4, 6 PM')
    expect(at('2027-02-01')).toBe('Thu, Mar 4, 6 PM')
    expect(at('2027-03-09')).toBe('Thu, Mar 4')
  })

  test('keeps a secret event secret and opens a column when chosen', () => {
    render(<Season columns={columns} builds={[]} today="2027-02-20" />)
    expect(screen.getByText(/We’ll tell you Monday, Mar 1/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Save my seat: Fine-tuning' })).toHaveAttribute(
      'href',
      '/x',
    )
    const special = screen.getByRole('button', { name: /Campus Build/ })
    expect(special).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(special)
    expect(special).toHaveAttribute('aria-expanded', 'true')
  })

  test('no sign-up once it is over', () => {
    render(<Season columns={columns} builds={[]} today="2027-03-10" />)
    expect(screen.queryByRole('link', { name: /Save my seat/ })).toBeNull()
  })
})
