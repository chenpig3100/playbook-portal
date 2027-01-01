'use client'

import { useState, useEffect } from 'react'
import { X, Trash2 } from 'lucide-react'
import { useApp } from '@/app/providers'
import { statuses, lines, type Item } from '@/lib/model'

const editableFields: Record<string, string[]> = {
  Research:    ['Notes', 'Review', 'Blockers'],
  Learning:    ['Notes', 'Review', 'Blockers'],
  Task:        ['name', 'Objectives', 'Notes', 'Blockers', 'Questions', 'Criteria'],
  Finding:     ['name', 'Tags', 'Source', 'Notes'],
  Decision:    ['name', 'Notes', 'Source'],
  Deliverable: ['name', 'Notes', 'Evidence'],
  Handoff:     ['name', 'Completed', 'Findings', 'Decisions', 'Deliverables', 'Evidence', 'Remaining', 'Blockers', 'Next'],
}

const urlFields = new Set(['Source', 'Chatroom'])

export function ItemPanel({ item, onClose }: { item: Item; onClose: () => void }) {
  const { t, updateItem, deleteItem, addLog } = useApp()
  const [form, setForm] = useState<Item>(item)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    setForm(item)
    setConfirmDelete(false)
  }, [item.id])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const fields = editableFields[item.kind] ?? ['name', 'Notes']

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }))
  }

  async function save() {
    setSaving(true)
    await updateItem(form.id, form)
    await addLog('Updated', item, { ...item, ...form })
    setSaving(false)
    onClose()
  }

  async function advance(newStatus: string) {
    await updateItem(item.id, { status: newStatus })
    await addLog('Status changed', item, { ...item, status: newStatus })
    onClose()
  }

  async function remove() {
    await deleteItem(item.id)
    await addLog('Deleted', item, item)
    onClose()
  }

  const availableStatuses = statuses(item.kind).filter(s => s !== form.status)

  return (
    <>
      <div className="panel-overlay" onClick={onClose} />
      <div className="panel">
        {/* Header */}
        <div className="panel-header">
          <code className="panel-id">{item.id}</code>
          <span className="version">{t(item.kind)}</span>
          <button className="panel-close" onClick={onClose} title="Close"><X size={18} /></button>
        </div>

        {/* Body */}
        <div className="panel-body">

          {/* Status */}
          <div className="panel-section">
            <label>Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)}>
              <option value={form.status}>{t(form.status)} (current)</option>
              {availableStatuses.map(s => (
                <option key={s} value={s}>{t(s)}</option>
              ))}
            </select>
          </div>

          {/* Research: read-only Type + Source */}
          {item.kind === 'Research' && (
            <>
              {item.Type && (
                <div className="panel-section">
                  <label>Type</label>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{item.Type}</p>
                </div>
              )}
              {item.phase !== undefined && (
                <div className="panel-section">
                  <label>Phase</label>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{+item.phase % 3 + 1}</p>
                </div>
              )}
              {item.Source && (
                <div className="panel-section">
                  <label>Source</label>
                  <a href={item.Source} target="_blank" rel="noopener noreferrer"
                     style={{ fontSize: 14, wordBreak: 'break-all', color: 'var(--blue)' }}>
                    {item.Source}
                  </a>
                </div>
              )}
            </>
          )}

          {/* Learning: Topics checkbox list + read-only Objectives */}
          {item.kind === 'Learning' && (
            <>
              {item.Topics && (
                <div className="panel-section">
                  <label>Topics</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 2 }}>
                    {lines(item.Topics).map(topic => {
                      const checked = lines(form.checked ?? '').includes(topic)
                      return (
                        <div key={topic} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, cursor: 'pointer' }}
                          onClick={() => {
                            const current = lines(form.checked ?? '')
                            const next = checked
                              ? current.filter(t => t !== topic)
                              : [...current, topic]
                            set('checked', next.join('\n'))
                          }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            readOnly
                            style={{ marginTop: 3, flexShrink: 0, cursor: 'pointer' }}
                          />
                          <span style={{ fontSize: 14, fontWeight: 400, lineHeight: '20px', color: 'var(--text)' }}>{topic}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
              {item.Objectives && (
                <div className="panel-section">
                  <label>Objectives</label>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)', lineHeight: 1.5 }}>{item.Objectives}</p>
                </div>
              )}
            </>
          )}

          {/* Quick transition buttons for Tasks */}
          {item.kind === 'Task' && availableStatuses.length > 0 && (
            <div className="panel-section">
              <label>Quick move</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {availableStatuses.slice(0, 3).map(s => (
                  <button key={s} className="primary" style={{ fontSize: 13, padding: '5px 11px' }}
                    onClick={() => advance(s)}>{t(s)}</button>
                ))}
              </div>
            </div>
          )}

          {/* Editable fields */}
          {fields.filter(f => f !== 'name').map(f => (
            <div key={f} className="panel-section">
              <label>{f}</label>
              {urlFields.has(f) ? (
                <input
                  type="url"
                  value={form[f] ?? ''}
                  placeholder="https://"
                  onChange={e => set(f, e.target.value)}
                />
              ) : (
                <textarea
                  value={form[f] ?? ''}
                  rows={3}
                  onChange={e => set(f, e.target.value)}
                />
              )}
            </div>
          ))}

          {/* Name (editable for user-created kinds) */}
          {fields.includes('name') && (
            <div className="panel-section">
              <label>Name</label>
              <input value={form.name ?? ''} onChange={e => set('name', e.target.value)} />
            </div>
          )}

          {/* Read-only meta */}
          {item.parent && (
            <div className="panel-section">
              <label>Parent</label>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{item.parent}</p>
            </div>
          )}
          {item.phase !== undefined && item.kind !== 'Research' && (
            <div className="panel-section">
              <label>Phase</label>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{+item.phase % 3 + 1}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="panel-footer">
          {confirmDelete ? (
            <>
              <span style={{ fontSize: 13, color: 'var(--muted)', marginRight: 'auto' }}>Delete this item?</span>
              <button onClick={() => setConfirmDelete(false)}>Cancel</button>
              <button style={{ color: '#d75045' }} onClick={remove}>
                <Trash2 size={15} />Delete
              </button>
            </>
          ) : (
            <>
              {!['Research', 'Learning'].includes(item.kind) && (
                <button onClick={() => setConfirmDelete(true)} style={{ color: 'var(--muted)', marginRight: 'auto' }}>
                  <Trash2 size={15} />Delete
                </button>
              )}
              <button onClick={onClose} style={{ marginLeft: ['Research', 'Learning'].includes(item.kind) ? 'auto' : undefined }}>Cancel</button>
              <button className="primary" onClick={save} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </>
          )}
        </div>
      </div>
    </>
  )
}
