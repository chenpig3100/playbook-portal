'use client'

import { standard, type Item } from '@/lib/model'
import { ItemRow } from './item-row'

export function Kanban({
  items, t, onSelect,
}: {
  items: Item[]
  t: (k: string) => string
  onSelect?: (item: Item) => void
}) {
  return (
    <div className="board">
      {standard.map(status => {
        const col = items.filter(x => x.status === status)
        return (
          <div key={status}>
            <b>{t(status)} <small>{col.length}</small></b>
            {col.map(x => <ItemRow key={x.id} item={x} t={t} onSelect={onSelect} />)}
          </div>
        )
      })}
    </div>
  )
}
