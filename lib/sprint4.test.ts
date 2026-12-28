import { describe, it, expect } from 'vitest'
import {
  initial, statuses, kinds, validate, done, approved, links,
  type Item, type State,
} from './model'

// ── Helpers mirrored from providers.tsx ──────────────────────────────────────

function generateId(kind: string, currentItems: Item[]): string {
  const prefix: Record<string, string> = {
    Task: 'TK-', Finding: 'FN-', Decision: 'DC-', Handoff: 'HO-',
  }
  const p = prefix[kind] ?? kind.slice(0, 2).toUpperCase() + '-'
  const nums = currentItems
    .filter(x => x.id.startsWith(p))
    .map(x => parseInt(x.id.slice(p.length)))
    .filter(n => !isNaN(n))
  const max = nums.length ? Math.max(...nums) : 0
  return p + String(max + 1).padStart(2, '0')
}

// ── Helpers for building test state ──────────────────────────────────────────

function makeItem(overrides: Partial<Item> & { id: string; kind: string }): Item {
  return {
    name: 'Test item',
    status: statuses(overrides.kind)[0],
    ...overrides,
  }
}

function validState(): State {
  return {
    project: { ...initial.project },
    items: initial.items.map(x => ({ ...x })),
    logs: [],
  }
}

// ── generateId() ──────────────────────────────────────────────────────────────

describe('generateId() — Task', () => {
  it('generates TK-01 when no Tasks exist', () => {
    expect(generateId('Task', [])).toBe('TK-01')
  })

  it('generates TK-02 after TK-01', () => {
    const items: Item[] = [makeItem({ id: 'TK-01', kind: 'Task' })]
    expect(generateId('Task', items)).toBe('TK-02')
  })

  it('fills gap after non-sequential IDs', () => {
    const items: Item[] = [
      makeItem({ id: 'TK-01', kind: 'Task' }),
      makeItem({ id: 'TK-05', kind: 'Task' }),
    ]
    expect(generateId('Task', items)).toBe('TK-06')
  })

  it('zero-pads single-digit numbers', () => {
    expect(generateId('Task', [])).toMatch(/^TK-\d{2}$/)
  })

  it('does not collide with existing IDs', () => {
    const items: Item[] = Array.from({ length: 10 }, (_, i) =>
      makeItem({ id: `TK-${String(i + 1).padStart(2, '0')}`, kind: 'Task' })
    )
    const next = generateId('Task', items)
    expect(items.some(x => x.id === next)).toBe(false)
  })
})

describe('generateId() — other kinds', () => {
  it('uses FN- prefix for Finding', () => {
    expect(generateId('Finding', [])).toBe('FN-01')
  })

  it('uses DC- prefix for Decision', () => {
    expect(generateId('Decision', [])).toBe('DC-01')
  })

  it('uses HO- prefix for Handoff', () => {
    expect(generateId('Handoff', [])).toBe('HO-01')
  })

  it('only counts items matching the same prefix', () => {
    // TK-01 should not affect Finding counter
    const items: Item[] = [makeItem({ id: 'TK-01', kind: 'Task' })]
    expect(generateId('Finding', items)).toBe('FN-01')
  })

  it('Finding counter increments independently of Task counter', () => {
    const items: Item[] = [
      makeItem({ id: 'TK-01', kind: 'Task' }),
      makeItem({ id: 'FN-01', kind: 'Finding', status: 'Adopt' }),
      makeItem({ id: 'FN-02', kind: 'Finding', status: 'Adopt' }),
    ]
    expect(generateId('Finding', items)).toBe('FN-03')
    expect(generateId('Task', items)).toBe('TK-02')
  })
})

// ── statuses(kind) ────────────────────────────────────────────────────────────

