'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { initial, statuses, validate, type State, type Item } from '@/lib/model'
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
  createItem: (kind: string, fields: Partial<Item>) => Promise<Item | null>
  updateItem: (id: string, fields: Partial<Item>) => Promise<void>
  deleteItem: (id: string) => Promise<void>
  addLog: (action: string, before: Item, after: Item) => Promise<void>
  updateProject: (fields: Partial<Item>) => Promise<void>
  restoreDb: (state: State) => Promise<string | null>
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
      setWorkspaceId(ws.id)
      const [{ data: itemRows }, { data: logRows }] = await Promise.all([
        supabase.from('items').select('data').eq('workspace_id', ws.id),
        supabase.from('logs').select('action, time, before_data, after_data')
          .eq('workspace_id', ws.id).order('time', { ascending: true }),
      ])
      setDb({
        project: ws.project as State['project'],
        items: (itemRows ?? []).map(r => r.data as Item),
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

  // ── CRUD ────────────────────────────────────────────────────────

  function generateId(kind: string, currentItems: Item[]): string {
    const prefix: Record<string, string> = {
      Task: 'TK-', Finding: 'FN-', Decision: 'DC-', Handoff: 'HO-',
    }
    const p = prefix[kind] ?? kind.slice(0, 2).toUpperCase() + '-'
    const nums = currentItems
      .filter(x => x.id.startsWith(p))
      .map(x => parseInt(x.id.slice(p.length)))
      .filter(n => !isNaN(n))
    const max = nums.length ? Math.max(...nums) : 0
    return p + String(max + 1).padStart(2, '0')
  }

  async function createItem(kind: string, fields: Partial<Item>): Promise<Item | null> {
    if (!workspaceId) return null
    const supabase = createClient()
    let newItem: Item | null = null

    setDb(prev => {
      const id = generateId(kind, prev.items)
      newItem = {
        id,
        kind,
        status: statuses(kind)[0],
        name: '',
        ...fields,
      }
      return { ...prev, items: [...prev.items, newItem!] }
    })

    if (!newItem) return null

    const { error } = await supabase.from('items').insert({
      id: newItem.id,
      workspace_id: workspaceId,
      data: newItem,
    })
    if (error) {
      console.error('[createItem]', error)
      setDb(prev => ({ ...prev, items: prev.items.filter(x => x.id !== newItem!.id) }))
      return null
    }
    return newItem
  }

  async function updateItem(id: string, fields: Partial<Item>): Promise<void> {
    if (!workspaceId) return
    const supabase = createClient()
    let updated: Item | undefined

    setDb(prev => {
      const existing = prev.items.find(x => x.id === id)
      if (!existing) return prev
      updated = { ...existing, ...fields }
      return { ...prev, items: prev.items.map(x => x.id === id ? updated! : x) }
    })

    if (!updated) return
    const { error } = await supabase.from('items')
      .update({ data: updated, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('workspace_id', workspaceId)
    if (error) console.error('[updateItem]', error)
  }

  async function deleteItem(id: string): Promise<void> {
    if (!workspaceId) return
    const supabase = createClient()
    setDb(prev => ({ ...prev, items: prev.items.filter(x => x.id !== id) }))
    const { error } = await supabase.from('items')
      .delete()
      .eq('id', id)
      .eq('workspace_id', workspaceId)
    if (error) console.error('[deleteItem]', error)
  }

  async function addLog(action: string, before: Item, after: Item): Promise<void> {
    if (!workspaceId) return
    const supabase = createClient()
    const time = new Date().toISOString()
    setDb(prev => ({ ...prev, logs: [...prev.logs, { action, time, before, after }] }))
    const { error } = await supabase.from('logs').insert({
      workspace_id: workspaceId,
      action,
      time,
      before_data: before,
      after_data: after,
    })
    if (error) console.error('[addLog]', error)
  }

  async function restoreDb(state: State): Promise<string | null> {
    if (!workspaceId) return 'Not connected'
    try { validate(state) } catch (e) { return (e as Error).message }
    const supabase = createClient()
    const wsId = workspaceId

    const { error: projErr } = await supabase.from('workspaces')
      .update({ project: state.project, updated_at: new Date().toISOString() })
      .eq('id', wsId)
    if (projErr) return projErr.message

    const { error: delItemsErr } = await supabase.from('items').delete().eq('workspace_id', wsId)
    if (delItemsErr) return delItemsErr.message

    const { error: delLogsErr } = await supabase.from('logs').delete().eq('workspace_id', wsId)
    if (delLogsErr) return delLogsErr.message

    if (state.items.length) {
      const { error: itemsErr } = await supabase.from('items').insert(
        state.items.map(item => ({ id: item.id, workspace_id: wsId, data: item }))
      )
      if (itemsErr) return itemsErr.message
    }

    if (state.logs.length) {
      const { error: logsErr } = await supabase.from('logs').insert(
        state.logs.map(l => ({
          workspace_id: wsId,
          action: l.action,
          time: l.time,
          before_data: l.before,
          after_data: l.after,
        }))
      )
      if (logsErr) return logsErr.message
    }

    setDb(state)
    return null
  }

  async function updateProject(fields: Partial<Item>): Promise<void> {
    if (!workspaceId) return
    const supabase = createClient()
    let updated: Item | undefined
    setDb(prev => {
      updated = { ...prev.project, ...fields }
      return { ...prev, project: updated! }
    })
    if (!updated) return
    const { error } = await supabase.from('workspaces')
      .update({ project: updated, updated_at: new Date().toISOString() })
      .eq('id', workspaceId)
    if (error) console.error('[updateProject]', error)
  }

  // ── Theme / locale ───────────────────────────────────────────────

  useEffect(() => {
    if (!mounted) return
    document.documentElement.classList.toggle('dark', dark)
  }, [dark, mounted])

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
      createItem, updateItem, deleteItem, addLog, updateProject, restoreDb,
    }}>
      <div className={[dark && 'dark', small && 'small'].filter(Boolean).join(' ')}>
        {mounted ? children : null}
      </div>
    </AppContext.Provider>
  )
}
