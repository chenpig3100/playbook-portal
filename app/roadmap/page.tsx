'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useApp } from '@/app/providers'
import {
  phases, goals, milestones, standard, stages, done, type Item,
} from '@/lib/model'
import { ItemRow, Badge } from '@/components/item-row'
import { ItemPanel } from '@/components/item-panel'
import { NewItemModal } from '@/components/new-item-modal'

function percent(items: Item[]) {
  return Math.round(100 * items.filter(done).length / (items.length || 1))
}

export default function RoadmapPage() {
  const { t, db } = useApp()
  const [q, setQ] = useState('')
  const [phaseFilter, setPhaseFilter] = useState('')
  const [stageFilter, setStageFilter] = useState('')
  const [status, setStatus] = useState('')
  const [openItem, setOpenItem] = useState<Item | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [newParent, setNewParent] = useState('')

  const { items } = db
  const base = items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
  const byStage = stages.map((_, i) =>
    base.filter(x => i === 0 ? +x.phase < 3 : +x.phase === i + 2)
  )

  const filtered = base.filter(x =>
    (!q || Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase())) &&
    (!phaseFilter || x.phase === phaseFilter) &&
    (!stageFilter || byStage[stages.indexOf(stageFilter)].includes(x)) &&
    (!status || x.status === status)
  )

  function openNewTask(parentId = '') {
    setNewParent(parentId)
    setShowNew(true)
  }

  return (
    <>
      <div className="heading">
        <div><h1>{t('Roadmap')}</h1></div>
        <button className="primary" onClick={() => openNewTask()}><Plus size={16} />{t('Add task')}</button>
      </div>
      <div className="tools">
        <input
          placeholder={t('Search workspace')}
          value={q}
          onChange={e => setQ(e.target.value)}
        />
        <select value={phaseFilter} onChange={e => setPhaseFilter(e.target.value)}>
          <option value="">{t('All phases')}</option>
          {phases.map((p, i) => (
            <option key={i} value={String(i)}>
              {t(i < 3 ? 'Research' : 'Learning')} {i % 3 + 1} · {t(p)}
            </option>
          ))}
        </select>
        <select value={stageFilter} onChange={e => setStageFilter(e.target.value)}>
          <option value="">{t('All stages')}</option>
          {stages.map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">{t('All statuses')}</option>
          {standard.map(s => <option key={s} value={s}>{t(s)}</option>)}
        </select>
      </div>
      {phases.map((phase, i) => {
        const group = filtered.filter(x => +x.phase === i)
        if (!group.length) return null
        const allInPhase = base.filter(x => +x.phase === i)
        return (
          <section key={i}>
            <details open={i === 0}>
              <summary>
                {t(i < 3 ? 'Research' : 'Learning')} · Phase {i % 3 + 1} — {t(phase)}
                <small>{percent(allInPhase)}%</small>
              </summary>
              <p>{t(goals[i])}</p>
              {group.map(x => (
                <details key={x.id}>
                  <summary>
                    {x.id} — {x.name}
                    <Badge item={x} t={t} />
                  </summary>
                  <div className="tools">
                    <button onClick={() => setOpenItem(x)}>{t('View details')}</button>
                    <button onClick={() => openNewTask(x.id)}>{t('Add task')}</button>
                  </div>
                  {items.filter(y => y.parent === x.id).map(y => (
                    <ItemRow key={y.id} item={y} t={t} onSelect={setOpenItem} />
                  ))}
                </details>
              ))}
              {i < 3 && (
                <>
                  <h3>{t('Phase deliverables')}</h3>
                  {items
                    .filter(x => x.parent === 'Phase ' + (i + 1))
                    .map(x => <ItemRow key={x.id} item={x} t={t} onSelect={setOpenItem} />)}
                </>
              )}
              {i >= 2 && (
                <p>
                  {t('Milestone')} · {t(milestones[i - 2])} · {t('Pending approval in Settings')}
                </p>
              )}
            </details>
          </section>
        )
      })}

      {openItem && <ItemPanel item={openItem} onClose={() => setOpenItem(null)} />}
      {showNew && (
        <NewItemModal
          kind="Task"
          defaultParent={newParent}
          onClose={() => setShowNew(false)}
          onCreated={item => { setShowNew(false); setOpenItem(item) }}
        />
      )}
    </>
  )
}
