'use client'

import { standard, type Item } from '@/lib/model'
import { ItemRow } from './item-row'

export function Kanban({ items, t }: { items: Item[]; t: (k: string) => string }) {
  return (
    <div className="board">
      {standard.map(status => {
        const col = items.filter(x => x.status === status)
        return (
          <div key={status}>
            <b>{t(status)} <small>{col.length}</small></b>
            {col.map(x => <ItemRow key={x.id} item={x} t={t} />)}
          </div>
        )
      })}
    </div>
  )
}
