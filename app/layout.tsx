import type { Metadata } from 'next'
import './globals.css'
import { AppProvider } from './providers'
import { Sidebar } from '@/components/sidebar'
import { Header } from '@/components/header'
import { Search } from '@/components/search'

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
          <Sidebar />
          <main>
            <Header />
            <div className="content">{children}</div>
          </main>
          <Search />
        </AppProvider>
      </body>
    </html>
  )
}
