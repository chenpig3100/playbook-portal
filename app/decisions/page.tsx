'use client'

import { useState } from 'react'
import { Plus, GitBranch } from 'lucide-react'
import { useApp } from '@/app/providers'
import { initial, statuses, type Item } from '@/lib/model'
import { ItemRow } from '@/components/item-row'

export default function DecisionsPage() {
  const { t, locale } = useApp()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')

  const all = initial.items.filter(x => x.kind === 'Decision')

  const filtered: Item[] = all.filter(x =>
    (!q || Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())) &&
    (!status || x.status === status)
  )

  const addLabel = locale === 'zh-TW' ? '新增' + t('Decision') : 'New decision'

  return (
    <>
      <div className="heading">
        <div><h1>{t('Decision Records')}</h1></div>
        <button className="primary" disabled><Plus size={16} />{addLabel}</button>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('All statuses')}</option>
          {statuses('Decision').map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
      </div>
      {filtered.length ? (
        <section>{filtered.map(x => <ItemRow key={x.id} item={x} t={t} />)}</section>
      ) : (
        <section>
          <div className="empty">
            <div className="orb"><GitBranch /></div>
            <b>{t('No matching records')}</b>
          </div>
        </section>
      )}
    </>
  )
}
