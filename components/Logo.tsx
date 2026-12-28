import { MARK, WORDMARK } from '../src/brand/paths'

/* Decorative by default: whatever wraps them carries the name. */

export function Mark() {
  return (
    <svg viewBox={MARK.viewBox} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={MARK.d} />
    </svg>
  )
}

export function Wordmark() {
  return (
    <svg viewBox={WORDMARK.viewBox} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={WORDMARK.d} />
    </svg>
  )
}
