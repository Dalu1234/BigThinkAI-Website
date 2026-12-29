import { QUESTIONS } from '../src/content/questions'

/** Closed answers are still in the page, so search engines read all of them. */
export default function Questions() {
  return (
    <section className="questions" aria-labelledby="questions-title">
      <h2 id="questions-title">Questions</h2>
      <div>
        {QUESTIONS.map(({ q, a, link }) => (
          <details key={q}>
            <summary>
              <h3>{q}</h3>
            </summary>
            <p>
              {a}{' '}
              {link && (
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              )}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}
