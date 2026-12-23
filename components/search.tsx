'use client'

import { X, ChevronRight } from 'lucide-react'
import { useApp } from '@/app/providers'
import { initial, type Item } from '@/lib/model'

function matches(item: Item, q: string) {
  return Object.values(item).join(' ').toLowerCase().includes(q.toLowerCase())
}

export function Search() {
  const { search, setSearch, t } = useApp()

  if (search === null) return null

  const results = initial.items.filter(x => matches(x, search))

  return (
    <div className="shade" onClick={() => setSearch(null)}>
      <section onClick={e => e.stopPropagation()}>
        <div className="flex">
          <input
            autoFocus
            placeholder={t('Search workspace')}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button onClick={() => setSearch(null)}><X /></button>
        </div>
        {search && results.map(x => (
          <button key={x.id} className="row" onClick={() => setSearch(null)}>
            <small>{x.id}</small>
            <b>{x.name}</b>
            {x.Depth && <small>{x.Depth}</small>}
            <ChevronRight size={16} />
          </button>
        ))}
        {search && !results.length && <p>{t('No results')}</p>}
      </section>
    </div>
  )
}
