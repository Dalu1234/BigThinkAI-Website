import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { CLUB } from '../src/content/club'
import type { Project } from '../src/content/projects'
import { checkJoin, type JoinError } from '../src/lib/join'
import Pick from './Pick'

type Status = 'writing' | 'sending' | 'sent'

/** Joining is one sentence. */
export default function JoinForm({
  project,
  nameRef,
}: {
  project: Project
  nameRef: RefObject<HTMLInputElement>
}) {
  const [status, setStatus] = useState<Status>('writing')
  const [error, setError] = useState<JoinError | null>(null)
  const [first, setFirst] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const thanks = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'sent') thanks.current?.focus()
  }, [status])

  const fail = (e: JoinError) => {
    setError(e)
    setStatus('writing')
    const field = form.current?.elements.namedItem(e.field)
    if (field instanceof HTMLElement) field.focus()
  }

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'sending') return
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '')
    const request = {
      project: project.id,
      name: get('name'),
      email: get('email'),
      job: get('job'),
      link: get('link'),
    }
    const wrong = checkJoin(request)
    if (wrong) return fail(wrong)
    setError(null)
    setStatus('sending')
    try {
      const res = await fetch('/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...request, website: get('website') }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setFirst(request.name.trim().split(/\s+/)[0])
      setStatus('sent')
    } catch {
      fail({ field: 'form', message: `That didn’t send. Try again, or email ${CLUB.email}.` })
    }
  }

  if (status === 'sent')
    return (
      <div className="join__inner" ref={thanks} tabIndex={-1}>
        <h2>Got it, {first}.</h2>
        <p className="join__thanks">We have your message and we’ll write back.</p>
      </div>
    )

  return (
    <form className="join__inner" ref={form} onSubmit={send} noValidate>
      <h2>Join this team</h2>
      <div className="join__say">
        I’m{' '}
        <input
          ref={nameRef}
          name="name"
          aria-label="Your name"
          placeholder="your name"
          autoComplete="name"
          aria-invalid={error?.field === 'name'}
        />{' '}
        and I want to{' '}
        <Pick
          name="job"
          label="What you want to do"
          options={[...project.jobs, 'learn as I go']}
          own={{ option: 'something else', label: 'Your idea', placeholder: 'your idea' }}
          invalid={error?.field === 'job'}
        />{' '}
        on {project.name}. Reach me at{' '}
        <span className="join__end">
          <input
            name="email"
            type="email"
            aria-label="Your email"
            placeholder="you@umd.edu"
            autoComplete="email"
            aria-invalid={error?.field === 'email'}
          />
          <i>.</i>
        </span>{' '}
        Here’s something I made:{' '}
        <span className="join__end">
          <input
            name="link"
            type="url"
            aria-label="A link to something you made, optional"
            placeholder="a link, if you have one"
            aria-invalid={error?.field === 'link'}
          />
          <i>.</i>
        </span>
      </div>
      <input
        className="visually-hidden"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <p className="join__error" role="alert">
        {error?.message}
      </p>
      <button type="submit">{status === 'sending' ? 'Sending' : 'Send it'}</button>
      <small>
        No experience needed. Pick “learn as I go” and say hi. Only BigThink AI’s leads see what you
        send.
      </small>
    </form>
  )
}
