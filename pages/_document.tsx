import { Head, Html, Main, NextScript } from 'next/document'
import { GOOGLE_VERIFICATION } from '../src/content/club'

/* Runs before the first paint, so the page never flashes before the startup covers it. */
const boot = `location.pathname==='/'&&!location.hash&&document.documentElement.classList.add('boot')`

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <link rel="icon" href="/brand/bigthink-icon-black.svg" type="image/svg+xml" />
        <link rel="icon" href="/brand/favicon-32.png" sizes="32x32" type="image/png" />
        <link rel="apple-touch-icon" href="/brand/favicon-180.png" />
        {GOOGLE_VERIFICATION && (
          <meta name="google-site-verification" content={GOOGLE_VERIFICATION} />
        )}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
