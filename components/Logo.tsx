import { MARK_WITH_STEM, WORDMARK } from '../src/brand/paths'

type Props = { className?: string; label?: string }

function a11y(label?: string) {
  return label
    ? ({ role: 'img', 'aria-label': label } as const)
    : ({ 'aria-hidden': true } as const)
}

export function Wordmark({ className, label }: Props) {
  return (
    <svg className={className} viewBox={WORDMARK.viewBox} {...a11y(label)}>
      <path fill="currentColor" fillRule="evenodd" d={WORDMARK.d} />
    </svg>
  )
}

/** The home hero mark. Its stem runs down into whatever sits below it. */
export function MarkWithStem({ className, label }: Props) {
  return (
    <svg className={className} viewBox={MARK_WITH_STEM.viewBox} {...a11y(label)}>
      <path fill="currentColor" fillRule="evenodd" d={MARK_WITH_STEM.d} />
    </svg>
  )
}
