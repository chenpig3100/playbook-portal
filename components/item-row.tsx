'use client'

import { ChevronRight } from 'lucide-react'
import { done, approved, type Item } from '@/lib/model'

function badgeColor(item: Item): string {
  if (done(item) || approved(item)) return '#09986e'
  if (item.status === 'Blocked') return '#d75045'
  if (item.status === 'Not Started') return 'var(--muted)'
  return 'var(--blue)'
}

export function Badge({ item, t }: { item: Item; t: (k: string) => string }) {
  return (
    <span className="badge" style={{ color: badgeColor(item) }}>
      {t(item.status)}
    </span>
  )
}

export function ItemRow({
  item, t, onSelect,
}: {
  item: Item
  t: (k: string) => string
  onSelect?: (item: Item) => void
}) {
  return (
    <button className="row" onClick={() => onSelect?.(item)}>
      <small>{item.id}</small>
      <b>{item.name}</b>
      {item.Depth && <small>{item.Depth}</small>}
      {item.Priority && (
        <small>{t(item.Priority)}{item.Due ? ` · ${item.Due}` : ''}</small>
      )}
      <Badge item={item} t={t} />
      <ChevronRight size={16} />
    </button>
  )
}
