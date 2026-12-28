import { Wordmark } from './Logo'
import { CLUB, LINKS } from '../src/content/club'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <Wordmark className="site-footer__word" label={CLUB.name} />
        <div className="site-footer__row">
          <span>{CLUB.school}, College Park</span>
          <ul>
            <li>
              <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a href={LINKS.discord} target="_blank" rel="noopener noreferrer">
                Discord
              </a>
            </li>
            <li>
              <a href={`mailto:${CLUB.email}`}>{CLUB.email}</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
