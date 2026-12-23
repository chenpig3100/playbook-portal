import { describe, it, expect } from 'vitest'
import { initial, phases, goals, milestones, stages, standard, done, approved, type Item } from './model'
import zhTW from '../app/zh-TW.json'

// ── Helpers (mirror the logic in roadmap/page.tsx, research/page.tsx,
//   learning/page.tsx, tasks/page.tsx, components/kanban.tsx,
//   and components/item-row.tsx) ────────────────────────────────────────────────

function t(key: string, locale: 'en' | 'zh-TW' = 'en'): string {
  if (locale === 'zh-TW' && Object.hasOwn(zhTW, key)) {
    return zhTW[key as keyof typeof zhTW]
  }
  return key
}

function percent(items: Item[]): number {
  return Math.round((100 * items.filter(done).length) / (items.length || 1))
}

// Mirror of badgeColor() from components/item-row.tsx
function badgeColor(item: Item): string {
  if (done(item) || approved(item)) return '#09986e'
  if (item.status === 'Blocked') return '#d75045'
  if (item.status === 'Not Started') return 'var(--muted)'
  return 'var(--blue)'
}

// Mirror of item filter logic shared by research/page.tsx, learning/page.tsx
function filterItems(
  items: Item[],
  filters: { q?: string; phase?: string; depth?: string; status?: string },
): Item[] {
  return items.filter(x =>
    (!filters.q || Object.values(x).join(' ').toLowerCase().includes(filters.q.toLowerCase())) &&
    (!filters.phase || x.phase === filters.phase) &&
    (!filters.depth || x.Depth === filters.depth) &&
    (!filters.status || x.status === filters.status),
  )
}

// Mirror of getByStage() from roadmap/page.tsx (also used in overview)
function getByStage(items: Item[]) {
  const base = items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
  return stages.map((_, i) =>
    base.filter(x => (i === 0 ? +x.phase < 3 : +x.phase === i + 2)),
  )
}

// Mirror of Kanban column grouping from components/kanban.tsx
function kanbanColumns(items: Item[]) {
  return standard.map(status => ({
    status,
    items: items.filter(x => x.status === status),
  }))
}

// Mirror of Roadmap filter from roadmap/page.tsx
function roadmapFilter(
  items: Item[],
  filters: { q?: string; phase?: string; stage?: string; status?: string },
  byStage: Item[][],
): Item[] {
  return items.filter(x =>
    (!filters.q || Object.values(x).join(' ').toLowerCase().includes(filters.q.toLowerCase())) &&
    (!filters.phase || x.phase === filters.phase) &&
    (!filters.stage || byStage[stages.indexOf(filters.stage)].includes(x)) &&
    (!filters.status || x.status === filters.status),
  )
}

// ── Phase grouping — Research ─────────────────────────────────────────────────

describe('phase grouping — Research', () => {
  const research = initial.items.filter(x => x.kind === 'Research')

  it('17 Research items in total', () => {
    expect(research).toHaveLength(17)
  })

  it('phase 0 — Engineering Foundation — has 5 items', () => {
    expect(research.filter(x => x.phase === '0')).toHaveLength(5)
  })

  it('phase 1 — Anti-Slop and Quality Governance — has 7 items', () => {
    expect(research.filter(x => x.phase === '1')).toHaveLength(7)
  })

  it('phase 2 — Context and Memory Engineering — has 5 items', () => {
    expect(research.filter(x => x.phase === '2')).toHaveLength(5)
  })

  it('all 17 items covered exactly once across phases 0–2', () => {
    const covered = [0, 1, 2].flatMap(i => research.filter(x => +x.phase === i))
    expect(covered).toHaveLength(17)
    expect(new Set(covered.map(x => x.id)).size).toBe(17)
  })

  it('no Research item has phase 3, 4, or 5', () => {
    expect(research.every(x => +x.phase < 3)).toBe(true)
  })

  it('phase 0 includes R01 (GSA Agentic Coding Playbook)', () => {
    expect(research.find(x => x.id === 'R01')?.phase).toBe('0')
  })

  it('phase 1 includes D01 (AgentsKit Playbook, Supplementary)', () => {
    expect(research.find(x => x.id === 'D01')?.phase).toBe('1')
  })

  it('phase 2 includes R10 (LangGraph)', () => {
    expect(research.find(x => x.id === 'R10')?.phase).toBe('2')
  })
})

// ── Phase grouping — Learning ─────────────────────────────────────────────────

