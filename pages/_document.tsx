import { Head, Html, Main, NextScript } from 'next/document'

/* Link previews need a full address for the image. Vercel provides the domain by itself;
   on any other host set SITE_URL. */
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null)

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
        <meta property="og:site_name" content="BigThink AI" />
        <meta property="og:type" content="website" />
        {site && <meta property="og:image" content={`${site}/brand/share.png`} />}
        {site && <meta name="twitter:card" content="summary_large_image" />}
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
