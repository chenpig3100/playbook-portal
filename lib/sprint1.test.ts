import { describe, it, expect } from 'vitest'
import { initial, stages, milestones, done, links, type Item } from './model'
import zhTW from '../app/zh-TW.json'

// ── Helpers (mirror the logic in page.tsx / search.tsx / providers.tsx) ──────

function t(key: string, locale: 'en' | 'zh-TW' = 'en'): string {
  if (locale === 'zh-TW' && Object.hasOwn(zhTW, key)) {
    return zhTW[key as keyof typeof zhTW]
  }
  return key
}

function percent(items: Item[]): number {
  return Math.round((100 * items.filter(done).length) / (items.length || 1))
}

function getByStage(items: Item[]) {
  const base = items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
  return stages.map((_, i) =>
    base.filter(x => (i === 0 ? +x.phase < 3 : +x.phase === i + 2))
  )
}

function getNext(items: Item[]): Item | undefined {
  const tasks = items.filter(x => x.kind === 'Task')
  const base  = items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
  const get   = (id: string) => items.find(x => x.id === id)
  return (
    tasks.find(x =>
      ['In Progress', 'Not Started'].includes(x.status) &&
      links(x.Dependencies).every(id => done(get(id)!))
    ) ?? base.find(x => !done(x) && x.status !== 'Blocked')
  )
}

function matches(item: Item, q: string): boolean {
  return Object.values(item).join(' ').toLowerCase().includes(q.toLowerCase())
}

// ── Translation ───────────────────────────────────────────────────────────────

describe('t() — English passthrough', () => {
  it('returns key unchanged in English', () => {
    expect(t('Overview')).toBe('Overview')
    expect(t('Research')).toBe('Research')
    expect(t('Not Started')).toBe('Not Started')
  })

  it('returns key unchanged for unknown key even in zh-TW', () => {
    expect(t('Unknown key', 'zh-TW')).toBe('Unknown key')
  })
})

describe('t() — zh-TW navigation labels', () => {
  const pages = [
    ['Overview',          '總覽'],
    ['Roadmap',           '路線圖'],
    ['Research',          '研究'],
    ['Learning',          '學習'],
    ['Tasks',             '任務'],
    ['Research Findings', '研究發現'],
    ['Deliverables',      '交付成果'],
    ['Decision Records',  '決策紀錄'],
    ['Context Generator', '情境產生器'],
    ['Activity History',  '活動歷程'],
    ['Settings',          '設定'],
  ] as const

  it.each(pages)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })

  it('all 11 navigation labels have zh-TW translations', () => {
    for (const [en] of pages) {
      expect(t(en, 'zh-TW'), `${en} missing translation`).not.toBe(en)
    }
  })
})

