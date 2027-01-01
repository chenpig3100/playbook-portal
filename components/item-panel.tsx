'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Trash2, Upload, Download } from 'lucide-react'
import { useApp } from '@/app/providers'
import { statuses, adoptions, lines, mdSections, validateMd, type Item } from '@/lib/model'

const editableFields: Record<string, string[]> = {
  Research:    ['Adoption', 'Notes', 'Review', 'Blockers'],
  Learning:    ['Notes', 'Review', 'Blockers'],
  Task:        ['name', 'Objectives', 'Notes', 'Blockers', 'Questions', 'Criteria'],
  Deliverable: ['Notes'],
  Handoff:     ['name', 'Completed', 'Findings', 'Decisions', 'Deliverables', 'Evidence', 'Remaining', 'Blockers', 'Next'],
}

const urlFields = new Set(['Source', 'Chatroom'])
const selectFields: Record<string, string[]> = {
  Adoption: adoptions,
}

export function ItemPanel({ item, onClose }: { item: Item; onClose: () => void }) {
  const { t, updateItem, deleteItem, addLog } = useApp()
  const [form, setForm] = useState<Item>(item)
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const importRef = useRef<HTMLInputElement>(null)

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
  const fileExt = item.name.match(/\.(\w+)$/)?.[1]?.toLowerCase() ?? null
  const isTextFile = item.kind === 'Deliverable' && fileExt !== null && ['md', 'txt', 'yml', 'yaml', 'json', 'sh'].includes(fileExt)
  const isMd = fileExt === 'md' || fileExt === 'txt'
  const mdWarnings = isMd ? validateMd(item.name, form.Content ?? '') : []
  const noDelete = ['Research', 'Learning', 'Deliverable'].includes(item.kind)
  const hasExport = isTextFile && !!form.Content
  const requiredSections = isMd
    ? mdSections.find(({ pattern }) => pattern.test(item.name))?.sections ?? []
    : []

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }))
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => set('Content', ev.target?.result as string)
    reader.readAsText(file)
    e.target.value = ''
  }

  function exportFile() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([form.Content ?? ''], { type: 'text/plain' }))
    a.download = item.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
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

          {/* Deliverable: read-only Name + Parent at top, then Content */}
          {item.kind === 'Deliverable' && (
            <>
              <div className="panel-section">
                <label>Name</label>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)', fontFamily: 'monospace' }}>{item.name}</p>
              </div>
              {item.parent && (
                <div className="panel-section">
                  <label>Parent</label>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{item.parent}</p>
                </div>
              )}
            </>
          )}

          {/* Research: read-only Type + Phase + Source */}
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

          {/* Learning: Topics checkbox list + Phase + Objectives */}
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
              {item.phase !== undefined && (
                <div className="panel-section">
                  <label>Phase</label>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{+item.phase % 3 + 1}</p>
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
              <label>{t(f)}</label>
              {urlFields.has(f) ? (
                <input
                  type="url"
                  value={form[f] ?? ''}
                  placeholder="https://"
                  onChange={e => set(f, e.target.value)}
                />
              ) : selectFields[f] ? (
                <select value={form[f] ?? ''} onChange={e => set(f, e.target.value)}>
                  <option value="">— none —</option>
                  {selectFields[f].map(o => (
                    <option key={o} value={o}>{t(o)}</option>
                  ))}
                </select>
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

          {/* Deliverable: Content with import + structural validation */}
          {isTextFile && (
            <div className="panel-section">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <label style={{ margin: 0 }}>Content</label>
                <button onClick={() => importRef.current?.click()} style={{ fontSize: 12, padding: '3px 10px', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Upload size={12} />Import .{fileExt}
                </button>
                <input ref={importRef} type="file" accept=".md,.yml,.yaml,.json,.sh,.txt" style={{ display: 'none' }} onChange={handleImport} />
              </div>
              {requiredSections.length > 0 && (
                <div style={{ marginBottom: 8, padding: '6px 10px', background: 'var(--surface2, rgba(0,0,0,0.04))', borderRadius: 6, fontSize: 12, color: 'var(--muted)' }}>
                  <span style={{ fontWeight: 600, marginRight: 6 }}>Required sections:</span>
                  {requiredSections.join(' · ')}
                </div>
              )}
              <textarea
                value={form.Content ?? ''}
                rows={12}
                placeholder={`Import a .${fileExt} file or paste content here…`}
                onChange={e => set('Content', e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: 12, lineHeight: 1.5 }}
              />
              {form.Content && isMd && mdWarnings.length > 0 && (
                <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {mdWarnings.map((w, i) => (
                    <p key={i} style={{ margin: 0, fontSize: 12, color: '#d75045' }}>⚠ {w}</p>
                  ))}
                </div>
              )}
              {form.Content && isMd && mdWarnings.length === 0 && (
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--green, #4caf50)' }}>✓ Structure looks good</p>
              )}
            </div>
          )}

          {/* Read-only meta — Parent suppressed for Deliverable (shown at top) */}
          {item.parent && item.kind !== 'Deliverable' && (
            <div className="panel-section">
              <label>Parent</label>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>{item.parent}</p>
            </div>
          )}
          {item.phase !== undefined && !['Research', 'Learning'].includes(item.kind) && (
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
              {!noDelete && (
                <button onClick={() => setConfirmDelete(true)} style={{ color: 'var(--muted)', marginRight: 'auto' }}>
                  <Trash2 size={15} />Delete
                </button>
              )}
              {hasExport && (
                <button onClick={exportFile} style={{ marginRight: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Download size={15} />Export .{fileExt}
                </button>
              )}
              <button onClick={onClose} style={{ marginLeft: noDelete && !hasExport ? 'auto' : undefined }}>Cancel</button>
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
