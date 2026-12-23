import type { Metadata } from 'next'
import './globals.css'
import { AppProvider } from './providers'
import { AppShell } from '@/components/app-shell'

export const metadata: Metadata = {
  title: 'Playbook Management Portal',
  description: 'Engineering Playbook project management workspace',
  icons: { icon: '/icon.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  )
}
