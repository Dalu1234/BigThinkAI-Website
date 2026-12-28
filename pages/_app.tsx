import type { AppProps } from 'next/app'
import Head from 'next/head'
import Stage from '../components/Stage'
import { fontVariables } from '../src/fonts'
import '../src/styles/base.css'
import '../src/styles/home.css'
import '../src/styles/startup.css'
import '../src/styles/catalogue.css'
import '../src/styles/project.css'
import '../src/styles/season.css'
import '../src/styles/workshops.css'

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
      </Head>
      <div className={`${fontVariables} app`}>
        <Component {...pageProps} />
        <Stage />
      </div>
    </>
  )
}
