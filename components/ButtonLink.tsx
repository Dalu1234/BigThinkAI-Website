import type { ReactNode } from 'react'

type Props = {
  href: string
  children: ReactNode
  /** solid: the main action. hollow: everything else. */
  look?: 'solid' | 'hollow'
  /** For use on a black background. */
  invert?: boolean
  small?: boolean
  'aria-label'?: string
}

/** A pill link. Links that leave the site open in a new tab. */
export default function ButtonLink({
  href,
  children,
  look = 'solid',
  invert,
  small,
  ...rest
}: Props) {
  const external = /^https?:/.test(href)
  const cls = ['btn', `btn--${look}`, invert && 'btn--invert', small && 'btn--small']
    .filter(Boolean)
    .join(' ')
  return (
    <a
      className={cls}
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    >
      {children}
    </a>
  )
}
