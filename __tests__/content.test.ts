import { existsSync, readFileSync } from 'fs'
import { PROJECTS, projectById, searchProjects } from '../src/content/projects'
import { SITE } from '../src/content/club'
import { TEAMS, teamFor } from '../src/content/teams'
import { EVENTS } from '../src/content/events'

const ids = (q: string) => searchProjects(q).map((p) => p.id)

describe('content', () => {
  test('the sitemap and robots.txt match the site', () => {
    const map = readFileSync('public/sitemap.xml', 'utf8')
    const listed = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(listed).toEqual([`${SITE}/`, ...PROJECTS.map((p) => `${SITE}/projects/${p.id}`)])
    expect(readFileSync('public/robots.txt', 'utf8')).toContain(`${SITE}/sitemap.xml`)
  })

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
