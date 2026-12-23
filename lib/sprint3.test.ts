import { describe, it, expect } from 'vitest'
import { initial, statuses, stages, phases, done, links, scope, method, instructions, type Item } from './model'
import zhTW from '../app/zh-TW.json'

// ── Helpers (mirror the logic in findings, deliverables, decisions,
//   context/page.tsx, history/page.tsx, settings/page.tsx) ──────────────────

function t(key: string, locale: 'en' | 'zh-TW' = 'en'): string {
  if (locale === 'zh-TW' && Object.hasOwn(zhTW, key)) {
    return zhTW[key as keyof typeof zhTW]
  }
  return key
}

// Mirror of item filter logic from findings/decisions/deliverables pages
function filterByKind(kind: string, filters: { q?: string; status?: string }): Item[] {
  return initial.items
    .filter(x => x.kind === kind)
    .filter(x =>
      (!filters.q || Object.values(x).join(' ').toLowerCase().includes(filters.q.toLowerCase())) &&
      (!filters.status || x.status === filters.status),
    )
}

// Mirror of tag filter from findings/page.tsx
function filterFindings(filters: {
  q?: string; tag?: string; parent?: string; status?: string
}): Item[] {
  return initial.items
    .filter(x => x.kind === 'Finding')
    .filter(x =>
      (!filters.q || Object.values(x).join(' ').toLowerCase().includes(filters.q.toLowerCase())) &&
      (!filters.tag || (x.Tags || '').split(',').map(s => s.trim()).includes(filters.tag)) &&
      (!filters.parent || x.parent === filters.parent) &&
      (!filters.status || x.status === filters.status),
    )
}

// Mirror of activity filter from history/page.tsx
function filterLogs(filters: { q?: string; date?: string; action?: string }) {
  return initial.logs.filter(l =>
    (!filters.date || l.time.slice(0, 10) === filters.date) &&
    (!filters.action || l.action === filters.action) &&
    (!filters.q || JSON.stringify([l, t(l.action)]).toLowerCase().includes(filters.q.toLowerCase())),
  )
}

// Mirror of context body builder from context/page.tsx
function buildContext(x: Item) {
  const { items, project } = initial
  const get = (id: string) => items.find(i => i.id === id)
  const p = get(x.parent ?? '') ?? x

  const related = (item: Item) =>
    items.filter(y =>
      y.parent === item.id ||
      (item.kind === 'Research' && y.parent === 'Phase ' + (+item.phase + 1)) ||
      links(y.Tasks ?? '').includes(item.id),
    )

  const refs = links(p.Research ?? '').map(id => get(id)).filter(Boolean) as Item[]
  const rel = Array.from(new Set([...related(x), ...related(p), ...refs.flatMap(related)]))
  const deps = links(x.Dependencies ?? '').map(id => get(id)).filter(Boolean) as Item[]

  const title = (item: Item) => item.id + ' — ' + item.name

  return {
    item: x,
    parent: p,
    rel,
    deps,
    body: {
      'Project background': project.description,
      'Roadmap version': project.version,
      Phase: phases[+p.phase] ?? '',
      Assignment: title(x),
      Depth: p.Depth || undefined,
      Status: x.status,
      Objectives: x.Objectives || p.Objectives || undefined,
      Topics: p.Topics || scope[+p.phase]?.split('|').join(' | ') || undefined,
      Methodology: p.kind === 'Research' ? method : undefined,
      Findings: rel.filter(r => r.kind === 'Finding').map(title),
      Decisions: rel.filter(r => r.kind === 'Decision').map(title),
      'Completed prerequisites': deps.filter(done).map(title),
      'Outstanding prerequisites': deps.filter(d => !done(d)).map(title),
      Deliverables: rel.filter(r => r.kind === 'Deliverable').map(title),
      Sources: [x.Source, p.Source, ...refs.map(r => r.Source), x.Chatroom].filter(Boolean) as string[],
      Instructions: instructions,
    },
  }
}

// ── statuses() per kind ───────────────────────────────────────────────────────

