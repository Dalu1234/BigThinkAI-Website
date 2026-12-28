import React from 'react'
import { render, screen } from '@testing-library/react'
import ProjectPage, { getStaticPaths, getStaticProps } from '../pages/projects/[slug]'
import { PROJECTS, projectNeighbours } from '../src/content/projects'
import { TEAMS, teamFor } from '../src/content/teams'
import { CLUB } from '../src/content/club'

const lantern = PROJECTS[0]
const original = TEAMS[lantern.id]

describe('project pages', () => {
  afterEach(() => {
    TEAMS[lantern.id] = original
  })

  test('one static path per project, and an unknown slug is a 404', async () => {
    const result = await getStaticPaths({})
    const slugs = result.paths.map((p) => (typeof p === 'string' ? p : String(p.params?.slug)))
    expect(slugs).toEqual(PROJECTS.map((p) => p.id))
    expect(await getStaticProps({ params: { slug: 'not-a-team' } })).toEqual({ notFound: true })
  })

  test('every project has a team entry', () => {
    expect(Object.keys(TEAMS).sort()).toEqual(PROJECTS.map((p) => p.id).sort())
  })

  test('says what the project is, why it matters and where it stands', () => {
    render(<ProjectPage slug={lantern.id} />)
    expect(screen.getByRole('heading', { level: 1, name: lantern.name })).toBeInTheDocument()
    for (const text of [
      lantern.blurb,
      lantern.description,
      lantern.why,
      lantern.goal,
      lantern.stage,
      lantern.skills[0],
    ]) {
      expect(screen.getByText(text)).toBeInTheDocument()
    }
  })

  test('shows the real team, roles and updates once they are filled in', () => {
    TEAMS[lantern.id] = {
      lead: { name: 'Test Lead', role: 'Project lead' },
      members: [{ name: 'Test Member', role: 'Vision' }],
      roles: [{ title: 'Data engineer', note: 'Own the pipeline.', apply: 'https://example.com/a' }],
      updates: [{ date: '2027-02-01', text: 'First model shipped' }],
    }
    render(<ProjectPage slug={lantern.id} />)
    expect(screen.getByText('Test Lead')).toBeInTheDocument()
    expect(screen.getByText('Test Member')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Apply: Data engineer' })).toHaveAttribute(
      'href',
      'https://example.com/a'
    )
    expect(screen.getByText('February 1, 2027')).toBeInTheDocument()
    expect(screen.queryByText(/^\[/)).toBeNull()
  })

  test('placeholders never reach the live site', () => {
    expect(JSON.stringify(teamFor(lantern.id, true))).toContain('[Name]')
    expect(teamFor(lantern.id, false)).toBe(original)
  })

  test('a partner can reach us from a project page', () => {
    render(<ProjectPage slug={lantern.id} />)
    expect(screen.getByRole('link', { name: /get in touch/i })).toHaveAttribute(
      'href',
      expect.stringContaining(`mailto:${CLUB.email}`)
    )
  })

  test('the motif shares the plate with the art, and is hidden from assistive tech', () => {
    const { container } = render(<ProjectPage slug={lantern.id} />)
    const plate = container.querySelector('.scene__plate')
    expect(plate?.querySelector('img')).toHaveAttribute('alt', lantern.imageAlt)
    expect(plate?.querySelector('.motif')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('[data-team]')).toHaveAttribute('data-team', lantern.theme)
  })

  test('every project links to the next one, and the last wraps to the first', () => {
    render(<ProjectPage slug={lantern.id} />)
    const { next } = projectNeighbours(lantern.id)
    expect(screen.getByRole('link', { name: `Next: ${next!.name}` })).toHaveAttribute(
      'href',
      `/projects/${next!.id}`
    )
    expect(projectNeighbours(PROJECTS[PROJECTS.length - 1].id).next).toBe(PROJECTS[0])
  })
})
