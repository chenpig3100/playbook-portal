'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { useApp } from '@/app/providers'
import { statuses, type Item } from '@/lib/model'

const newFields: Record<string, string[]> = {
  Task:        ['name', 'parent', 'Priority'],
  Finding:     ['name', 'parent', 'Tags'],
  Decision:    ['name'],
  Deliverable: ['name', 'parent'],
  Handoff:     ['name', 'parent'],
}

const priorities = ['Low', 'Medium', 'High']

export function NewItemModal({
  kind,
  defaultParent = '',
  onClose,
  onCreated,
}: {
  kind: string
  defaultParent?: string
  onClose: () => void
  onCreated?: (item: Item) => void
}) {
  const { t, db, createItem } = useApp()
  const [form, setForm] = useState<Record<string, string>>({ parent: defaultParent })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fields = newFields[kind] ?? ['name']

  const parentOptions =
    kind === 'Finding'
      ? db.items.filter(x => x.kind === 'Research')
      : db.items.filter(x => x.kind === 'Research' || x.kind === 'Learning')

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }))
    setError('')
  }

  async function create() {
    if (!form.name?.trim()) { setError('Name is required'); return }
    if (kind === 'Task' && !form.parent?.trim()) { setError('Assignment is required'); return }
    setSaving(true)
    const item = await createItem(kind, { ...form, status: statuses(kind)[0] })
    setSaving(false)
    if (item) {
      onCreated?.(item)
      onClose()
    }
  }

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal">
        <div className="modal-header">
          <b>New {t(kind)}</b>
          <button className="panel-close" onClick={onClose} title="Close"><X size={18} /></button>
        </div>

        <div className="modal-body">
          <div className="panel-section">
            <label>Name</label>
            <input
              autoFocus
              value={form.name ?? ''}
              onChange={e => set('name', e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') create() }}
            />
            {error && <p style={{ color: '#d75045', margin: '4px 0 0', fontSize: 13 }}>{error}</p>}
          </div>

          {fields.includes('parent') && parentOptions.length > 0 && (
            <div className="panel-section">
              <label>
                {kind === 'Task' ? 'Assignment' : 'Parent'}
                {kind !== 'Task' && <small style={{ textTransform: 'none', letterSpacing: 0 }}> (optional)</small>}
              </label>
              <select value={form.parent ?? ''} onChange={e => { set('parent', e.target.value); setError('') }}>
                <option value="">— none —</option>
                {parentOptions.map(x => (
                  <option key={x.id} value={x.id}>{x.id} — {x.name}</option>
                ))}
              </select>
              {error === 'Assignment is required' && (
                <p style={{ color: '#d75045', margin: '4px 0 0', fontSize: 13 }}>{error}</p>
              )}
            </div>
          )}

          {fields.includes('Priority') && (
            <div className="panel-section">
              <label>Priority <small style={{ textTransform: 'none', letterSpacing: 0 }}>(optional)</small></label>
              <select value={form.Priority ?? ''} onChange={e => set('Priority', e.target.value)}>
                <option value="">— none —</option>
                {priorities.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          )}

          {fields.includes('Tags') && (
            <div className="panel-section">
              <label>Tags <small style={{ textTransform: 'none', letterSpacing: 0 }}>(comma-separated, optional)</small></label>
              <input value={form.Tags ?? ''} onChange={e => set('Tags', e.target.value)} />
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button onClick={onClose}>Cancel</button>
          <button className="primary" onClick={create} disabled={saving}>
            {saving ? 'Creating…' : 'Create'}
          </button>
        </div>
      </div>
    </>
  )
}
