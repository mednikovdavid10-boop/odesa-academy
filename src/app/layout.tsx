import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import NextTopLoader from 'nextjs-toploader'
import { AppShell } from '@/components/layout/app-shell'
import './globals.css'

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin', 'cyrillic'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
})

const manrope = Manrope({
  variable: '--font-manrope',
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'ODESA — Академия одесского русского языка',
    template: '%s · ODESA',
  },
  description:
    'Интерактивная академия исторического одесского русского: грамматика, синтаксические кальки, идишизмы, словарь, тренажёр и разбор языка Бабеля.',
  applicationName: 'ODESA',
}

export const viewport: Viewport = {
  themeColor: '#F5F1E8',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="antialiased">
        <NextTopLoader showSpinner={false} height={2} color="#A54B3D" />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