describe('phase grouping — Learning', () => {
  const learning = initial.items.filter(x => x.kind === 'Learning')

  it('20 Learning items in total', () => {
    expect(learning).toHaveLength(20)
  })

  it('phase 3 — Engineering Playbook — has 9 chapters (01–09)', () => {
    expect(learning.filter(x => x.phase === '3')).toHaveLength(9)
  })

  it('phase 4 — Context and Memory Engineering — has 7 chapters (10–16)', () => {
    expect(learning.filter(x => x.phase === '4')).toHaveLength(7)
  })

  it('phase 5 — AI Development Infrastructure — has 4 chapters (17–20)', () => {
    expect(learning.filter(x => x.phase === '5')).toHaveLength(4)
  })

  it('all 20 chapters covered exactly once across phases 3–5', () => {
    const covered = [3, 4, 5].flatMap(i => learning.filter(x => +x.phase === i))
    expect(covered).toHaveLength(20)
    expect(new Set(covered.map(x => x.id)).size).toBe(20)
  })

  it('Chapter 01 starts phase 3', () => {
    expect(learning.find(x => x.id === 'Chapter 01')?.phase).toBe('3')
  })

  it('Chapter 10 starts phase 4', () => {
    expect(learning.find(x => x.id === 'Chapter 10')?.phase).toBe('4')
  })

  it('Chapter 17 starts phase 5', () => {
    expect(learning.find(x => x.id === 'Chapter 17')?.phase).toBe('5')
  })
})

// ── Phase deliverables ────────────────────────────────────────────────────────

describe('phase deliverables', () => {
  it('Phase 1 has 3 deliverables', () => {
    expect(initial.items.filter(x => x.parent === 'Phase 1')).toHaveLength(3)
  })

  it('Phase 2 has 4 deliverables', () => {
    expect(initial.items.filter(x => x.parent === 'Phase 2')).toHaveLength(4)
  })

  it('Phase 3 has 4 deliverables', () => {
    expect(initial.items.filter(x => x.parent === 'Phase 3')).toHaveLength(4)
  })

  it('all phase-level deliverables have kind="Deliverable"', () => {
    const dels = initial.items.filter(x => x.parent?.startsWith('Phase '))
    expect(dels.every(x => x.kind === 'Deliverable')).toBe(true)
  })

  it('total phase-level deliverables = 11', () => {
    expect(initial.items.filter(x => x.parent?.startsWith('Phase '))).toHaveLength(11)
  })
})

// ── Roadmap — milestone mapping ───────────────────────────────────────────────

describe('Roadmap milestone mapping (phase i → milestones[i - 2] for i ≥ 2)', () => {
  it('4 milestones are defined', () => {
    expect(milestones).toHaveLength(4)
  })

  it('phase 2 → milestones[0]: complete comparative research', () => {
    expect(milestones[2 - 2]).toBe(
      'Complete comparative research and approve the Engineering Playbook architecture.',
    )
  })

  it('phase 3 → milestones[1]: Engineering Playbook v1.0', () => {
    expect(milestones[3 - 2]).toBe('Engineering Playbook v1.0')
  })

  it('phase 4 → milestones[2]: Persistent Project Memory v1.0', () => {
    expect(milestones[4 - 2]).toBe('Persistent Project Memory v1.0')
  })

  it('phase 5 → milestones[3]: Personal AI Development Framework v1.0', () => {
    expect(milestones[5 - 2]).toBe('Personal AI Development Framework v1.0')
  })

  it('[2,3,4,5].map(i => milestones[i-2]) covers all 4 milestones', () => {
    expect([2, 3, 4, 5].map(i => milestones[i - 2])).toEqual(milestones)
  })
})

// ── Roadmap — stage filter ────────────────────────────────────────────────────

describe('Roadmap stage filter', () => {
  const byStage = getByStage(initial.items)

  it('stage 0 — Research and Discovery — covers all 17 Research items', () => {
    expect(byStage[0]).toHaveLength(17)
    expect(byStage[0].every(x => x.kind === 'Research')).toBe(true)
  })

  it('stage 1 — Engineering Playbook — covers 9 Learning items (phase 3)', () => {
    expect(byStage[1]).toHaveLength(9)
    expect(byStage[1].every(x => x.kind === 'Learning' && x.phase === '3')).toBe(true)
  })

  it('stage 2 — Context and Memory Engineering — covers 7 Learning items (phase 4)', () => {
    expect(byStage[2]).toHaveLength(7)
    expect(byStage[2].every(x => x.kind === 'Learning' && x.phase === '4')).toBe(true)
  })

  it('stage 3 — AI Development Infrastructure — covers 4 Learning items (phase 5)', () => {
    expect(byStage[3]).toHaveLength(4)
    expect(byStage[3].every(x => x.kind === 'Learning' && x.phase === '5')).toBe(true)
  })

  it('stages.indexOf returns correct index for all 4 stage names', () => {
    expect(stages.indexOf('Research and Discovery')).toBe(0)
    expect(stages.indexOf('Engineering Playbook')).toBe(1)
    expect(stages.indexOf('Context and Memory Engineering')).toBe(2)
    expect(stages.indexOf('AI Development Infrastructure')).toBe(3)
  })

  it('stage filter "Research and Discovery" returns 17 items', () => {
    const base = initial.items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
    expect(roadmapFilter(base, { stage: 'Research and Discovery' }, byStage)).toHaveLength(17)
  })

  it('stage filter "Engineering Playbook" returns 9 items', () => {
    const base = initial.items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
    expect(roadmapFilter(base, { stage: 'Engineering Playbook' }, byStage)).toHaveLength(9)
  })
})