describe('statuses() — kind-specific status lists', () => {
  it('Decision uses [Proposed, Accepted, Rejected, Superseded]', () => {
    expect(statuses('Decision')).toEqual(['Proposed', 'Accepted', 'Rejected', 'Superseded'])
  })

  it('Handoff uses [Recorded, Reviewed]', () => {
    expect(statuses('Handoff')).toEqual(['Recorded', 'Reviewed'])
  })

  it('Finding uses [Further Research Required, Adopt, Adapt, Reject]', () => {
    expect(statuses('Finding')).toEqual(['Further Research Required', 'Adopt', 'Adapt', 'Reject'])
  })

  it('Deliverable has 6 statuses including Approved and Changes Requested', () => {
    const s = statuses('Deliverable')
    expect(s).toContain('Approved')
    expect(s).toContain('Changes Requested')
    expect(s).toHaveLength(6)
  })

  it('Task uses standard 6-item list', () => {
    expect(statuses('Task')).toEqual(['Not Started', 'In Progress', 'Blocked', 'In Review', 'Verified', 'Completed'])
  })

  it('Research and Learning use same standard list', () => {
    expect(statuses('Research')).toEqual(statuses('Learning'))
  })

  it('first status of each kind is the default (new item) state', () => {
    expect(statuses('Task')[0]).toBe('Not Started')
    expect(statuses('Decision')[0]).toBe('Proposed')
    expect(statuses('Finding')[0]).toBe('Further Research Required')
    expect(statuses('Handoff')[0]).toBe('Recorded')
    expect(statuses('Deliverable')[0]).toBe('Not Started')
  })

  it('no kind produces an empty status list', () => {
    for (const k of kinds) {
      expect(statuses(k).length).toBeGreaterThan(0)
    }
  })
})

// ── done() and approved() ─────────────────────────────────────────────────────

describe('done() and approved()', () => {
  it('done() is true only for Completed', () => {
    expect(done(makeItem({ id: 'x', kind: 'Task', status: 'Completed' }))).toBe(true)
    expect(done(makeItem({ id: 'x', kind: 'Task', status: 'Verified' }))).toBe(false)
    expect(done(makeItem({ id: 'x', kind: 'Task', status: 'In Progress' }))).toBe(false)
  })

  it('approved() is true for Verified and Approved', () => {
    expect(approved(makeItem({ id: 'x', kind: 'Deliverable', status: 'Verified' }))).toBe(true)
    expect(approved(makeItem({ id: 'x', kind: 'Deliverable', status: 'Approved' }))).toBe(true)
    expect(approved(makeItem({ id: 'x', kind: 'Deliverable', status: 'In Review' }))).toBe(false)
  })

  it('links() splits comma-separated IDs, filters empty strings', () => {
    expect(links('TK-01,TK-02')).toEqual(['TK-01', 'TK-02'])
    expect(links('')).toHaveLength(0)
    expect(links()).toHaveLength(0)
  })
})

// ── validate() — project-level rules ─────────────────────────────────────────

describe('validate() — project-level rules', () => {
  it('passes for initial state without modifications', () => {
    expect(() => validate(validState())).not.toThrow()
  })

  it('throws if project.id is not "Project"', () => {
    const s = validState()
    s.project.id = 'wrong'
    expect(() => validate(s)).toThrow()
  })

  it('throws if project.kind is set (must be falsy)', () => {
    const s = validState()
    s.project.kind = 'Research'
    expect(() => validate(s)).toThrow()
  })

  it('throws if project.name is missing or empty', () => {
    const s = validState()
    s.project.name = ''
    expect(() => validate(s)).toThrow()
  })

  it('throws if project.version is missing or empty', () => {
    const s = validState()
    s.project.version = ''
    expect(() => validate(s)).toThrow()
  })

  it('throws if logs entry has non-date time', () => {
    const s = validState()
    s.logs.push({ action: 'Created', time: 'not-a-date', before: s.items[0], after: s.items[0] })
    expect(() => validate(s)).toThrow()
  })
})

// ── validate() — item-level rules ────────────────────────────────────────────

describe('validate() — item IDs must be unique', () => {
  it('throws on duplicate item IDs', () => {
    const s = validState()
    s.items.push({ ...s.items[0] }) // duplicate of R01
    expect(() => validate(s)).toThrow()
  })

  it('passes when all IDs are unique', () => {
    const s = validState()
    s.items.push(makeItem({ id: 'TK-01', kind: 'Task' }))
    expect(() => validate(s)).not.toThrow()
  })
})

