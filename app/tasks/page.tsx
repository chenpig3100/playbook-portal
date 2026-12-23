'use client'

import { useState } from 'react'
import { useApp } from '@/app/providers'
import { initial, standard, type Item } from '@/lib/model'
import { ItemRow } from '@/components/item-row'
import { Kanban } from '@/components/kanban'
import { Plus, List, LayoutGrid } from 'lucide-react'

export default function TasksPage() {
  const { t } = useApp()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useState<'table' | 'kanban'>('table')

  const all = initial.items.filter(x => x.kind === 'Task')
  const items: Item[] = all.filter(x =>
    (!q || Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())) &&
    (!status || x.status === status)
  )

  return (
    <>
      <div className="heading">
        <div>
          <h1>{t('Tasks')}</h1>
          <p>{all.length} {all.length === 1 ? 'task' : 'tasks'}</p>
        </div>
        <button className="primary" disabled><Plus size={16} />{t('Add task')}</button>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('All statuses')}</option>
          {standard.map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button
            onClick={() => setView('table')}
            className={view === 'table' ? 'active' : ''}
            title={t('Table')}
          ><List size={16} /></button>
          <button
            onClick={() => setView('kanban')}
            className={view === 'kanban' ? 'active' : ''}
            title={t('Kanban')}
          ><LayoutGrid size={16} /></button>
        </div>
      </div>
      {all.length === 0 ? (
        <section>
          <div className="empty">
            <b>{t('No matching records')}</b>
          </div>
        </section>
      ) : view === 'table' ? (
        <section>
          {items.length
            ? items.map(x => <ItemRow key={x.id} item={x} t={t} />)
            : <p>{t('No results')}</p>}
        </section>
      ) : (
        <Kanban items={items} t={t} />
      )}
    </>
  )
}
