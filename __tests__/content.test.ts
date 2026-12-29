import { existsSync } from 'fs'
import { PROJECTS, projectById, searchProjects } from '../src/content/projects'
import { TEAMS, teamFor } from '../src/content/teams'
import { EVENTS } from '../src/content/events'

const ids = (q: string) => searchProjects(q).map((p) => p.id)

describe('content', () => {
  test('search finds projects by interest, not only by name', () => {
    expect(ids('')).toHaveLength(PROJECTS.length)
    expect(ids('lantern')).toEqual(['project-lantern'])
    expect(ids('  ROBOT ')).toEqual(['assembly-jarvis'])
    expect(ids('zzz')).toEqual([])
  })

  test('every team belongs to a project', () => {
    for (const id of Object.keys(TEAMS)) expect(projectById(id)).toBeDefined()
  })

  test('every stand-in character exists, and nobody shares one', () => {
    const used = Object.values(TEAMS).flatMap((t) =>
      [t.lead, ...t.members].map((p) => p?.character),
    )
    const names = used.filter((c): c is string => Boolean(c))
    for (const c of names) expect(existsSync(`public/characters/${c}.webp`)).toBe(true)
    expect(new Set(names).size).toBe(names.length)
  })

  test('an empty team only shows gaps when placeholders are on', () => {
    expect(teamFor('nobody', false)).toEqual({ members: [] })
    expect(teamFor('nobody', true).lead?.name).toBe('[Name]')
  })

  test('event ids are unique and dates are real', () => {
    expect(new Set(EVENTS.map((e) => e.id)).size).toBe(EVENTS.length)
    for (const e of EVENTS) expect(e.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})
