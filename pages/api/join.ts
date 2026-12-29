import type { NextApiRequest, NextApiResponse } from 'next'
import { projectById } from '../../src/content/projects'
import { checkJoin, type JoinRequest } from '../../src/lib/join'

/* Join forms go to a private Google Sheet. scripts/join-sheet.gs is the other end, and the
   README says how to set it up. Nothing is stored or logged here. */

type Reply = { ok: true } | { ok: false; message: string; field?: string }

const text = (v: unknown) => (typeof v === 'string' ? v : '')

export default async function handler(req: NextApiRequest, res: NextApiResponse<Reply>) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, message: 'Send this as a POST.' })
  }
  const b = (req.body ?? {}) as Record<string, unknown>
  // a field people cannot see. Only bots fill it in, and they are told it worked
  if (text(b.website)) return res.status(200).json({ ok: true })

  const r: JoinRequest = {
    project: text(b.project),
    name: text(b.name),
    email: text(b.email),
    job: text(b.job),
    link: text(b.link),
  }
  const wrong = checkJoin(r)
  if (wrong) return res.status(400).json({ ok: false, message: wrong.message, field: wrong.field })

  const url = process.env.JOIN_SHEET_URL
  if (!url) return res.status(503).json({ ok: false, message: 'Join forms are not connected yet.' })

  try {
    const sent = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: process.env.JOIN_SHEET_SECRET ?? '',
        project: projectById(r.project)!.name,
        name: r.name.trim(),
        email: r.email.trim(),
        job: r.job.trim(),
        link: r.link.trim(),
      }),
      signal: AbortSignal.timeout(9000),
    })
    // Apps Script answers 200 even when it refuses, so read what it says
    const answer = (await sent.json()) as { ok?: boolean }
    if (!sent.ok || !answer.ok) throw new Error('refused')
    return res.status(200).json({ ok: true })
  } catch {
    return res.status(502).json({ ok: false, message: 'That didn’t go through.' })
  }
}
