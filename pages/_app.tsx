'use client'

import { Inter, Space_Grotesk } from 'next/font/google'
import '../styles/globals.css'
import type { AppProps } from 'next/app'
import { SnowfallProvider } from '@/components/SnowfallProvider'
import { Snowfall } from '@/components/Snowfall'

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-display',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
})

export default function App({ Component, pageProps }: AppProps) {
  return (
    <SnowfallProvider>
      <Snowfall />
      <main className={`${inter.variable} ${spaceGrotesk.variable} font-sans`}>
        <Component {...pageProps} />
      </main>
    </SnowfallProvider>
  )
}