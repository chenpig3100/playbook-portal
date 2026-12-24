'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { initial, type State } from '@/lib/model'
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
  user: User | null
  authLoading: boolean
  signIn: (provider: 'google' | 'github') => Promise<void>
  signOut: () => Promise<void>
  db: State
  dbLoading: boolean
  workspaceId: string | null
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
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [db, setDb] = useState<State>(initial)
  const [dbLoading, setDbLoading] = useState(false)
  const [workspaceId, setWorkspaceId] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const savedLocale = localStorage.getItem('playbook.locale')
    if (savedLocale === 'zh-TW') {
      setLocaleState('zh-TW')
    } else if (!savedLocale) {
      if (/^zh-(TW|Hant|HK|MO)/i.test(navigator.language)) {
        setLocaleState('zh-TW')
      }
    }

    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') setDarkState(true)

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

  // Auth state
  useEffect(() => {
    const supabase = createClient()

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      setAuthLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Load DB when user is available
  useEffect(() => {
    if (!user) return
    loadDb(user.id)
  }, [user])

  async function loadDb(userId: string) {
    setDbLoading(true)
    const supabase = createClient()

    // Check for existing workspace
    const { data: ws, error: wsErr } = await supabase
      .from('workspaces')
      .select('id, project')
      .eq('owner_id', userId)
      .single()

    if (wsErr && wsErr.code !== 'PGRST116') {
      console.error('[loadDb] workspace fetch error:', wsErr)
      setDbLoading(false)
      return
    }

    if (!ws) {
      // First login: create workspace and seed with initial data
      const { data: newWs, error: insertErr } = await supabase
        .from('workspaces')
        .insert({ owner_id: userId, project: initial.project })
        .select('id')
        .single()

      if (insertErr) {
        console.error('[loadDb] workspace insert error:', insertErr)
        setDbLoading(false)
        return
      }

      if (newWs) {
        setWorkspaceId(newWs.id)
        const batch = initial.items.map(item => ({
          id: item.id,
          workspace_id: newWs.id,
          data: item,
        }))
        const { error: itemsErr } = await supabase.from('items').insert(batch)
        if (itemsErr) console.error('[loadDb] items seed error:', itemsErr)
        setDb(initial)
      }
    } else {
      // Existing workspace: load from DB
      setWorkspaceId(ws.id)

      const [{ data: itemRows }, { data: logRows }] = await Promise.all([
        supabase
          .from('items')
          .select('data')
          .eq('workspace_id', ws.id),
        supabase
          .from('logs')
          .select('action, time, before_data, after_data')
          .eq('workspace_id', ws.id)
          .order('time', { ascending: true }),
      ])

      setDb({
        project: ws.project as State['project'],
        items: (itemRows ?? []).map(r => r.data as State['items'][number]),
        logs: (logRows ?? []).map(r => ({
          action: r.action,
          time: r.time,
          before: r.before_data,
          after: r.after_data,
        })),
      })
    }

    setDbLoading(false)
  }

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

  async function signIn(provider: 'google' | 'github') {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: provider === 'google' ? { prompt: 'select_account' } : undefined,
      },
    })
  }

  async function signOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  function t(key: string): string {
    if (locale === 'zh-TW' && Object.hasOwn(zhTW, key)) {
      return zhTW[key as keyof typeof zhTW]
    }
    return key
  }

  return (
    <AppContext.Provider value={{
      locale, setLocale, dark, setDark, small, setSmall,
      search, setSearch, t,
      user, authLoading, signIn, signOut,
      db, dbLoading, workspaceId,
    }}>
      <div className={[dark && 'dark', small && 'small'].filter(Boolean).join(' ')}>
        {mounted ? children : null}
      </div>
    </AppContext.Provider>
  )
}
