'use client'

import { useState } from 'react'
import {
  FlaskConical, BookOpen, BrainCircuit, Boxes,
  CircleCheck, Clock3, CircleAlert, ScanEye,
  Target, Flag, History, Activity, Plus,
} from 'lucide-react'
import { useApp } from './providers'
import { stages, milestones, done, links, type Item } from '@/lib/model'
import { ItemPanel } from '@/components/item-panel'
import { NewItemModal } from '@/components/new-item-modal'

const stageColors = ['#326df0', '#8755dc', '#0ba58c', '#e68c25']
const stageIcons = [FlaskConical, BookOpen, BrainCircuit, Boxes]

function percent(items: Item[]) {
  return Math.round(100 * items.filter(done).length / (items.length || 1))
}

function Stack() {
  return (
    <svg className="stack" viewBox="0 0 240 165" aria-hidden="true">
      <defs>
        <pattern id="grid" width="40" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 0L40 20M0 20L40 0" stroke="#c5d9ff" strokeWidth=".7" />
        </pattern>
        <linearGradient id="top" x2="1" y2="1">
          <stop stopColor="#95baff" />
          <stop offset="1" stopColor="#3474f6" />
        </linearGradient>
      </defs>
      <rect width="240" height="165" fill="url(#grid)" />
      <g transform="translate(134 86)" strokeLinejoin="round">
        {([25, 3, -19] as number[]).map((y, i) => (
          <g key={i} transform={`translate(0 ${y})`} stroke="#407dfa">
            <path d="M-58 0v7l58 30 58-30V0" fill={(['#a6c5ff', '#77a5ff', '#255edb'] as string[])[i]} />
            <path d="M-58 0L0-30 58 0 0 30Z" fill={(['#edf5ff', '#c2dbff', 'url(#top)'] as string[])[i]} />
          </g>
        ))}
        <path
          d="M-16-26l-13 7 13 7m32-14 13 7-13 7M6-30L-6-8"
          stroke="white" fill="none" strokeWidth="3" strokeLinecap="round"
        />
        {([[-80, 3], [74, 22], [46, -46], [-55, -49]] as [number, number][]).map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3" fill="#6399ff" />
        ))}
      </g>
    </svg>
  )
}

export default function Overview() {
  const { t, locale, db } = useApp()
  const { project, items, logs } = db
  const [openItem, setOpenItem] = useState<Item | null>(null)
  const [showNew, setShowNew] = useState(false)

  const base = items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
  const tasks = items.filter(x => x.kind === 'Task')
  const get = (id: string) => items.find(x => x.id === id)

  // Group base items by stage: stage 0 = Research phases (phase < 3), stage 1–3 = Learning phases
  const byStage = stages.map((_, i) =>
    base.filter(x => i === 0 ? +x.phase < 3 : +x.phase === i + 2)
  )

  const stageIdx = byStage.findIndex(a => a.some(x => !done(x)))
  const stage = stageIdx === -1 ? byStage.length - 1 : stageIdx

  const next =
    tasks.find(x =>
      ['In Progress', 'Not Started'].includes(x.status) &&
      links(x.Dependencies).every(id => done(get(id)!))
    ) ?? base.find(x => !done(x) && x.status !== 'Blocked')

  const taskMetrics = [
    { label: 'Completed tasks', status: 'Completed',  color: '#0a9d75', Icon: CircleCheck },
    { label: 'Active tasks',    status: 'In Progress', color: '#356fea', Icon: Clock3     },
    { label: 'Blocked tasks',   status: 'Blocked',    color: '#e25454', Icon: CircleAlert },
    { label: 'Pending reviews', status: 'In Review',  color: '#d98a12', Icon: ScanEye    },
  ]

  return (
    <>
      <div className="heading">
        <div>
          <h1>{t('Overview')}</h1>
          <p>
            {project.name}{' '}
            <span className="version">v{project.version}</span>
          </p>
        </div>
        <button className="primary" onClick={() => setShowNew(true)}><Plus size={16} />{t('Add task')}</button>
      </div>

      {/* Progress */}
      <section>
        <h2>{t('Project progress')}</h2>
        <div className="progressBody">
          <div
            className="donut"
            style={{ background: `conic-gradient(var(--blue) ${percent(base)}%, var(--track) 0)` }}
          >
            <div>
              <strong>{percent(base)}%</strong>
              <small>{t('Overall progress')}</small>
            </div>
          </div>
          <div className="bars">
            {byStage.map((group, i) => {
              const Icon = stageIcons[i]
              return (
                <button key={i}>
                  <i style={{ color: stageColors[i] }}><Icon /></i>
                  <div>
                    <div className="flex">
                      <b>{t(stages[i])}</b>
                      <small>{group.filter(done).length} / {group.length}</small>
                    </div>
                    <div className="track">
                      <div style={{ width: `${percent(group)}%`, background: stageColors[i] }} />
                    </div>
                  </div>
                  <b>{percent(group)}%</b>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Task metrics */}
      <div className="metrics">
        {taskMetrics.map(({ label, status, color, Icon }) => (
          <button key={label}>
            <i style={{ color }}><Icon /></i>
            <div>
              <small>{t(label)}</small>
              <strong>{tasks.filter(x => x.status === status).length}</strong>
            </div>
          </button>
        ))}
      </div>

      {/* Bottom row */}
      <div className="bottom">
        <div>
          {/* Recommended next task */}
          <section className="feature">
            <Stack />
            <h2><Target />{t('Recommended next task')}</h2>
            {next ? (
              <>
                <div className="meta">
                  <span>{next.id}</span>
                  {t(next.kind)}
                  {next.phase && (locale === 'zh-TW' ? ' · 階段 ' : ' · Phase ') + (+next.phase % 3 + 1)}
                </div>
                <h3
                  style={{ cursor: 'pointer' }}
                  onClick={() => setOpenItem(next)}
                  title="Open details"
                >{next.name}</h3>
              </>
            ) : (
              <p>{t('No available task')}</p>
            )}
          </section>

          {/* Current milestone */}
          <section className="milestone">
            <h2><Flag />{t('Current milestone')}</h2>
            <p>{t(milestones[stage] ?? 'Review final acceptance criteria')}</p>
          </section>
        </div>

        {/* Recent activity */}
        <section>
          <h2>
            <History />{t('Recent activity')}
            <button className="link">{t('View all')}</button>
          </h2>
          {logs.length === 0 ? (
            <div className="empty">
              <div className="orb"><Activity /></div>
              <b>{t('No activity yet')}</b>
              <span>{t('Project updates will appear here.')}</span>
            </div>
          ) : (
            logs.slice(0, 4).map((l, i) => (
              <details key={i}>
                <summary>
                  {t(l.action)} · {l.after.name}
                  <small>{new Date(l.time).toLocaleString(locale)}</small>
                </summary>
                <pre>{JSON.stringify({ previous: l.before, updated: l.after }, null, 2)}</pre>
              </details>
            ))
          )}
        </section>
      </div>

      {openItem && <ItemPanel item={openItem} onClose={() => setOpenItem(null)} />}
      {showNew && (
        <NewItemModal
          kind="Task"
          onClose={() => setShowNew(false)}
          onCreated={item => { setShowNew(false); setOpenItem(item) }}
        />
      )}
    </>
  )
}
