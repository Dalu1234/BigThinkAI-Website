import { MARK, MARK_WITH_STEM, WORDMARK } from '../src/brand/paths'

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

/** For the hero, where the T runs on into the black band below. */
export function MarkWithStem() {
  return (
    <svg viewBox={MARK_WITH_STEM.viewBox} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={MARK_WITH_STEM.d} />
    </svg>
  )
}
