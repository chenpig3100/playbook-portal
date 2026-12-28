'use client'

import { useRef, useState } from 'react'
import { Download, Moon, Sun, X } from 'lucide-react'
import { useApp } from '@/app/providers'
import { type State } from '@/lib/model'

function download(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'text/plain' }),
  )
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export default function SettingsPage() {
  const { t, dark, setDark, locale, db, updateProject, restoreDb } = useApp()
  const { project } = db

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', version: '', description: '' })
  const [restoreMsg, setRestoreMsg] = useState('')
  const [restoreErr, setRestoreErr] = useState('')
  const restoreRef = useRef<HTMLInputElement>(null)

  const themeLabel = locale === 'zh-TW'
    ? (dark ? '淺色模式' : '深色模式')
    : (dark ? 'Light' : 'Dark') + ' mode'

  function startEdit() {
    setForm({ name: project.name, version: project.version, description: project.description })
    setEditing(true)
  }

  async function saveProject() {
    if (!form.name.trim() || !form.version.trim()) return
    await updateProject(form)
    setEditing(false)
  }

  async function handleRestore(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const confirmed = window.confirm(
      locale === 'zh-TW'
        ? `還原 JSON 將會完全覆蓋目前所有資料，此操作無法復原。\n\n確定要繼續嗎？`
        : `Restoring will permanently overwrite all current data. This cannot be undone.\n\nAre you sure you want to continue?`
    )
    if (!confirmed) {
      e.target.value = ''
      return
    }
    setRestoreErr('')
    setRestoreMsg('')
    try {
      const data = JSON.parse(await file.text()) as State
      const err = await restoreDb(data)
      if (err) setRestoreErr(err)
      else setRestoreMsg('Restored successfully')
    } catch {
      setRestoreErr('Invalid JSON file')
    }
    setTimeout(() => { setRestoreMsg(''); setRestoreErr('') }, 4000)
    e.target.value = ''
  }

  return (
    <>
      <div className="heading">
        <div><h1>{t('Settings')}</h1></div>
      </div>
      <section>
        {editing ? (
          <>
            <div className="panel-section" style={{ marginBottom: 12 }}>
              <label>Project name</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="panel-section" style={{ marginBottom: 12 }}>
              <label>Version</label>
              <input value={form.version} onChange={e => setForm(f => ({ ...f, version: e.target.value }))} />
            </div>
            <div className="panel-section" style={{ marginBottom: 16 }}>
              <label>Description</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                style={{ width: '100%', resize: 'vertical' }}
              />
            </div>
            <div className="tools">
              <button onClick={() => setEditing(false)}><X size={15} />Cancel</button>
              <button className="primary" onClick={saveProject}>Save</button>
            </div>
          </>
        ) : (
          <>
            <h2>{project.name} · v{project.version}</h2>
            <p>{project.description}</p>
            <div className="tools">
              <button onClick={startEdit}>{t('Edit project and criteria')}</button>
              <button onClick={() => setDark(!dark)}>
                {dark ? <Sun /> : <Moon />}{themeLabel}
              </button>
            </div>
          </>
        )}

        <h3>{t('Backup and recovery')}</h3>
        <p>
          JSON includes records, revisions and attachment references.
          Files remain in this private workspace.
        </p>
        <div className="tools">
          <button onClick={() => download('playbook.json', db)}>
            <Download size={16} />{t('Export JSON')}
          </button>
          <button onClick={() => restoreRef.current?.click()}>{t('Restore JSON')}</button>
          <input
            ref={restoreRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleRestore}
          />
        </div>
        {restoreMsg && <p style={{ color: '#0a9d75', margin: '8px 0 0' }}>{restoreMsg}</p>}
        {restoreErr && <p style={{ color: '#d75045', margin: '8px 0 0' }}>{restoreErr}</p>}
      </section>
    </>
  )
}