describe('validate() — roadmap integrity', () => {
  it('throws if a required roadmap item is missing', () => {
    const s = validState()
    s.items = s.items.filter(x => x.id !== 'R01')
    expect(() => validate(s)).toThrow(/R01/)
  })

  it('throws if a roadmap item has wrong kind', () => {
    const s = validState()
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = { ...s.items[idx], kind: 'Task' }
    expect(() => validate(s)).toThrow()
  })

  it('throws if a roadmap item has wrong phase', () => {
    const s = validState()
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = { ...s.items[idx], phase: '5' }
    expect(() => validate(s)).toThrow()
  })
})

describe('validate() — item field rules', () => {
  it('throws if item kind is not in kinds[]', () => {
    const s = validState()
    s.items.push({ id: 'XX-01', name: 'Bad kind', kind: 'Bogus', status: 'Not Started' })
    expect(() => validate(s)).toThrow()
  })

  it('throws if item status is not valid for its kind', () => {
    const s = validState()
    s.items.push({ id: 'TK-01', name: 'Bad status', kind: 'Task', status: 'Proposed' }) // Proposed is for Decision
    expect(() => validate(s)).toThrow()
  })

  it('throws if item name is empty', () => {
    const s = validState()
    s.items.push({ id: 'TK-01', name: '', kind: 'Task', status: 'Not Started' })
    expect(() => validate(s)).toThrow()
  })

  it('throws if Research item has invalid Depth', () => {
    const s = validState()
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = { ...s.items[idx], Depth: 'L4' } // only L1-L3 are valid
    expect(() => validate(s)).toThrow()
  })

  it('accepts valid Research Depth values L1, L2, L3', () => {
    for (const depth of ['L1', 'L2', 'L3']) {
      const s = validState()
      const idx = s.items.findIndex(x => x.id === 'R01')
      s.items[idx] = { ...s.items[idx], Depth: depth }
      expect(() => validate(s), `Depth ${depth} should be valid`).not.toThrow()
    }
  })
})

describe('validate() — URL validation', () => {
  it('throws if Source field is not a valid HTTP(S) URL', () => {
    const s = validState()
    s.items.push({ id: 'FN-01', name: 'Bad URL', kind: 'Finding', status: 'Adopt', Source: 'not-a-url' })
    expect(() => validate(s)).toThrow(/URL/)
  })

  it('accepts valid HTTPS URLs in Source', () => {
    const s = validState()
    s.items.push({ id: 'FN-01', name: 'Valid URL', kind: 'Finding', status: 'Adopt', Source: 'https://example.com/path' })
    expect(() => validate(s)).not.toThrow()
  })

  it('accepts valid HTTP URLs in Source', () => {
    const s = validState()
    s.items.push({ id: 'FN-01', name: 'HTTP', kind: 'Finding', status: 'Adopt', Source: 'http://example.com' })
    expect(() => validate(s)).not.toThrow()
  })

  it('throws for empty-ish URL that is non-empty string', () => {
    const s = validState()
    s.items.push({ id: 'DC-01', name: 'Bad', kind: 'Decision', status: 'Accepted', Source: 'javascript:alert(1)' })
    expect(() => validate(s)).toThrow(/URL/)
  })
})

describe('validate() — Deliverable Evidence', () => {
  it('throws when Verified Deliverable is missing Evidence', () => {
    const s = validState()
    s.items.push({
      id: 'DEL-999', name: 'No evidence', kind: 'Deliverable',
      status: 'Verified', Evidence: '',
    })
    expect(() => validate(s)).toThrow(/evidence/i)
  })

  it('passes when Verified Deliverable has Evidence', () => {
    const s = validState()
    s.items.push({
      id: 'DEL-999', name: 'Has evidence', kind: 'Deliverable',
      status: 'Verified', Evidence: 'PR #42 merged',
    })
    expect(() => validate(s)).not.toThrow()
  })

  it('passes when Approved Deliverable has no Evidence', () => {
    const s = validState()
    s.items.push({
      id: 'DEL-999', name: 'Approved, no evidence needed', kind: 'Deliverable',
      status: 'Approved',
    })
    expect(() => validate(s)).not.toThrow()
  })
})

