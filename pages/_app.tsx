import type { AppProps } from 'next/app'
import Head from 'next/head'
import '../src/styles/globals.css'
import '../src/styles/motifs.css'
import { outfit } from '../src/fonts'

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
      </Head>
      <div className={`${outfit.variable} app`}>
        <Component {...pageProps} />
      </div>
    </>
  )
}
