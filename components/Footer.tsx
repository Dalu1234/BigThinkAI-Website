import type { ReactNode } from 'react'
import { CLUB, LINKS } from '../src/content/club'

export default function Footer({ children }: { children?: ReactNode }) {
  return (
    <footer className="footer">
      <p>
        <b>{CLUB.line}</b> {CLUB.school}, College Park
      </p>
      <ul>
        <li>
          <a href={LINKS.discord} target="_blank" rel="noopener noreferrer">
            Discord
          </a>
        </li>
        <li>
          <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
        </li>
        <li>
          <a href={`mailto:${CLUB.email}`}>{CLUB.email}</a>
        </li>
      </ul>
      {children}
    </footer>
  )
}
