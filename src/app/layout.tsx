import type { Metadata } from 'next'
import { Cinzel, Lora } from 'next/font/google'
import './globals.css'
import SupabaseProvider from '@/components/SupabaseProvider'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
})

const lora = Lora({
  subsets: ['latin'],
  variable: '--font-lora',
})

export const metadata: Metadata = {
  title: 'Antique Beats | Vintage Virtual Drum Kit',
  description:
    'Experience rhythm through time with Antique Beats. Play premium, high-quality, synthesized historical percussion instruments directly from your keyboard.',
  keywords: [
    'drum kit',
    'virtual drums',
    'antique beats',
    'vintage drum machine',
    'web audio drums',
    'synthesized percussion',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${cinzel.variable} ${lora.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-antique-black text-ivory selection:bg-antique-gold selection:text-antique-black">
        <SupabaseProvider>
          <Navbar />
          <main className="flex-grow flex flex-col">{children}</main>
          <Footer />
        </SupabaseProvider>
      </body>
    </html>
  )
}