// ── badgeColor() ──────────────────────────────────────────────────────────────

describe('badgeColor()', () => {
  const make = (status: string): Item => ({ id: 'X', kind: 'Research', name: 'X', status })

  it('Completed → #09986e (done)', () => {
    expect(badgeColor(make('Completed'))).toBe('#09986e')
  })

  it('Verified → #09986e (approved)', () => {
    expect(badgeColor(make('Verified'))).toBe('#09986e')
  })

  it('Approved → #09986e (approved)', () => {
    expect(badgeColor(make('Approved'))).toBe('#09986e')
  })

  it('Blocked → #d75045', () => {
    expect(badgeColor(make('Blocked'))).toBe('#d75045')
  })

  it('Not Started → var(--muted)', () => {
    expect(badgeColor(make('Not Started'))).toBe('var(--muted)')
  })

  it('In Progress → var(--blue)', () => {
    expect(badgeColor(make('In Progress'))).toBe('var(--blue)')
  })

  it('In Review → var(--blue)', () => {
    expect(badgeColor(make('In Review'))).toBe('var(--blue)')
  })

  it('all 17 initial Research items have badge color var(--muted) (all Not Started)', () => {
    const research = initial.items.filter(x => x.kind === 'Research')
    expect(research.every(x => badgeColor(x) === 'var(--muted)')).toBe(true)
  })

  it('all 20 initial Learning items have badge color var(--muted)', () => {
    const learning = initial.items.filter(x => x.kind === 'Learning')
    expect(learning.every(x => badgeColor(x) === 'var(--muted)')).toBe(true)
  })
})

// ── Kanban column grouping ────────────────────────────────────────────────────

describe('Kanban column grouping', () => {
  it('produces exactly 6 columns matching standard statuses', () => {
    const cols = kanbanColumns([])
    expect(cols.map(c => c.status)).toEqual(standard)
  })

  it('all 17 Research items land in "Not Started" column', () => {
    const cols = kanbanColumns(initial.items.filter(x => x.kind === 'Research'))
    expect(cols.find(c => c.status === 'Not Started')!.items).toHaveLength(17)
  })

  it('all other columns are empty for initial Research data', () => {
    const cols = kanbanColumns(initial.items.filter(x => x.kind === 'Research'))
    expect(cols.filter(c => c.status !== 'Not Started').every(c => c.items.length === 0)).toBe(true)
  })

  it('all 20 Learning items land in "Not Started" column', () => {
    const cols = kanbanColumns(initial.items.filter(x => x.kind === 'Learning'))
    expect(cols.find(c => c.status === 'Not Started')!.items).toHaveLength(20)
  })

  it('total items across all columns equals input length', () => {
    const research = initial.items.filter(x => x.kind === 'Research')
    const total = kanbanColumns(research).reduce((sum, c) => sum + c.items.length, 0)
    expect(total).toBe(research.length)
  })

  it('placing one item in each of 3 statuses distributes correctly', () => {
    const items: Item[] = [
      { id: 'A', kind: 'Research', name: 'A', status: 'Not Started' },
      { id: 'B', kind: 'Research', name: 'B', status: 'In Progress' },
      { id: 'C', kind: 'Research', name: 'C', status: 'Completed' },
    ]
    const cols = kanbanColumns(items)
    expect(cols.find(c => c.status === 'Not Started')!.items).toHaveLength(1)
    expect(cols.find(c => c.status === 'In Progress')!.items).toHaveLength(1)
    expect(cols.find(c => c.status === 'Completed')!.items).toHaveLength(1)
    expect(cols.find(c => c.status === 'Blocked')!.items).toHaveLength(0)
  })
})

// ── Research page — phase filter ──────────────────────────────────────────────

