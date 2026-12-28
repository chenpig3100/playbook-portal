'use client'

import { useState } from 'react'
import { List, LayoutGrid } from 'lucide-react'
import { useApp } from '@/app/providers'
import { phases, goals, standard, done, type Item } from '@/lib/model'
import { ItemRow } from '@/components/item-row'
import { Kanban } from '@/components/kanban'
import { ItemPanel } from '@/components/item-panel'

function percent(items: Item[]) {
  return Math.round(100 * items.filter(done).length / (items.length || 1))
}

export default function ResearchPage() {
  const { t, db } = useApp()
  const [q, setQ] = useState('')
  const [phaseFilter, setPhaseFilter] = useState('')
  const [depth, setDepth] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useState<'table' | 'kanban'>('table')
  const [openItem, setOpenItem] = useState<Item | null>(null)

  const { items } = db
  const all = items.filter(x => x.kind === 'Research')

  const filtered = all.filter(x =>
    (!q || Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())) &&
    (!phaseFilter || x.phase === phaseFilter) &&
    (!depth || x.Depth === depth) &&
    (!status || x.status === status)
  )

  return (
    <>
      <div className="heading">
        <div><h1>{t('Research')}</h1></div>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select value={phaseFilter} onChange={e => setPhaseFilter(e.target.value)}>
          <option value="">{t('All phases')}</option>
          {['0', '1', '2'].map(p => (
            <option key={p} value={p}>
              {t('Research')} {+p + 1} · {t(phases[+p])}
            </option>
          ))}
        </select>
        <select value={depth} onChange={e => setDepth(e.target.value)}>
          <option value="">{t('All depths')}</option>
          {['L1', 'L2', 'L3'].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('All statuses')}</option>
          {standard.map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button onClick={() => setView('table')} className={view === 'table' ? 'active' : ''} title={t('Table')}>
            <List size={16} />
          </button>
          <button onClick={() => setView('kanban')} className={view === 'kanban' ? 'active' : ''} title={t('Kanban')}>
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>
      {view === 'kanban' ? (
        filtered.length
          ? <Kanban items={filtered} t={t} onSelect={setOpenItem} />
          : <section><p>{t('No results')}</p></section>
      ) : (
        [0, 1, 2].map(i => {
          const group = filtered.filter(x => +x.phase === i)
          if (!group.length) return null
          return (
            <section key={i}>
              <details open>
                <summary>
                  {t('Research')} · Phase {i + 1} — {t(phases[i])}
                  <small>{percent(all.filter(x => +x.phase === i))}%</small>
                </summary>
                <p>{t(goals[i])}</p>
                {group.map(x => <ItemRow key={x.id} item={x} t={t} onSelect={setOpenItem} />)}
                <h3>{t('Phase deliverables')}</h3>
                {items
                  .filter(x => x.parent === 'Phase ' + (i + 1))
                  .map(x => <ItemRow key={x.id} item={x} t={t} onSelect={setOpenItem} />)}
              </details>
            </section>
          )
        })
      )}

      {openItem && <ItemPanel item={openItem} onClose={() => setOpenItem(null)} />}
    </>
  )
}
