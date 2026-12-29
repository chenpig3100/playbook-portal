'use client'

import { useState } from 'react'
import { useApp } from '@/app/providers'
import { phases, goals, standard, done, type Item } from '@/lib/model'
import { ItemRow } from '@/components/item-row'
import { ItemPanel } from '@/components/item-panel'

function percent(items: Item[]) {
  return Math.round(100 * items.filter(done).length / (items.length || 1))
}

export default function LearningPage() {
  const { t, db } = useApp()
  const [q, setQ] = useState('')
  const [phaseFilter, setPhaseFilter] = useState('')
  const [status, setStatus] = useState('')
  const [openItem, setOpenItem] = useState<Item | null>(null)

  const all = db.items.filter(x => x.kind === 'Learning')

  const filtered = all.filter(x =>
    (!q || Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())) &&
    (!phaseFilter || x.phase === phaseFilter) &&
    (!status || x.status === status)
  )

  return (
    <>
      <div className="heading">
        <div><h1>{t('Learning')}</h1></div>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select value={phaseFilter} onChange={e => setPhaseFilter(e.target.value)}>
          <option value="">{t('All phases')}</option>
          {['3', '4', '5'].map(p => (
            <option key={p} value={p}>
              {t('Learning')} {+p - 2} · {t(phases[+p])}
            </option>
          ))}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('All statuses')}</option>
          {standard.map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
      </div>
      {[3, 4, 5].map(i => {
        const group = filtered.filter(x => +x.phase === i)
        if (!group.length) return null
        return (
          <section key={i}>
            <details open>
              <summary>
                {t('Learning')} · Phase {i - 2} — {t(phases[i])}
                <small>{percent(all.filter(x => +x.phase === i))}%</small>
              </summary>
              <p>{t(goals[i])}</p>
              {group.map(x => <ItemRow key={x.id} item={x} t={t} onSelect={setOpenItem} />)}
            </details>
          </section>
        )
      })}

      {openItem && <ItemPanel item={openItem} onClose={() => setOpenItem(null)} />}
    </>
  )
}

