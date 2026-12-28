import React from 'react'
import { render, screen } from '@testing-library/react'
import EventsPage from '../pages/events'
import Home from '../pages/index'
import { EVENTS, NO_EVENTS, splitEvents, type ClubEvent } from '../src/content/events'
import { WORKSHOPS } from '../src/content/workshops'

const duel: ClubEvent = {
  id: 'test-duel',
  title: 'Round One',
  date: '2027-02-10',
  format: 'duel',
  signup: 'https://example.com/signup',
}

describe('events', () => {
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => {
    jest.useRealTimers()
    const i = EVENTS.indexOf(duel)
    if (i >= 0) EVENTS.splice(i, 1)
  })

  test('an event is upcoming through its own day, then past', () => {
    expect(splitEvents([duel], '2027-02-10').upcoming).toEqual([duel])
    expect(splitEvents([duel], '2027-02-11').past).toEqual([duel])
  })

  test('upcoming is soonest first, past is most recent first', () => {
    const days = ['2027-01-03', '2027-01-01', '2027-01-04', '2027-01-02']
    const list = days.map((date) => ({ ...duel, id: date, date }))
    const { upcoming, past } = splitEvents(list, '2027-01-03')
    expect(upcoming.map((e) => e.date)).toEqual(['2027-01-03', '2027-01-04'])
    expect(past.map((e) => e.date)).toEqual(['2027-01-02', '2027-01-01'])
  })

  test('with nothing scheduled, both pages say so', () => {
    jest.setSystemTime(new Date(2027, 0, 5))
    const { unmount } = render(<Home builtOn="2027-01-05" />)
    expect(screen.getByRole('heading', { name: NO_EVENTS.title })).toBeInTheDocument()
    unmount()
    render(<EventsPage builtOn="2027-01-05" />)
    expect(screen.getByRole('heading', { name: NO_EVENTS.title })).toBeInTheDocument()
  })

  test('adding an event puts it on both pages, and a stale build corrects itself', () => {
    EVENTS.push(duel)
    jest.setSystemTime(new Date(2027, 1, 1))
    const home = render(<Home builtOn="2027-01-05" />)
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', duel.signup)
    home.unmount()

    jest.setSystemTime(new Date(2027, 2, 1))
    render(<EventsPage builtOn="2027-01-05" />)
    expect(screen.queryByRole('heading', { name: 'Coming up' })).toBeNull()
    expect(screen.getByRole('heading', { name: duel.title })).toBeInTheDocument()
  })

  test('every event that points at a workshop points at a real one', () => {
    const ids = WORKSHOPS.map((w) => w.id)
    for (const e of EVENTS) if (e.workshopId) expect(ids).toContain(e.workshopId)
  })
})
