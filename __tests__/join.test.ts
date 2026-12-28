/** @jest-environment node */
import type { NextApiRequest, NextApiResponse } from 'next'
import handler from '../pages/api/join'

const good = {
  project: 'project-lantern',
  name: ' Ada ',
  email: 'ada@umd.edu',
  job: 'learn as I go',
  link: '',
  website: '',
}

async function send(body: unknown, method = 'POST') {
  const res = { code: 0, body: null as unknown }
  const api = {
    setHeader: () => api,
    status: (c: number) => ((res.code = c), api),
    json: (b: unknown) => ((res.body = b), api),
  }
  await handler({ method, body } as NextApiRequest, api as unknown as NextApiResponse)
  return res
}

const sheet = (answer: unknown, ok = true) =>
  (global.fetch = jest.fn().mockResolvedValue({ ok, json: async () => answer }))

describe('/api/join', () => {
  beforeEach(() => {
    process.env.JOIN_SHEET_URL = 'https://sheet.test'
    process.env.JOIN_SHEET_SECRET = 's3cret'
  })

  test('sends a good request to the sheet', async () => {
    const fetched = sheet({ ok: true })
    expect((await send(good)).code).toBe(200)
    const sent = JSON.parse(fetched.mock.calls[0][1].body)
    expect(sent).toMatchObject({ secret: 's3cret', project: 'Project Lantern', name: 'Ada' })
  })

  test('refuses bad input without calling the sheet', async () => {
    const fetched = sheet({ ok: true })
    expect((await send({ ...good, email: 'nope' })).code).toBe(400)
    expect((await send({ ...good, project: 'made-up' })).code).toBe(400)
    expect((await send({ ...good, link: 'javascript:alert(1)' })).code).toBe(400)
    expect((await send(undefined)).code).toBe(400)
    expect((await send(good, 'GET')).code).toBe(405)
    expect(fetched).not.toHaveBeenCalled()
  })

  test('quietly drops bots', async () => {
    const fetched = sheet({ ok: true })
    expect((await send({ ...good, website: 'spam.com' })).code).toBe(200)
    expect(fetched).not.toHaveBeenCalled()
  })

  test('never claims success when nothing was saved', async () => {
    sheet({ ok: false })
    expect((await send(good)).code).toBe(502)
    global.fetch = jest.fn().mockRejectedValue(new Error('down'))
    expect((await send(good)).code).toBe(502)
    delete process.env.JOIN_SHEET_URL
    expect((await send(good)).code).toBe(503)
  })
})