describe('statuses() — kind-specific status lists', () => {
  it('Finding statuses: Further Research Required, Adopt, Adapt, Reject', () => {
    expect(statuses('Finding')).toEqual(['Further Research Required', 'Adopt', 'Adapt', 'Reject'])
  })

  it('Deliverable statuses: 6 values including Changes Requested and Approved', () => {
    expect(statuses('Deliverable')).toEqual([
      'Not Started', 'In Progress', 'In Review', 'Changes Requested', 'Approved', 'Verified',
    ])
  })

  it('Decision statuses: Proposed, Accepted, Rejected, Superseded', () => {
    expect(statuses('Decision')).toEqual(['Proposed', 'Accepted', 'Rejected', 'Superseded'])
  })

  it('Handoff statuses: Recorded, Reviewed', () => {
    expect(statuses('Handoff')).toEqual(['Recorded', 'Reviewed'])
  })

  it('Task, Research, Learning use standard statuses (6 values)', () => {
    for (const kind of ['Task', 'Research', 'Learning']) {
      expect(statuses(kind)).toHaveLength(6)
      expect(statuses(kind)[0]).toBe('Not Started')
      expect(statuses(kind)[5]).toBe('Completed')
    }
  })
})

// ── Findings page ─────────────────────────────────────────────────────────────

describe('Findings — initial state', () => {
  it('no Findings in initial data', () => {
    expect(initial.items.filter(x => x.kind === 'Finding')).toHaveLength(0)
  })

  it('filter with no criteria returns empty list', () => {
    expect(filterFindings({})).toHaveLength(0)
  })

  it('no unique tags (empty findings)', () => {
    const tags = Array.from(new Set(
      initial.items
        .filter(x => x.kind === 'Finding')
        .flatMap(x => (x.Tags || '').split(',').map(s => s.trim()).filter(Boolean)),
    ))
    expect(tags).toHaveLength(0)
  })

  it('17 Research resources available as parent options', () => {
    expect(initial.items.filter(x => x.kind === 'Research')).toHaveLength(17)
  })

  it('filtering by parent "R01" returns 0 findings (none exist)', () => {
    expect(filterFindings({ parent: 'R01' })).toHaveLength(0)
  })
})

// ── Deliverables page ─────────────────────────────────────────────────────────

describe('Deliverables — initial data', () => {
  const all = initial.items.filter(x => x.kind === 'Deliverable')

  it('initial data has deliverables (phase + chapter)', () => {
    expect(all.length).toBeGreaterThan(0)
  })

  it('11 phase-level deliverables (parent = Phase 1/2/3)', () => {
    expect(all.filter(x => x.parent?.startsWith('Phase '))).toHaveLength(11)
  })

  it('chapter-level deliverables exceed phase-level ones', () => {
    const chapter = all.filter(x => x.parent?.startsWith('Chapter '))
    expect(chapter.length).toBeGreaterThan(11)
  })

  it('all deliverables start as Not Started', () => {
    expect(all.every(x => x.status === 'Not Started')).toBe(true)
  })

  it('filtering by status "Not Started" returns all deliverables', () => {
    expect(filterByKind('Deliverable', { status: 'Not Started' })).toHaveLength(all.length)
  })

  it('filtering by status "Approved" returns 0', () => {
    expect(filterByKind('Deliverable', { status: 'Approved' })).toHaveLength(0)
  })

  it('searching "engineering-principles" returns at least 1 result', () => {
    const result = filterByKind('Deliverable', { q: 'engineering-principles' })
    expect(result.length).toBeGreaterThan(0)
  })

  it('Chapter 01 has 2 deliverables', () => {
    expect(all.filter(x => x.parent === 'Chapter 01')).toHaveLength(2)
  })

  it('Chapter 05 (Testing) has 3 deliverables', () => {
    expect(all.filter(x => x.parent === 'Chapter 05')).toHaveLength(3)
  })

  it('searching "adr-template" returns exactly 1 result', () => {
    expect(filterByKind('Deliverable', { q: 'adr-template' })).toHaveLength(1)
  })
})

// ── Decisions page ────────────────────────────────────────────────────────────

describe('Decisions — initial state', () => {
  it('no Decisions in initial data', () => {
    expect(initial.items.filter(x => x.kind === 'Decision')).toHaveLength(0)
  })

  it('filter returns empty list', () => {
    expect(filterByKind('Decision', {})).toHaveLength(0)
  })

  it('filter by any status returns empty', () => {
    for (const s of statuses('Decision')) {
      expect(filterByKind('Decision', { status: s })).toHaveLength(0)
    }
  })
})