describe('validate() — Task parent must be Research or Learning', () => {
  it('throws when Task parent points to a non-Research/Learning item', () => {
    const s = validState()
    s.items.push({ id: 'FN-01', name: 'Finding', kind: 'Finding', status: 'Adopt' })
    s.items.push({ id: 'TK-01', name: 'Bad parent task', kind: 'Task', status: 'Not Started', parent: 'FN-01' })
    expect(() => validate(s)).toThrow(/task assignment/i)
  })

  it('passes when Task parent is a Research item', () => {
    const s = validState()
    s.items.push({ id: 'TK-01', name: 'Linked task', kind: 'Task', status: 'Not Started', parent: 'R01' })
    expect(() => validate(s)).not.toThrow()
  })

  it('passes when Task has no parent', () => {
    const s = validState()
    s.items.push({ id: 'TK-01', name: 'Standalone task', kind: 'Task', status: 'Not Started' })
    expect(() => validate(s)).not.toThrow()
  })
})

describe('validate() — dependency rules', () => {
  it('throws on circular dependency', () => {
    const s = validState()
    s.items.push({ id: 'TK-01', name: 'A', kind: 'Task', status: 'Not Started', Dependencies: 'TK-02' })
    s.items.push({ id: 'TK-02', name: 'B', kind: 'Task', status: 'Not Started', Dependencies: 'TK-01' })
    expect(() => validate(s)).toThrow(/circular/i)
  })

  it('throws when dependency ID does not exist', () => {
    const s = validState()
    s.items.push({ id: 'TK-01', name: 'A', kind: 'Task', status: 'Not Started', Dependencies: 'TK-GHOST' })
    expect(() => validate(s)).toThrow()
  })

  it('throws when done Task has incomplete dependency', () => {
    const s = validState()
    s.items.push({
      id: 'TK-01', name: 'Dep', kind: 'Task', status: 'Not Started',
      Criteria: 'Goal', checked: 'Goal',
    })
    s.items.push({
      id: 'TK-02', name: 'Done early', kind: 'Task', status: 'Completed',
      Dependencies: 'TK-01', Criteria: 'Goal', checked: 'Goal',
    })
    expect(() => validate(s)).toThrow(/prerequisite/i)
  })
})

describe('validate() — start/completion date ordering', () => {
  it('throws when Start is after Completion', () => {
    const s = validState()
    s.items.push({
      id: 'TK-01', name: 'Date error', kind: 'Task', status: 'Not Started',
      Start: '2026-12-31', Completion: '2026-01-01',
    })
    expect(() => validate(s)).toThrow(/date/i)
  })

  it('passes when Start equals Completion', () => {
    const s = validState()
    s.items.push({
      id: 'TK-01', name: 'Same day', kind: 'Task', status: 'Not Started',
      Start: '2026-06-15', Completion: '2026-06-15',
    })
    expect(() => validate(s)).not.toThrow()
  })

  it('passes when Start is before Completion', () => {
    const s = validState()
    s.items.push({
      id: 'TK-01', name: 'Valid dates', kind: 'Task', status: 'Not Started',
      Start: '2026-01-01', Completion: '2026-12-31',
    })
    expect(() => validate(s)).not.toThrow()
  })
})

// ── validate() — Criteria and checked rules ───────────────────────────────────

describe('validate() — Criteria / checked rules for Task', () => {
  it('throws when completed Task has no Criteria', () => {
    const s = validState()
    s.items.push({
      id: 'TK-01', name: 'No criteria', kind: 'Task', status: 'Completed',
      // Criteria missing → should throw
    })
    expect(() => validate(s)).toThrow(/criteria/i)
  })

  it('throws when completed Task has unchecked Criteria', () => {
    const s = validState()
    s.items.push({
      id: 'TK-01', name: 'Partial criteria', kind: 'Task', status: 'Completed',
      Criteria: 'Goal A\nGoal B',
      checked: 'Goal A', // Goal B not checked
    })
    expect(() => validate(s)).toThrow(/criteria/i)
  })

  it('passes when completed Task has all Criteria checked', () => {
    const s = validState()
    s.items.push({
      id: 'TK-01', name: 'All good', kind: 'Task', status: 'Completed',
      Criteria: 'Goal A\nGoal B',
      checked: 'Goal A\nGoal B',
    })
    expect(() => validate(s)).not.toThrow()
  })

  it('passes when In Progress Task has no Criteria yet', () => {
    const s = validState()
    s.items.push({ id: 'TK-01', name: 'WIP', kind: 'Task', status: 'In Progress' })
    expect(() => validate(s)).not.toThrow()
  })
})

