import { projectById } from '../content/projects'

/** What a join form sends. Checked the same way in the browser and on the server. */
export type JoinRequest = {
  project: string
  name: string
  email: string
  job: string
  link: string
}

export type JoinError = { field: 'name' | 'job' | 'email' | 'link' | 'form'; message: string }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const isWebLink = (s: string) => {
  try {
    return /^https?:$/.test(new URL(s).protocol)
  } catch {
    return false
  }
}

export function checkJoin(r: JoinRequest): JoinError | null {
  if (!r.name.trim())
    return { field: 'name', message: 'Add your name so the team knows who you are.' }
  if (!r.job.trim())
    return { field: 'job', message: 'Say what you want to do, or pick one from the list.' }
  if (!EMAIL.test(r.email.trim()))
    return { field: 'email', message: 'Add an email the team can reach you at.' }
  if (r.link.trim() && !isWebLink(r.link.trim()))
    return { field: 'link', message: 'That link needs to start with https://, or leave it empty.' }
  const tooLong =
    r.name.length > 120 || r.email.length > 200 || r.link.length > 500 || r.job.length > 120
  if (!projectById(r.project) || tooLong)
    return {
      field: 'form',
      message: 'Something in the form isn’t right. Reload the page and try again.',
    }
  return null
}
