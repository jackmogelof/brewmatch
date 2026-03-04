import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import { SessionProvider } from './providers'

export const metadata: Metadata = {
  title: 'BrewMatch — Finance & Consulting Coffee Chat Network',
  description: 'Connect with investment banking and consulting professionals for career-defining coffee chats.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-cream text-navy min-h-screen">
        <SessionProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0A0F1E',
                color: '#F5F0E8',
                borderRadius: '10px',
                padding: '12px 16px',
                fontSize: '14px',
                fontFamily: 'DM Sans, sans-serif',
              },
              success: {
                iconTheme: {
                  primary: '#C9A84C',
                  secondary: '#0A0F1E',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </SessionProvider>
      </body>
    </html>
  )
}
