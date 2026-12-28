'use client'

import { useState } from 'react'
import { Plus, NotebookText } from 'lucide-react'
import { useApp } from '@/app/providers'
import { statuses, type Item } from '@/lib/model'
import { ItemRow } from '@/components/item-row'
import { ItemPanel } from '@/components/item-panel'
import { NewItemModal } from '@/components/new-item-modal'

export default function FindingsPage() {
  const { t, locale, db } = useApp()
  const [q, setQ] = useState('')
  const [tag, setTag] = useState('')
  const [parent, setParent] = useState('')
  const [status, setStatus] = useState('')
  const [openItem, setOpenItem] = useState<Item | null>(null)
  const [showNew, setShowNew] = useState(false)

  const { items } = db
  const all = items.filter(x => x.kind === 'Finding')
  const resources = items.filter(x => x.kind === 'Research')
  const tags = Array.from(new Set(
    all.flatMap(x => (x.Tags || '').split(',').map(s => s.trim()).filter(Boolean))
  ))

  const filtered: Item[] = all.filter(x =>
    (!q || Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())) &&
    (!tag || (x.Tags || '').split(',').map(s => s.trim()).includes(tag)) &&
    (!parent || x.parent === parent) &&
    (!status || x.status === status)
  )

  const addLabel = locale === 'zh-TW' ? '新增' + t('Finding') : 'New finding'

  return (
    <>
      <div className="heading">
        <div><h1>{t('Research Findings')}</h1></div>
        <button className="primary" onClick={() => setShowNew(true)}><Plus size={16} />{addLabel}</button>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        {tags.length > 0 && (
          <select value={tag} onChange={e => setTag(e.target.value)}>
            <option value="">{t('All tags')}</option>
            {tags.map(tg => <option key={tg} value={tg}>{tg}</option>)}
          </select>
        )}
        <select value={parent} onChange={e => setParent(e.target.value)}>
          <option value="">{t('All resources')}</option>
          {resources.map(r => <option key={r.id} value={r.id}>{r.id} — {r.name}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('All statuses')}</option>
          {statuses('Finding').map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
      </div>
      {filtered.length ? (
        <section>{filtered.map(x => <ItemRow key={x.id} item={x} t={t} onSelect={setOpenItem} />)}</section>
      ) : (
        <section>
          <div className="empty">
            <div className="orb"><NotebookText /></div>
            <b>{t('No matching records')}</b>
          </div>
        </section>
      )}

      {openItem && <ItemPanel item={openItem} onClose={() => setOpenItem(null)} />}
      {showNew && (
        <NewItemModal
          kind="Finding"
          onClose={() => setShowNew(false)}
          onCreated={item => { setShowNew(false); setOpenItem(item) }}
        />
      )}
    </>
  )
}
