import type { Metadata } from 'next'
import { Inter, Fredoka, Cormorant_Garamond } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })
const fredoka = Fredoka({ 
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-fredoka'
})
const cormorantGaramond = Cormorant_Garamond({
  weight: ['300', '400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-cormorant'
})

export const metadata: Metadata = {
  title: 'REVILA - Transformez vos photos en œuvres d\'art magiques',
  description: 'Donnez vie à vos photos avec la technologie NFC. Posez votre téléphone sur une photo et découvrez la vidéo associée.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.className} ${fredoka.variable} ${cormorantGaramond.variable}`}>
        {children}
        <Toaster />
      </body>
    </html>
  )
}