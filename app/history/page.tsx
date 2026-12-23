'use client'

import { useState } from 'react'
import { Activity } from 'lucide-react'
import { useApp } from '@/app/providers'
import { initial } from '@/lib/model'

export default function HistoryPage() {
  const { t, locale } = useApp()
  const [q, setQ] = useState('')
  const [date, setDate] = useState('')
  const [action, setAction] = useState('')

  const { logs } = initial
  const actions = Array.from(new Set(logs.map(l => l.action)))

  const filtered = logs.filter(l =>
    (!date || l.time.slice(0, 10) === date) &&
    (!action || l.action === action) &&
    (!q || JSON.stringify([l, t(l.action)]).toLowerCase().includes(q.toLowerCase()))
  )

  const isEmpty = filtered.length === 0

  return (
    <>
      <div className="heading">
        <div><h1>{t('Activity History')}</h1></div>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          style={{ flex: 'none' }}
        />
        <select value={action} onChange={e => setAction(e.target.value)}>
          <option value="">{t('All actions')}</option>
          {actions.map(a => <option key={a} value={a}>{t(a)}</option>)}
        </select>
      </div>
      <section>
        {isEmpty ? (
          <div className="empty">
            <div className="orb"><Activity /></div>
            <b>{logs.length ? t('No matching activity') : t('No activity yet')}</b>
            <span>{logs.length ? t('Try another filter.') : t('Project updates will appear here.')}</span>
          </div>
        ) : (
          filtered.map((l, i) => (
            <details key={i}>
              <summary>
                {t(l.action)} · {l.after.name}
                <small>{new Date(l.time).toLocaleString(locale)}</small>
              </summary>
              <pre>{JSON.stringify({ previous: l.before, updated: l.after }, null, 2)}</pre>
            </details>
          ))
        )}
      </section>
    </>
  )
}