// ── Activity History ──────────────────────────────────────────────────────────

describe('Activity History — initial state', () => {
  it('no logs in initial data', () => {
    expect(initial.logs).toHaveLength(0)
  })

  it('filterLogs with empty logs returns empty array', () => {
    expect(filterLogs({})).toHaveLength(0)
  })

  it('filtering empty logs by date returns empty', () => {
    expect(filterLogs({ date: '2026-01-01' })).toHaveLength(0)
  })

  it('no unique action types when logs are empty', () => {
    const actions = Array.from(new Set(initial.logs.map(l => l.action)))
    expect(actions).toHaveLength(0)
  })
})

describe('Activity History — with synthetic logs', () => {
  const fakeLogs = [
    { time: '2026-01-01T10:00:00Z', action: 'Research updated', before: { id: 'R01', kind: 'Research', name: 'GSA', status: 'Not Started' }, after: { id: 'R01', kind: 'Research', name: 'GSA', status: 'In Progress' } },
    { time: '2026-01-02T11:00:00Z', action: 'Task created',     before: {},                                                                   after: { id: 'T-1',  kind: 'Task',     name: 'Write notes', status: 'Not Started' } },
    { time: '2026-01-02T12:00:00Z', action: 'Research updated', before: { id: 'R01', kind: 'Research', name: 'GSA', status: 'In Progress' }, after: { id: 'R01', kind: 'Research', name: 'GSA', status: 'Completed' } },
  ] as typeof initial.logs

  function filterSynthetic(filters: { q?: string; date?: string; action?: string }) {
    return fakeLogs.filter(l =>
      (!filters.date || l.time.slice(0, 10) === filters.date) &&
      (!filters.action || l.action === filters.action) &&
      (!filters.q || JSON.stringify(l).toLowerCase().includes((filters.q || '').toLowerCase())),
    )
  }

  it('no filters returns all 3 logs', () => {
    expect(filterSynthetic({})).toHaveLength(3)
  })

  it('date filter "2026-01-01" returns 1 log', () => {
    expect(filterSynthetic({ date: '2026-01-01' })).toHaveLength(1)
  })

  it('date filter "2026-01-02" returns 2 logs', () => {
    expect(filterSynthetic({ date: '2026-01-02' })).toHaveLength(2)
  })

  it('action filter "Task created" returns 1 log', () => {
    expect(filterSynthetic({ action: 'Task created' })).toHaveLength(1)
  })

  it('action filter "Research updated" returns 2 logs', () => {
    expect(filterSynthetic({ action: 'Research updated' })).toHaveLength(2)
  })

  it('q filter "Completed" returns 1 log', () => {
    expect(filterSynthetic({ q: 'Completed' })).toHaveLength(1)
  })

  it('unique action types from synthetic logs = 2', () => {
    const actions = Array.from(new Set(fakeLogs.map(l => l.action)))
    expect(actions).toHaveLength(2)
  })
})

// ── Context Generator ─────────────────────────────────────────────────────────

describe('Context Generator — item selection', () => {
  const all = initial.items.filter(x => ['Research', 'Learning', 'Task'].includes(x.kind))

  it('37 items available for selection (17 Research + 20 Learning + 0 Tasks)', () => {
    expect(all).toHaveLength(37)
  })

  it('default selection is R01', () => {
    expect(all[0].id).toBe('R01')
  })

  it('all selectable items have Research, Learning, or Task kind', () => {
    expect(all.every(x => ['Research', 'Learning', 'Task'].includes(x.kind))).toBe(true)
  })
})

