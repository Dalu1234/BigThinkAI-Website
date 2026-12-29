import type { ReactElement } from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import Home from '../pages'
import ProjectPage from '../pages/projects/[slug]'
import Team from '../components/Team'
import { PROJECTS } from '../src/content/projects'

/* NODE_ENV is "test", which counts as development, so force the live behaviour here. */
jest.mock('../src/content/teams', () => {
  const real = jest.requireActual('../src/content/teams')
  return { ...real, SHOW_PLACEHOLDERS: false, teamFor: (id: string) => real.teamFor(id, false) }
})

describe('home', () => {
  test('links every project to its page', () => {
    const { container } = render(<Home builtOn="2026-12-28" />)
    const hrefs = [...container.querySelectorAll('[data-poster]')].map((a) =>
      a.getAttribute('href'),
    )
    expect(hrefs).toEqual(PROJECTS.map((p) => `/projects/${p.id}`))
  })

  test('every link in the header has a section to land on', () => {
    const { container } = render(<Home builtOn="2026-12-28" />)
    for (const a of container.querySelectorAll('.header nav a[href^="/#"]'))
      expect(container.querySelector(a.getAttribute('href')!.slice(1))).toBeInTheDocument()
  })

  test('says so when nothing matches', () => {
    render(<Home builtOn="2026-12-28" />)
    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: 'zzz' } })
    expect(screen.getByRole('status')).toHaveTextContent('Nobody’s building that yet.')
  })
})

describe('the live site never shows placeholders', () => {
  test.each<[string, ReactElement]>([
    ['home', <Home key="h" builtOn="2026-12-28" />],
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

  test('the dropdown works from the keyboard and sends what was picked', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 })
    render(<ProjectPage slug="project-lantern" />)
    const pick = screen.getByRole('combobox', { name: 'What you want to do' })
    expect(pick).toHaveTextContent('train the detector')
    const press = (key: string) => fireEvent.keyDown(pick, { key })
    press('ArrowDown')
    expect(screen.getAllByRole('option')).toHaveLength(6)
    press('ArrowDown')
    press('Enter')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(pick).toHaveTextContent('build the map')
    press('l')
    press('Escape')
    expect(pick).toHaveTextContent('build the map')
    fireEvent.click(pick)
    fireEvent.click(screen.getByRole('option', { name: 'learn as I go' }))
    fill('Your name', 'Ada')
    fill('Your email', 'ada@umd.edu')
    send()
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(JSON.parse((fetch as jest.Mock).mock.calls[0][1].body).job).toBe('learn as I go')
  })

  test('people can type their own idea', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 })
    render(<ProjectPage slug="project-lantern" />)
    fill('Your name', 'Ada')
    fill('Your email', 'ada@umd.edu')
    fireEvent.click(screen.getByRole('combobox', { name: 'What you want to do' }))
    fireEvent.click(screen.getByRole('option', { name: 'something else' }))
    expect(screen.getByLabelText('Your idea')).toHaveFocus()
    send()
    expect(screen.getByRole('alert')).toHaveTextContent('Say what you want to do')
    expect(fetch).not.toHaveBeenCalled()
    fill('Your idea', 'run a bug hunt')
    send()
    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(JSON.parse((fetch as jest.Mock).mock.calls[0][1].body).job).toBe('run a bug hunt')
  })
})
