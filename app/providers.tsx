'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import zhTW from './zh-TW.json'

type Locale = 'en' | 'zh-TW'

interface AppContextValue {
  locale: Locale
  setLocale: (l: Locale) => void
  dark: boolean
  setDark: (d: boolean) => void
  small: boolean
  setSmall: (s: boolean) => void
  search: string | null
  setSearch: (s: string | null) => void
  t: (key: string) => string
}

const AppContext = createContext<AppContextValue | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [dark, setDarkState] = useState(false)
  const [small, setSmall] = useState(false)
  const [search, setSearch] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Read persisted preferences
    const savedLocale = localStorage.getItem('playbook.locale')
    if (savedLocale === 'zh-TW') {
      setLocaleState('zh-TW')
    } else if (!savedLocale) {
      // Auto-detect from browser
      if (/^zh-(TW|Hant|HK|MO)/i.test(navigator.language)) {
        setLocaleState('zh-TW')
      }
    }

    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') setDarkState(true)

    // Collapse sidebar on narrow screens
    if (window.innerWidth < 850) setSmall(true)

    setMounted(true)

    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setSearch('')
      }
      if (e.key === 'Escape') setSearch(null)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Apply dark class to <html>
  useEffect(() => {
    if (!mounted) return
    document.documentElement.classList.toggle('dark', dark)
  }, [dark, mounted])

  // Sync locale to <html lang>
  useEffect(() => {
    if (!mounted) return
    document.documentElement.lang = locale
  }, [locale, mounted])

  function setLocale(l: Locale) {
    setLocaleState(l)
    localStorage.setItem('playbook.locale', l)
  }

  function setDark(d: boolean) {
    setDarkState(d)
    localStorage.setItem('theme', d ? 'dark' : 'light')
  }

  function t(key: string): string {
    if (locale === 'zh-TW' && Object.hasOwn(zhTW, key)) {
      return zhTW[key as keyof typeof zhTW]
    }
    return key
  }

  // Suppress flash: render children only after mount (preferences resolved)
  return (
    <AppContext.Provider value={{ locale, setLocale, dark, setDark, small, setSmall, search, setSearch, t }}>
      <div className={[dark && 'dark', small && 'small'].filter(Boolean).join(' ')}>
        {mounted ? children : null}
      </div>
    </AppContext.Provider>
  )
}