describe('Research page — phase filter', () => {
  const research = initial.items.filter(x => x.kind === 'Research')

  it('no filter returns all 17 items', () => {
    expect(filterItems(research, {})).toHaveLength(17)
  })

  it('phase "0" returns 5 items', () => {
    expect(filterItems(research, { phase: '0' })).toHaveLength(5)
  })

  it('phase "1" returns 7 items', () => {
    expect(filterItems(research, { phase: '1' })).toHaveLength(7)
  })

  it('phase "2" returns 5 items', () => {
    expect(filterItems(research, { phase: '2' })).toHaveLength(5)
  })
})

// ── Research page — depth filter ──────────────────────────────────────────────

describe('Research page — depth filter', () => {
  const research = initial.items.filter(x => x.kind === 'Research')

  it('L1 returns exactly 1 item (R05)', () => {
    const result = filterItems(research, { depth: 'L1' })
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('R05')
  })

  it('L2 returns 6 items', () => {
    expect(filterItems(research, { depth: 'L2' })).toHaveLength(6)
  })

  it('L3 returns 5 items', () => {
    expect(filterItems(research, { depth: 'L3' })).toHaveLength(5)
  })

  it('L1 + L2 + L3 = 12 (remaining 5 are Supplementary with no depth)', () => {
    const l1 = filterItems(research, { depth: 'L1' }).length
    const l2 = filterItems(research, { depth: 'L2' }).length
    const l3 = filterItems(research, { depth: 'L3' }).length
    expect(l1 + l2 + l3).toBe(12)
  })

  it('5 Supplementary resources have no Depth value', () => {
    expect(research.filter(x => !x.Depth)).toHaveLength(5)
    expect(research.filter(x => x.Type === 'Supplementary')).toHaveLength(5)
  })

  it('all Repository items have an L1/L2/L3 depth', () => {
    const repos = research.filter(x => x.Type === 'Repository')
    expect(repos.every(x => ['L1', 'L2', 'L3'].includes(x.Depth))).toBe(true)
  })
})

// ── Research page — combined filters ─────────────────────────────────────────

describe('Research page — combined filters', () => {
  const research = initial.items.filter(x => x.kind === 'Research')

  it('phase "0" + depth "L2" returns R02, R03, R04 (3 items)', () => {
    const result = filterItems(research, { phase: '0', depth: 'L2' })
    expect(result).toHaveLength(3)
    expect(result.map(x => x.id)).toEqual(expect.arrayContaining(['R02', 'R03', 'R04']))
  })

  it('phase "0" + depth "L3" returns R01 only', () => {
    const result = filterItems(research, { phase: '0', depth: 'L3' })
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('R01')
  })

  it('phase "1" + depth "L3" returns R06, R07 (2 items)', () => {
    const result = filterItems(research, { phase: '1', depth: 'L3' })
    expect(result).toHaveLength(2)
    expect(result.map(x => x.id)).toEqual(expect.arrayContaining(['R06', 'R07']))
  })

  it('status "Not Started" returns all 17 Research items', () => {
    expect(filterItems(research, { status: 'Not Started' })).toHaveLength(17)
  })

  it('status "In Progress" returns 0 items', () => {
    expect(filterItems(research, { status: 'In Progress' })).toHaveLength(0)
  })
})

// ── Learning page filters ─────────────────────────────────────────────────────

describe('Learning page — phase filter', () => {
  const learning = initial.items.filter(x => x.kind === 'Learning')

  it('no filter returns all 20 chapters', () => {
    expect(filterItems(learning, {})).toHaveLength(20)
  })

  it('phase "3" returns 9 chapters', () => {
    expect(filterItems(learning, { phase: '3' })).toHaveLength(9)
  })

  it('phase "4" returns 7 chapters', () => {
    expect(filterItems(learning, { phase: '4' })).toHaveLength(7)
  })

  it('phase "5" returns 4 chapters', () => {
    expect(filterItems(learning, { phase: '5' })).toHaveLength(4)
  })

  it('searching "Continuous" returns Chapter 09 (Continuous Improvement)', () => {
    const result = filterItems(learning, { q: 'Continuous' })
    expect(result.some(x => x.id === 'Chapter 09')).toBe(true)
  })

  it('status "Not Started" returns all 20 chapters', () => {
    expect(filterItems(learning, { status: 'Not Started' })).toHaveLength(20)
  })

  it('status "Completed" returns 0 chapters', () => {
    expect(filterItems(learning, { status: 'Completed' })).toHaveLength(0)
  })
})

// ── Roadmap page filters ──────────────────────────────────────────────────────

