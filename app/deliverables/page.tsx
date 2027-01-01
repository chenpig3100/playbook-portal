'use client'

import { useState } from 'react'
import { Package } from 'lucide-react'
import { useApp } from '@/app/providers'
import { statuses, type Item } from '@/lib/model'
import { ItemRow } from '@/components/item-row'
import { ItemPanel } from '@/components/item-panel'

export default function DeliverablesPage() {
  const { t, db } = useApp()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [openItem, setOpenItem] = useState<Item | null>(null)

  const all = db.items.filter(x => x.kind === 'Deliverable')

  const filtered: Item[] = all.filter(x =>
    (!q || Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())) &&
    (!status || x.status === status)
  )

  return (
    <>
      <div className="heading">
        <div>
          <h1>{t('Deliverables')}</h1>
          <p>{all.length} items</p>
        </div>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('All statuses')}</option>
          {statuses('Deliverable').map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
      </div>
      {filtered.length ? (
        <section>{filtered.map(x => <ItemRow key={x.id} item={x} t={t} onSelect={setOpenItem} />)}</section>
      ) : (
        <section>
          <div className="empty">
            <div className="orb"><Package /></div>
            <b>{t('No matching records')}</b>
          </div>
        </section>
      )}

      {openItem && <ItemPanel item={openItem} onClose={() => setOpenItem(null)} />}
    </>
  )
}
