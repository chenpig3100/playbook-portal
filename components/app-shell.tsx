'use client'

import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Header } from '@/components/header'
import { Search } from '@/components/search'
import { useApp } from '@/app/providers'

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { small, setSmall } = useApp()

  if (pathname === '/login') {
    return <>{children}</>
  }

  return (
    <>
      <div className="sidebar-overlay" onClick={() => setSmall(true)} />
      <Sidebar />
      <main>
        <Header />
        <div className="content">{children}</div>
      </main>
      <Search />
    </>
  )
}
