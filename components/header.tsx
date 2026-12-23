'use client'

import { usePathname } from 'next/navigation'
import { PanelLeft, ChevronRight, Search, Moon, Sun } from 'lucide-react'
import { useApp } from '@/app/providers'

const pageLabels: Record<string, string> = {
  '/':            'Overview',
  '/roadmap':     'Roadmap',
  '/research':    'Research',
  '/learning':    'Learning',
  '/tasks':       'Tasks',
  '/findings':    'Research Findings',
  '/deliverables':'Deliverables',
  '/decisions':   'Decision Records',
  '/context':     'Context Generator',
  '/history':     'Activity History',
  '/settings':    'Settings',
}

export function Header() {
  const { t, dark, setDark, locale, setLocale, small, setSmall, setSearch } = useApp()
  const pathname = usePathname()
  const pageLabel = pageLabels[pathname] ?? ''

  return (
    <header>
      <button aria-label={t('Toggle sidebar')} onClick={() => setSmall(!small)}>
        <PanelLeft />
      </button>

      <span>Engineering Playbook</span>
      <ChevronRight size={15} />
      <b>{t(pageLabel)}</b>

      <button className="search" onClick={() => setSearch('')}>
        <Search />
        {t('Search\u2026')}
        <kbd>⌘ K</kbd>
      </button>

      <select
        className="locale"
        aria-label="Language / 語言"
        value={locale}
        onChange={e => setLocale(e.target.value as 'en' | 'zh-TW')}
      >
        <option value="en">English</option>
        <option value="zh-TW">繁體中文</option>
      </select>

      <button aria-label={t('Toggle theme')} onClick={() => setDark(!dark)}>
        {dark ? <Sun /> : <Moon />}
      </button>
    </header>
  )
}