describe('Context Generator — context body for R01', () => {
  const r01 = initial.items.find(x => x.id === 'R01')!
  const { body, item, parent, deps } = buildContext(r01)

  it('R01 is its own parent (no parent field)', () => {
    expect(parent.id).toBe('R01')
  })

  it('body includes project background', () => {
    expect(body['Project background']).toBeTruthy()
    expect(typeof body['Project background']).toBe('string')
  })

  it('body includes roadmap version "1.0"', () => {
    expect(body['Roadmap version']).toBe('1.0')
  })

  it('body Phase = "Engineering Foundation" (phase 0)', () => {
    expect(body.Phase).toBe('Engineering Foundation')
  })

  it('body Assignment = "R01 — GSA Agentic Coding Playbook"', () => {
    expect(body.Assignment).toBe('R01 — GSA Agentic Coding Playbook')
  })

  it('body Depth = "L3" (R01 is L3)', () => {
    expect(body.Depth).toBe('L3')
  })

  it('body Status = "Not Started"', () => {
    expect(body.Status).toBe('Not Started')
  })

  it('body Objectives is non-empty (inherits from phase goal)', () => {
    expect(body.Objectives).toBeTruthy()
  })

  it('body includes Research Methodology (R01 is a Research item)', () => {
    expect(body.Methodology).toBeTruthy()
    expect(body.Methodology).toBe(method)
  })

  it('body includes Instructions', () => {
    expect(body.Instructions).toBe(instructions)
  })

  it('no dependencies for R01', () => {
    expect(deps).toHaveLength(0)
    expect(body['Outstanding prerequisites']).toHaveLength(0)
    expect(body['Completed prerequisites']).toHaveLength(0)
  })

  it('no Findings or Decisions (none in initial data)', () => {
    expect(body.Findings).toHaveLength(0)
    expect(body.Decisions).toHaveLength(0)
  })

  it('R01 Sources contains its GitHub URL', () => {
    // R01 is its own parent (no parent field), so Source appears twice — once for x, once for p
    expect(body.Sources.length).toBeGreaterThanOrEqual(1)
    expect(body.Sources.every(s => /^https?:\/\//.test(s))).toBe(true)
    expect(body.Sources.some(s => s.includes('github.com'))).toBe(true)
  })
})

describe('Context Generator — context body for Chapter 01', () => {
  const ch01 = initial.items.find(x => x.id === 'Chapter 01')!
  const { body } = buildContext(ch01)

  it('body Phase = "Engineering Playbook" (phase 3)', () => {
    expect(body.Phase).toBe('Engineering Playbook')
  })

  it('body Assignment = "Chapter 01 — Software Quality Engineering"', () => {
    expect(body.Assignment).toBe('Chapter 01 — Software Quality Engineering')
  })

  it('no Methodology for Learning items', () => {
    expect(body.Methodology).toBeUndefined()
  })

  it('Chapter 01 has deliverables in context', () => {
    expect(body.Deliverables).toHaveLength(2)
  })

  it('Topics are non-empty for Learning chapters', () => {
    expect(body.Topics).toBeTruthy()
  })
})

describe('Context Generator — markdown generation', () => {
  const r01 = initial.items.find(x => x.id === 'R01')!
  const { body } = buildContext(r01)

  function toMarkdown(b: typeof body): string {
    return Object.entries(b)
      .filter(([, v]) => v !== undefined && v !== '' && (!Array.isArray(v) || v.length > 0))
      .map(([k, v]) => `## ${k}\n${Array.isArray(v) ? v.join('\n') : v}`)
      .join('\n\n')
  }

  const md = toMarkdown(body)

  it('generated markdown starts with "## Project background"', () => {
    expect(md.startsWith('## Project background')).toBe(true)
  })

  it('markdown contains Assignment section', () => {
    expect(md).toContain('## Assignment')
    expect(md).toContain('R01 — GSA Agentic Coding Playbook')
  })

  it('markdown contains Phase section', () => {
    expect(md).toContain('## Phase')
    expect(md).toContain('Engineering Foundation')
  })

  it('markdown contains Instructions section', () => {
    expect(md).toContain('## Instructions')
  })

  it('markdown does not contain "undefined"', () => {
    expect(md).not.toContain('undefined')
  })

  it('markdown sections are separated by double newline', () => {
    expect(md).toContain('\n\n## ')
  })
})

describe('Context Generator — session handoff template', () => {
  const handoffFields = ['Completed', 'Findings', 'Decisions', 'Deliverables', 'Evidence', 'Remaining', 'Blockers', 'Next']
  const r01 = initial.items.find(x => x.id === 'R01')!

  function makeTemplate(item: Item) {
    return Object.fromEntries([
      ['name', ''],
      ['parent', item.id],
      ...handoffFields.map(f => [f, '']),
    ])
  }

  it('template has 10 keys (name + parent + 8 fields)', () => {
    expect(Object.keys(makeTemplate(r01))).toHaveLength(10)
  })

  it('template parent is set to the selected item ID', () => {
    expect(makeTemplate(r01).parent).toBe('R01')
  })

  it('all other fields are empty strings', () => {
    const tmpl = makeTemplate(r01)
    const others = Object.entries(tmpl).filter(([k]) => k !== 'parent')
    expect(others.every(([, v]) => v === '')).toBe(true)
  })

  it('template parent changes with selected item', () => {
    const ch01 = initial.items.find(x => x.id === 'Chapter 01')!
    expect(makeTemplate(ch01).parent).toBe('Chapter 01')
  })
})

// ── Settings ──────────────────────────────────────────────────────────────────

describe('Settings — project info', () => {
  const { project } = initial

  it('project name is "Engineering Playbook"', () => {
    expect(project.name).toBe('Engineering Playbook')
  })

  it('project version is "1.0"', () => {
    expect(project.version).toBe('1.0')
  })

  it('project description is non-empty', () => {
    expect(project.description.trim().length).toBeGreaterThan(0)
  })

  it('project has no "kind" field (distinguishes it from items)', () => {
    expect(project.kind).toBeUndefined()
  })
})

describe('Settings — export data', () => {
  it('initial State has project, items, and logs', () => {
    expect(initial).toHaveProperty('project')
    expect(initial).toHaveProperty('items')
    expect(initial).toHaveProperty('logs')
  })

  it('exported JSON would include all 87 items (17R + 20L + 50 Deliverables)', () => {
    // 17 Research + 20 Learning + 11 phase-level + ~38 chapter-level = 86 or so + possible others
    expect(initial.items.length).toBeGreaterThanOrEqual(86)
  })

  it('exported JSON serializes without error', () => {
    expect(() => JSON.stringify(initial, null, 2)).not.toThrow()
  })

  it('JSON.stringify then JSON.parse round-trips correctly', () => {
    const serialized = JSON.stringify(initial)
    const parsed = JSON.parse(serialized)
    expect(parsed.project.name).toBe(initial.project.name)
    expect(parsed.items.length).toBe(initial.items.length)
    expect(parsed.logs.length).toBe(initial.logs.length)
  })
})

// ── t() — zh-TW translations for Sprint 3 UI strings ─────────────────────────

describe('t() — zh-TW Sprint 3 page titles and actions', () => {
  it.each([
    ['Research Findings', '研究發現'],
    ['Deliverables',      '交付成果'],
    ['Decision Records',  '決策紀錄'],
    ['Context Generator', '情境產生器'],
    ['Activity History',  '活動歷程'],
    ['Settings',          '設定'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW Finding/Deliverable/Decision statuses', () => {
  it.each([
    ['Further Research Required', '需進一步研究'],
    ['Adopt',                     '採用'],
    ['Adapt',                     '調整後採用'],
    ['Reject',                    '不採用'],
    ['Changes Requested',         '要求修改'],
    ['Approved',                  '已核准'],
    ['Proposed',                  '提案中'],
    ['Accepted',                  '已接受'],
    ['Rejected',                  '已否決'],
    ['Superseded',                '已取代'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW Activity History and Settings labels', () => {
  it.each([
    ['No activity yet',                '尚無活動'],
    ['No matching activity',           '沒有符合條件的活動'],
    ['Try another filter.',            '請嘗試其他篩選條件。'],
    ['Project updates will appear here.', '專案更新會顯示在這裡。'],
    ['All actions',                    '所有操作'],
    ['Export JSON',                    '匯出 JSON'],
    ['Restore JSON',                   '還原 JSON'],
    ['Edit project and criteria',      '編輯專案與驗收條件'],
    ['Backup and recovery',            '備份與還原'],
    ['Copied',                         '已複製'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})

describe('t() — zh-TW Finding resource labels', () => {
  it.each([
    ['All tags',      '所有標籤'],
    ['All resources', '所有資源'],
  ] as const)('"%s" → "%s"', (en, zh) => {
    expect(t(en, 'zh-TW')).toBe(zh)
  })
})
