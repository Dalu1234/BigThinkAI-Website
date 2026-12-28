/* Every typeface is bundled in the repo, so a build never depends on Google Fonts.
   Outfit is BigThink's own. The other five each belong to one project. */
import localFont from 'next/font/local'

const outfit = localFont({
  src: './Outfit.woff2',
  weight: '100 900',
  variable: '--font-bt',
  display: 'swap',
})
const syne = localFont({
  src: './Syne.woff2',
  weight: '800',
  variable: '--font-lantern',
  display: 'swap',
})
const cormorant = localFont({
  src: './Cormorant.woff2',
  weight: '500',
  style: 'italic',
  variable: '--font-worldmodel',
  display: 'swap',
})
const anton = localFont({
  src: './Anton.woff2',
  weight: '400',
  variable: '--font-heartbeat',
  display: 'swap',
})
const chakra = localFont({
  src: './ChakraPetch.woff2',
  weight: '600',
  variable: '--font-jarvis',
  display: 'swap',
})
const alfa = localFont({
  src: './AlfaSlab.woff2',
  weight: '400',
  variable: '--font-advisor',
  display: 'swap',
})

export const fontVariables = [outfit, syne, cormorant, anton, chakra, alfa]
  .map((f) => f.variable)
  .join(' ')