describe('t() — zh-TW sidebar groups', () => {
  it.each([
    ['Workspace',           '工作區'],
    ['Knowledge',           '知識庫'],
    ['Project management',  '專案管理'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW status values', () => {
  it.each([
    ['Not Started', '尚未開始'],
    ['In Progress', '進行中'],
    ['Blocked',     '受阻'],
    ['In Review',   '審查中'],
    ['Verified',    '已驗證'],
    ['Completed',   '已完成'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW Overview UI strings', () => {
  it.each([
    ['Project progress',         '專案進度'],
    ['Overall progress',         '整體進度'],
    ['Completed tasks',          '已完成任務'],
    ['Active tasks',             '進行中任務'],
    ['Blocked tasks',            '受阻任務'],
    ['Pending reviews',          '待審查'],
    ['Recommended next task',    '建議的下一項任務'],
    ['Current milestone',        '目前里程碑'],
    ['Recent activity',          '近期活動'],
    ['No activity yet',          '尚無活動'],
    ['View all',                 '查看全部'],
    ['Search workspace',         '搜尋工作區'],
    ['No results',               '沒有搜尋結果'],
    ['Toggle sidebar',           '切換側邊欄'],
    ['Toggle theme',             '切換佈景主題'],
    ['Personal workspace',       '個人工作區'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

// ── percent() ─────────────────────────────────────────────────────────────────

describe('percent()', () => {
  it('returns 0 for initial data (all Not Started)', () => {
    const base = initial.items.filter(x => x.kind === 'Research' || x.kind === 'Learning')
    expect(percent(base)).toBe(0)
  })

  it('returns 100 when all items are Completed', () => {
    const items: Item[] = [
      { id: 'A', kind: 'Research', name: 'A', status: 'Completed' },
      { id: 'B', kind: 'Research', name: 'B', status: 'Completed' },
    ]
    expect(percent(items)).toBe(100)
  })

  it('returns 50 for half Completed', () => {
    const items: Item[] = [
      { id: 'A', kind: 'Research', name: 'A', status: 'Completed' },
      { id: 'B', kind: 'Research', name: 'B', status: 'Not Started' },
    ]
    expect(percent(items)).toBe(50)
  })

  it('returns 0 for empty array (no division by zero)', () => {
    expect(percent([])).toBe(0)
  })

  it('rounds to nearest integer', () => {
    const items: Item[] = Array.from({ length: 3 }, (_, i) => ({
      id: String(i),
      kind: 'Task',
      name: String(i),
      status: i === 0 ? 'Completed' : 'Not Started',
    }))
    expect(percent(items)).toBe(33) // 1/3 ≈ 33%
  })
})

// ── byStage grouping ──────────────────────────────────────────────────────────

describe('byStage grouping', () => {
  const byStage = getByStage(initial.items)

  it('produces exactly 4 stages', () => {
    expect(byStage).toHaveLength(4)
  })

  it('stage 0 — Research and Discovery — contains 17 Research items', () => {
    expect(byStage[0]).toHaveLength(17)
    expect(byStage[0].every(x => x.kind === 'Research')).toBe(true)
  })

  it('stage 0 items all have phase 0, 1, or 2', () => {
    expect(byStage[0].every(x => [0, 1, 2].includes(+x.phase))).toBe(true)
  })

  it('stage 1 — Engineering Playbook — contains 9 Learning chapters (phase 3)', () => {
    expect(byStage[1]).toHaveLength(9)
    expect(byStage[1].every(x => x.kind === 'Learning' && x.phase === '3')).toBe(true)
  })

  it('stage 2 — Context and Memory Engineering — contains 7 Learning chapters (phase 4)', () => {
    expect(byStage[2]).toHaveLength(7)
    expect(byStage[2].every(x => x.kind === 'Learning' && x.phase === '4')).toBe(true)
  })

  it('stage 3 — AI Development Infrastructure — contains 4 Learning chapters (phase 5)', () => {
    expect(byStage[3]).toHaveLength(4)
    expect(byStage[3].every(x => x.kind === 'Learning' && x.phase === '5')).toBe(true)
  })

  it('total items across all stages equals 37 (17 Research + 20 Learning)', () => {
    const total = byStage.reduce((sum, g) => sum + g.length, 0)
    expect(total).toBe(37)
  })

  it('no item appears in more than one stage', () => {
    const ids = byStage.flatMap(g => g.map(x => x.id))
    expect(new Set(ids).size).toBe(ids.length)
  })
})

// ── next task selection ───────────────────────────────────────────────────────

describe('getNext()', () => {
  it('returns R01 from initial data (first non-done Research item)', () => {
    const next = getNext(initial.items)
    expect(next?.id).toBe('R01')
    expect(next?.kind).toBe('Research')
  })

  it('returns undefined when all base items are Completed', () => {
    const items = initial.items.map(x =>
      x.kind === 'Research' || x.kind === 'Learning'
        ? { ...x, status: 'Completed' }
        : x
    )
    expect(getNext(items)).toBeUndefined()
  })

  it('skips Blocked items', () => {
    const items = initial.items.map(x =>
      x.id === 'R01' ? { ...x, status: 'Blocked' } : x
    )
    const next = getNext(items)
    expect(next?.id).not.toBe('R01')
  })

  it('prefers an In Progress Task over a Not Started base item', () => {
    const task: Item = {
      id: 'TSK-001', kind: 'Task', name: 'Active task',
      parent: 'R01', status: 'In Progress', Dependencies: '',
    }
    expect(getNext([...initial.items, task])?.id).toBe('TSK-001')
  })

  it('skips Task with incomplete dependency', () => {
    const blocker: Item = {
      id: 'TSK-DEP', kind: 'Task', name: 'Blocker',
      parent: 'R01', status: 'Not Started', Dependencies: '',
    }
    const task: Item = {
      id: 'TSK-001', kind: 'Task', name: 'Dependent task',
      parent: 'R01', status: 'Not Started', Dependencies: 'TSK-DEP',
    }
    // TSK-DEP is Not Started, so TSK-001 should be skipped → falls through to R01
    const next = getNext([...initial.items, blocker, task])
    expect(next?.id).toBe('TSK-DEP')
  })
})

// ── current stage index ───────────────────────────────────────────────────────

describe('current stage index', () => {
  it('is 0 for initial data', () => {
    const byStage = getByStage(initial.items)
    const idx = byStage.findIndex(a => a.some(x => !done(x)))
    expect(idx).toBe(0)
  })

  it('advances to 1 when all Research items are Completed', () => {
    const items = initial.items.map(x =>
      x.kind === 'Research' ? { ...x, status: 'Completed' } : x
    )
    const idx = getByStage(items).findIndex(a => a.some(x => !done(x)))
    expect(idx).toBe(1)
  })

  it('is -1 (all done) when every item is Completed', () => {
    const items = initial.items.map(x => ({ ...x, status: 'Completed' }))
    const idx = getByStage(items).findIndex(a => a.some(x => !done(x)))
    expect(idx).toBe(-1)
  })
})

describe('current milestone', () => {
  it('shows first milestone for initial data', () => {
    const byStage = getByStage(initial.items)
    const idx = byStage.findIndex(a => a.some(x => !done(x)))
    expect(milestones[idx]).toBe(
      'Complete comparative research and approve the Engineering Playbook architecture.'
    )
  })

  it('shows second milestone when stage 0 is complete', () => {
    const items = initial.items.map(x =>
      x.kind === 'Research' ? { ...x, status: 'Completed' } : x
    )
    const idx = getByStage(items).findIndex(a => a.some(x => !done(x)))
    expect(milestones[idx]).toBe('Engineering Playbook v1.0')
  })
})

// ── Search — matches() ────────────────────────────────────────────────────────

describe('matches()', () => {
  const r01 = initial.items.find(x => x.id === 'R01')!

  it('matches by exact ID', () => {
    expect(matches(r01, 'R01')).toBe(true)
  })

  it('matches by partial name', () => {
    expect(matches(r01, 'Agentic')).toBe(true)
  })

  it('is case-insensitive', () => {
    expect(matches(r01, 'gsa')).toBe(true)
    expect(matches(r01, 'GSA')).toBe(true)
    expect(matches(r01, 'aGEnTIc')).toBe(true)
  })

  it('matches by source URL fragment', () => {
    expect(matches(r01, 'github.com')).toBe(true)
  })

  it('matches by status', () => {
    expect(matches(r01, 'Not Started')).toBe(true)
  })

  it('returns false for non-matching query', () => {
    expect(matches(r01, 'zzznomatch')).toBe(false)
  })

  it('empty query matches every item', () => {
    expect(initial.items.every(x => matches(x, ''))).toBe(true)
  })

  it('searching "R01" returns exactly R01', () => {
    const results = initial.items.filter(x => matches(x, 'R01'))
    expect(results.some(x => x.id === 'R01')).toBe(true)
  })

  it('no items match an impossible query', () => {
    expect(initial.items.filter(x => matches(x, 'zzznomatch'))).toHaveLength(0)
  })

  it('"github.com" matches all Repository-type Research items', () => {
    const repos = initial.items.filter(x => x.kind === 'Research' && x.Type === 'Repository')
    expect(repos.every(x => matches(x, 'github.com'))).toBe(true)
  })

  it('"Supplementary" matches all supplementary items', () => {
    const supps = initial.items.filter(x => x.Type === 'Supplementary')
    expect(supps.length).toBeGreaterThan(0)
    expect(supps.every(x => matches(x, 'Supplementary'))).toBe(true)
  })
})