// ── validate() — unknown parent ───────────────────────────────────────────────

describe('validate() — unknown parent', () => {
  it('throws when parent does not exist and is not a Phase label', () => {
    const s = validState()
    s.items.push({ id: 'FN-01', name: 'Orphan', kind: 'Finding', status: 'Adopt', parent: 'GHOST-99' })
    expect(() => validate(s)).toThrow(/parent/i)
  })

  it('allows "Phase 1", "Phase 2", "Phase 3" as parent values', () => {
    for (const p of ['Phase 1', 'Phase 2', 'Phase 3']) {
      const s = validState()
      s.items.push({ id: 'DEL-999', name: 'Phase deliverable', kind: 'Deliverable', status: 'Not Started', parent: p })
      expect(() => validate(s), `parent="${p}" should be valid`).not.toThrow()
    }
  })
})

// ── Sprint 4b — editable fields configuration ─────────────────────────────────

describe('editableFields — panel coverage per kind', () => {
  // Mirror the editableFields constant from components/item-panel.tsx
  const editableFields: Record<string, string[]> = {
    Research:    ['Notes', 'Review', 'Blockers'],
    Learning:    ['Notes', 'Review', 'Blockers'],
    Task:        ['name', 'Objectives', 'Notes', 'Blockers', 'Questions', 'Criteria'],
    Finding:     ['name', 'Tags', 'Source', 'Notes'],
    Decision:    ['name', 'Notes', 'Source'],
    Deliverable: ['name', 'Notes', 'Evidence'],
    Handoff:     ['name', 'Completed', 'Findings', 'Decisions', 'Deliverables', 'Evidence', 'Remaining', 'Blockers', 'Next'],
  }

  it('every kind has at least one editable field', () => {
    for (const kind of kinds) {
      const fields = editableFields[kind] ?? ['name', 'Notes']
      expect(fields.length, `${kind} should have fields`).toBeGreaterThan(0)
    }
  })

  it('Task includes Criteria (required for completion)', () => {
    expect(editableFields.Task).toContain('Criteria')
  })

  it('Deliverable includes Evidence (required for Verified)', () => {
    expect(editableFields.Deliverable).toContain('Evidence')
  })

  it('Research and Learning are not editable by name (fixed roadmap)', () => {
    expect(editableFields.Research).not.toContain('name')
    expect(editableFields.Learning).not.toContain('name')
  })

  it('Task, Finding, Decision, Deliverable, Handoff are name-editable (user-created)', () => {
    for (const kind of ['Task', 'Finding', 'Decision', 'Deliverable', 'Handoff']) {
      expect(editableFields[kind], `${kind} should allow name edit`).toContain('name')
    }
  })

  it('Handoff covers all session-recording fields', () => {
    const required = ['Completed', 'Findings', 'Decisions', 'Deliverables', 'Evidence', 'Remaining', 'Blockers', 'Next']
    for (const f of required) {
      expect(editableFields.Handoff, `Handoff should include ${f}`).toContain(f)
    }
  })
})

// ── Sprint 4b — new item modal fields ────────────────────────────────────────

describe('newFields — modal fields per kind', () => {
  // Mirror the newFields constant from components/new-item-modal.tsx
  const newFields: Record<string, string[]> = {
    Task:        ['name', 'parent', 'Priority'],
    Finding:     ['name', 'parent', 'Tags'],
    Decision:    ['name'],
    Deliverable: ['name', 'parent'],
    Handoff:     ['name', 'parent'],
  }

  it('all creatable kinds have name as a field', () => {
    for (const fields of Object.values(newFields)) {
      expect(fields).toContain('name')
    }
  })

  it('Task supports parent assignment and Priority', () => {
    expect(newFields.Task).toContain('parent')
    expect(newFields.Task).toContain('Priority')
  })

  it('Finding supports parent assignment and Tags', () => {
    expect(newFields.Finding).toContain('parent')
    expect(newFields.Finding).toContain('Tags')
  })

  it('Decision is name-only (minimal)', () => {
    expect(newFields.Decision).toEqual(['name'])
  })
})
