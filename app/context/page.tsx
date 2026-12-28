'use client'

import { useRef, useState } from 'react'
import { Copy, Download } from 'lucide-react'
import { useApp } from '@/app/providers'
import {
  phases, stages, done, links, scope, method, instructions, type Item,
} from '@/lib/model'
import { ItemPanel } from '@/components/item-panel'

function download(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob(
      [typeof data === 'string' ? data : JSON.stringify(data, null, 2)],
      { type: 'text/plain' },
    ),
  )
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export default function ContextPage() {
  const { t, locale, db, createItem } = useApp()
  const { project, items } = db

  const all = items.filter(x => ['Research', 'Learning', 'Task'].includes(x.kind))
  const [selectedId, setSelectedId] = useState(all[0]?.id ?? '')
  const [preview, setPreview] = useState(false)
  const [msg, setMsg] = useState('')
  const [openItem, setOpenItem] = useState<Item | null>(null)
  const importRef = useRef<HTMLInputElement>(null)

  const get = (id: string) => items.find(x => x.id === id)

  const x = get(selectedId) ?? all[0]
  if (!x) return null

  const p = get(x.parent ?? '') ?? x

  // Items directly related to an item (children, phase deliverables, linked tasks)
  const related = (item: Item) =>
    items.filter(y =>
      y.parent === item.id ||
      (item.kind === 'Research' && y.parent === 'Phase ' + (+item.phase + 1)) ||
      links(y.Tasks ?? '').includes(item.id),
    )

  const refs = links(p.Research ?? '').map(id => get(id)).filter(Boolean) as Item[]
  const rel = Array.from(new Set([...related(x), ...related(p), ...refs.flatMap(related)]))
  const deps = links(x.Dependencies ?? '').map(id => get(id)).filter(Boolean) as Item[]

  // Current stage index (for fallback phase label)
  const base = items.filter(i => i.kind === 'Research' || i.kind === 'Learning')
  const byStage = stages.map((_, i) => base.filter(b => i === 0 ? +b.phase < 3 : +b.phase === i + 2))
  const stageIdx = byStage.findIndex(a => a.some(b => !done(b)))
  const stage = stageIdx === -1 ? byStage.length - 1 : stageIdx

  const title = (item: Item) => item.id + ' — ' + item.name

  const nextAction = done(x)
    ? 'Summarize verified outcomes'
    : x.Blockers
      ? 'Resolve blockers'
      : deps.some(d => !done(d))
        ? 'Finish prerequisites'
        : locale === 'zh-TW'
          ? '依目標繼續執行 ' + title(x)
          : 'Continue ' + title(x) + ' according to its objectives'

  const body: Record<string, string | string[] | undefined> = {
    'Project background': project.description,
    'Roadmap version': project.version,
    Phase: phases[+p.phase] ?? stages[stage],
    Assignment: title(x),
    Depth: p.Depth || undefined,
    Status: x.status,
    Objectives: x.Objectives || p.Objectives || undefined,
    Topics: p.Topics || scope[+p.phase]?.split('|').join(' | ') || undefined,
    Exercises: p.Exercises || undefined,
    Review: x.Review || undefined,
    Methodology: p.kind === 'Research' ? method : undefined,
    Notes: x.Notes || p.Notes || undefined,
    Findings: rel.filter(r => r.kind === 'Finding').map(title),
    Decisions: rel.filter(r => r.kind === 'Decision').map(title),
    'Completed prerequisites': deps.filter(done).map(title),
    'Outstanding prerequisites': deps.filter(d => !done(d)).map(title),
    Deliverables: rel.filter(r => r.kind === 'Deliverable').map(title),
    Criteria: x.Criteria || p.Criteria || undefined,
    Blockers: x.Blockers || undefined,
    Questions: x.Questions || undefined,
    Sources: [x.Source, p.Source, ...refs.map(r => r.Source), x.Chatroom].filter(Boolean) as string[],
    'Reviewed handoffs': rel.filter(r => r.status === 'Reviewed').map(title),
    'Next action': nextAction,
    Instructions: instructions,
  }

  const md = Object.entries(body)
    .filter(([, v]) => v !== undefined && v !== '' && (!Array.isArray(v) || v.length > 0))
    .map(([k, v]) =>
      `## ${t(k)}\n${Array.isArray(v) ? v.join('\n') : v}`,
    )
    .join('\n\n')

  async function copy() {
    try {
      await navigator.clipboard.writeText(md)
      setMsg(t('Copied'))
    } catch {
      setPreview(true)
      setMsg('Select and copy the preview manually')
    }
    setTimeout(() => setMsg(''), 2500)
  }

  async function recordHandoff() {
    const name = 'Session ' + new Date().toLocaleDateString(locale)
    const item = await createItem('Handoff', { parent: x.id, name })
    if (item) setOpenItem(item)
  }

  async function importHandoff(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      if (typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid format')
      const item = await createItem('Handoff', { ...data })
      if (item) setOpenItem(item)
    } catch (err) {
      setMsg((err as Error).message || 'Failed to import')
      setTimeout(() => setMsg(''), 3000)
    }
    e.target.value = ''
  }

  // Session handoff template fields
  const handoffFields = ['Completed', 'Findings', 'Decisions', 'Deliverables', 'Evidence', 'Remaining', 'Blockers', 'Next']
  const handoffTemplate = Object.fromEntries([
    ['name', ''],
    ['parent', x.id],
    ...handoffFields.map(f => [f, '']),
  ])

  return (
    <>
      <div className="heading">
        <div><h1>{t('Context Generator')}</h1></div>
      </div>
      <section>
        <select
          value={selectedId}
          onChange={e => { setSelectedId(e.target.value); setPreview(false) }}
          style={{ width: '100%', marginBottom: 12 }}
        >
          {all.map(item => (
            <option key={item.id} value={item.id}>{item.id} — {item.name}</option>
          ))}
        </select>

        <div className="tools">
          <button className="primary" onClick={() => setPreview(!preview)}>
            {preview ? 'Hide preview' : 'Preview context'}
          </button>
          <button onClick={copy}><Copy size={16} />{t('Copy')}</button>
          <button onClick={() => download('context.md', md)}>Markdown</button>
          <button onClick={() => download('context.json', body)}>JSON</button>
        </div>

        {msg && <p style={{ color: 'var(--blue)', margin: '8px 0 0' }}>{msg}</p>}
        {preview && <pre style={{ marginTop: 16 }}>{md}</pre>}

        <h3>Session handoff</h3>
        <p>Record a session for review. Task status stays unchanged.</p>
        <div className="tools">
          <button className="primary" onClick={recordHandoff}>Record handoff</button>
          <button onClick={() => download('handoff.json', handoffTemplate)}>
            <Download size={16} />Download template
          </button>
          <button onClick={() => importRef.current?.click()}>Import handoff</button>
          <input
            ref={importRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={importHandoff}
          />
        </div>
      </section>

      {openItem && <ItemPanel item={openItem} onClose={() => setOpenItem(null)} />}
    </>
  )
}
