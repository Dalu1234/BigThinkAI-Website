import type { ReactElement } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import Catalogue from '../pages'
import EventsPage from '../pages/events'
import ProjectPage from '../pages/projects/[slug]'
import WorkshopsPage from '../pages/workshops'
import Team from '../components/Team'
import { PROJECTS } from '../src/content/projects'

/* NODE_ENV is "test", which counts as development, so force the live behaviour here. */
jest.mock('../src/content/teams', () => {
  const real = jest.requireActual('../src/content/teams')
  return { ...real, SHOW_PLACEHOLDERS: false, teamFor: (id: string) => real.teamFor(id, false) }
})

describe('catalogue', () => {
  test('links every project to its page', () => {
    const { container } = render(<Catalogue />)
    const hrefs = [...container.querySelectorAll('[data-poster]')].map((a) =>
      a.getAttribute('href'),
    )
    expect(hrefs).toEqual(PROJECTS.map((p) => `/projects/${p.id}`))
  })

  test('says so when nothing matches', () => {
    render(<Catalogue />)
    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: 'zzz' } })
    expect(screen.getByRole('status')).toHaveTextContent('Nobody’s building that yet.')
  })
})

describe('the live site never shows placeholders', () => {
  test.each<[string, ReactElement]>([
    ['events', <EventsPage key="e" builtOn="2026-12-28" />],
    ['workshops', <WorkshopsPage key="w" />],
    ...PROJECTS.map(
      (p) => [p.id, <ProjectPage key={p.id} slug={p.id} />] as [string, ReactElement],
    ),
  ])('%s', (_, page) => {
    const { container } = render(page)
    expect(container.textContent).not.toMatch(/\[[A-Z]/i)
    expect(container.textContent).not.toMatch(/made-up/)
  })
})

describe('team', () => {
  const ada = { name: 'Ada Lovelace', role: 'Team lead', email: 'ada@umd.edu' }

  test('contact opens, and Escape closes it', () => {
    render(
      <Team theme="lantern" team={{ lead: ada, members: [{ name: 'Bo Li', role: 'Vision' }] }} />,
    )
    const button = screen.getByRole('button', { name: 'Contact Ada Lovelace' })
    expect(screen.queryByRole('link', { name: 'ada@umd.edu' })).toBeNull()
    fireEvent.click(button)
    expect(screen.getByRole('link', { name: 'ada@umd.edu' })).toBeVisible()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Contact Bo Li' })).toBeNull()
  })
})

describe('join form', () => {
  const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } })
  const send = () => fireEvent.click(screen.getByRole('button', { name: 'Send it' }))

  test('asks for what is missing before sending anything', () => {
    global.fetch = jest.fn()
    render(<ProjectPage slug="project-lantern" />)
    send()
    expect(screen.getByRole('alert')).toHaveTextContent('Add your name')
    fill('Your name', 'Ada')
    send()
    expect(screen.getByRole('alert')).toHaveTextContent('Add an email')
    expect(fetch).not.toHaveBeenCalled()
  })

  test.each([
    [true, 'Got it, Ada.'],
    [false, /bigthinkai@gmail.com/],
  ])('server says ok: %s', async (ok, text) => {
    global.fetch = jest.fn().mockResolvedValue({ ok, status: ok ? 200 : 503 })
    render(<ProjectPage slug="project-lantern" />)
    fill('Your name', 'Ada Lovelace')
    fill('Your email', 'ada@umd.edu')
    send()
    await waitFor(() => expect(document.querySelector('.join')).toHaveTextContent(text))
  })
})
