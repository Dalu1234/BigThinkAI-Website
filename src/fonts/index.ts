/* Outfit, bundled in the repo so a build never depends on Google Fonts.
   Its round, even shapes sit closest to the BigThink AI lettering. */
import localFont from 'next/font/local'

export const outfit = localFont({
  src: './Outfit.woff2',
  weight: '100 900',
  variable: '--font-sans',
  display: 'swap',
})