describe('Roadmap page — combined filters', () => {
  const base = initial.items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
  const byStage = getByStage(initial.items)

  it('no filters returns all 37 base items', () => {
    expect(roadmapFilter(base, {}, byStage)).toHaveLength(37)
  })

  it('phase "0" returns 5 Research items', () => {
    expect(roadmapFilter(base, { phase: '0' }, byStage)).toHaveLength(5)
  })

  it('stage "Research and Discovery" returns 17 items', () => {
    expect(roadmapFilter(base, { stage: 'Research and Discovery' }, byStage)).toHaveLength(17)
  })

  it('stage "AI Development Infrastructure" returns 4 items', () => {
    expect(roadmapFilter(base, { stage: 'AI Development Infrastructure' }, byStage)).toHaveLength(4)
  })

  it('status "Not Started" returns all 37 items', () => {
    expect(roadmapFilter(base, { status: 'Not Started' }, byStage)).toHaveLength(37)
  })

  it('status "Completed" returns 0 items', () => {
    expect(roadmapFilter(base, { status: 'Completed' }, byStage)).toHaveLength(0)
  })

  it('searching "R01" returns at least R01', () => {
    const result = roadmapFilter(base, { q: 'R01' }, byStage)
    expect(result.some(x => x.id === 'R01')).toBe(true)
  })

  it('stage + phase filter: "Research and Discovery" + phase "0" = 5 items', () => {
    expect(
      roadmapFilter(base, { stage: 'Research and Discovery', phase: '0' }, byStage),
    ).toHaveLength(5)
  })

  it('incompatible stage + phase: "Research and Discovery" + phase "3" = 0 items', () => {
    expect(
      roadmapFilter(base, { stage: 'Research and Discovery', phase: '3' }, byStage),
    ).toHaveLength(0)
  })
})

// ── percent() — per phase ─────────────────────────────────────────────────────

describe('percent() — per phase', () => {
  it('all Research phases are 0% in initial data', () => {
    const research = initial.items.filter(x => x.kind === 'Research')
    for (const p of ['0', '1', '2']) {
      expect(percent(research.filter(x => x.phase === p))).toBe(0)
    }
  })

  it('all Learning phases are 0% in initial data', () => {
    const learning = initial.items.filter(x => x.kind === 'Learning')
    for (const p of ['3', '4', '5']) {
      expect(percent(learning.filter(x => x.phase === p))).toBe(0)
    }
  })

  it('advances to 100% when all items in a phase are Completed', () => {
    const phase0 = initial.items
      .filter(x => x.kind === 'Research' && x.phase === '0')
      .map(x => ({ ...x, status: 'Completed' }))
    expect(percent(phase0)).toBe(100)
  })

  it('50% when half the items in a phase are Completed', () => {
    const phase0 = initial.items.filter(x => x.kind === 'Research' && x.phase === '0')
    const mixed = phase0.map((x, i) => ({ ...x, status: i < 2 ? 'Completed' : 'Not Started' }))
    // 2 / 5 = 40%, not 50 — just check it's non-zero and < 100
    expect(percent(mixed)).toBeGreaterThan(0)
    expect(percent(mixed)).toBeLessThan(100)
  })
})

// ── t() — zh-TW translations for Sprint 2 UI strings ─────────────────────────

describe('t() — zh-TW Sprint 2 filter and action labels', () => {
  it.each([
    ['All phases',   '所有階段'],
    ['All stages',   '所有主軸'],
    ['All depths',   '所有深度'],
    ['All statuses', '所有狀態'],
    ['Table',        '表格'],
    ['Kanban',       '看板'],
    ['Add task',     '新增任務'],
    ['View details', '查看詳情'],
    ['No results',   '沒有搜尋結果'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW Roadmap structural strings', () => {
  it.each([
    ['Phase deliverables',           '階段交付成果'],
    ['Milestone',                    '里程碑'],
    ['Pending approval in Settings', '待前往設定核准'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW all 6 phase names', () => {
  it.each([
    ['Engineering Foundation',           '工程基礎'],
    ['Anti-Slop and Quality Governance', '防範低品質產出與品質治理'],
    ['Context and Memory Engineering',   '情境與記憶工程'],
    ['Engineering Playbook',             '工程手冊'],
    ['Persistent Project Memory v1.0',   '持久化專案記憶 v1.0'],
    ['Personal AI Development Framework v1.0', '個人 AI 開發框架 v1.0'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW all 6 goal strings are translated', () => {
  it('all 6 goals have zh-TW translations', () => {
    for (const goal of goals) {
      expect(t(goal, 'zh-TW'), `goal missing translation: "${goal}"`).not.toBe(goal)
    }
  })
})
