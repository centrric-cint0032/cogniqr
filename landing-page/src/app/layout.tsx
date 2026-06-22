import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CogniQR - Smart Restaurant Booking System',
  description: 'Revolutionary QR-based restaurant booking and ordering system. Streamline your restaurant operations with our intelligent platform.',
  keywords: 'restaurant, QR code, booking, ordering, digital menu, restaurant management',
  authors: [{ name: 'CogniQR Team' }],
  openGraph: {
    title: 'CogniQR - Smart Restaurant Booking System',
    description: 'Revolutionary QR-based restaurant booking and ordering system.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}


