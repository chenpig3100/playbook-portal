import { describe, it, expect } from 'vitest'
import {
  initial,
  kinds,
  stages,
  phases,
  milestones,
  standard,
  statuses,
  nextStatuses,
  done,
  approved,
  lines,
  links,
  validate,
  type Item,
  type State,
} from './model'

// ---------------------------------------------------------------------------
// Utility functions
// ---------------------------------------------------------------------------

describe('lines', () => {
  it('splits on newlines and trims', () => {
    expect(lines('a\n b \nc')).toEqual(['a', 'b', 'c'])
  })
  it('filters empty lines', () => {
    expect(lines('a\n\nb')).toEqual(['a', 'b'])
  })
  it('returns empty array for empty string', () => {
    expect(lines('')).toEqual([])
  })
  it('returns empty array when called with no argument', () => {
    expect(lines()).toEqual([])
  })
})

describe('links', () => {
  it('splits on commas', () => {
    expect(links('R01,R02,R03')).toEqual(['R01', 'R02', 'R03'])
  })
  it('filters empty segments', () => {
    expect(links('')).toEqual([])
  })
  it('returns empty array when called with no argument', () => {
    expect(links()).toEqual([])
  })
})

describe('done', () => {
  it('returns true only for Completed status', () => {
    expect(done({ status: 'Completed' })).toBe(true)
    expect(done({ status: 'Verified' })).toBe(false)
    expect(done({ status: 'In Progress' })).toBe(false)
  })
})

describe('approved', () => {
  it('returns true for Verified and Approved', () => {
    expect(approved({ status: 'Verified' })).toBe(true)
    expect(approved({ status: 'Approved' })).toBe(true)
    expect(approved({ status: 'Completed' })).toBe(false)
    expect(approved({ status: 'In Progress' })).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// statuses
// ---------------------------------------------------------------------------

describe('statuses', () => {
  it('Decision uses its own set', () => {
    expect(statuses('Decision')).toEqual(['Proposed', 'Accepted', 'Rejected', 'Superseded'])
  })
  it('Handoff uses its own set', () => {
    expect(statuses('Handoff')).toEqual(['Recorded', 'Reviewed'])
  })
  it('Finding uses its own set', () => {
    expect(statuses('Finding')).toEqual([
      'Further Research Required',
      'Adopt',
      'Adapt',
      'Reject',
    ])
  })
  it('Deliverable uses its own set', () => {
    expect(statuses('Deliverable')).toEqual([
      'Not Started',
      'In Progress',
      'In Review',
      'Changes Requested',
      'Approved',
      'Verified',
    ])
  })
  it('Research, Learning, Task use standard statuses', () => {
    expect(statuses('Research')).toBe(standard)
    expect(statuses('Learning')).toBe(standard)
    expect(statuses('Task')).toBe(standard)
  })
})

// ---------------------------------------------------------------------------
// nextStatuses (Task state machine)
// ---------------------------------------------------------------------------

describe('nextStatuses for Task', () => {
  const task = (status: string): Item => ({ kind: 'Task', status })

  it('Not Started → In Progress, Blocked', () => {
    expect(nextStatuses(task('Not Started'))).toEqual(['Not Started', 'In Progress', 'Blocked'])
  })
  it('In Progress → Blocked, In Review', () => {
    expect(nextStatuses(task('In Progress'))).toEqual(['In Progress', 'Blocked', 'In Review'])
  })
  it('Blocked → In Progress', () => {
    expect(nextStatuses(task('Blocked'))).toEqual(['Blocked', 'In Progress'])
  })
  it('In Review → In Progress, Verified', () => {
    expect(nextStatuses(task('In Review'))).toEqual(['In Review', 'In Progress', 'Verified'])
  })
  it('Verified → In Progress, Completed', () => {
    expect(nextStatuses(task('Verified'))).toEqual(['Verified', 'In Progress', 'Completed'])
  })
  it('Completed → In Progress', () => {
    expect(nextStatuses(task('Completed'))).toEqual(['Completed', 'In Progress'])
  })
})

describe('nextStatuses for non-Task', () => {
  it('returns all statuses for the kind', () => {
    const r: Item = { kind: 'Research', status: 'Not Started' }
    expect(nextStatuses(r)).toEqual(standard)
  })
})

// ---------------------------------------------------------------------------
// initial data shape
// ---------------------------------------------------------------------------

describe('initial state', () => {
  it('project has required fields', () => {
    expect(initial.project.id).toBe('Project')
    expect(initial.project.name).toBe('Engineering Playbook')
    expect(initial.project.version).toBe('1.0')
    expect(initial.project.kind).toBeUndefined()
  })

  it('logs start empty', () => {
    expect(initial.logs).toEqual([])
  })

  it('contains 17 Research items (R01–R12 + D01–D05)', () => {
    const research = initial.items.filter((x) => x.kind === 'Research')
    expect(research).toHaveLength(17)
  })

  it('contains 20 Learning chapters', () => {
    const chapters = initial.items.filter((x) => x.kind === 'Learning')
    expect(chapters).toHaveLength(20)
  })

  it('all Research items start as Not Started', () => {
    const research = initial.items.filter((x) => x.kind === 'Research')
    expect(research.every((x) => x.status === 'Not Started')).toBe(true)
  })

  it('all Learning items start as Not Started', () => {
    const chapters = initial.items.filter((x) => x.kind === 'Learning')
    expect(chapters.every((x) => x.status === 'Not Started')).toBe(true)
  })

  it('R01 is the first research item with correct source', () => {
    const r01 = initial.items.find((x) => x.id === 'R01')
    expect(r01?.name).toBe('GSA Agentic Coding Playbook')
    expect(r01?.Depth).toBe('L3')
    expect(r01?.Source).toBe('https://github.com/GSA-TTS/agentic-coding-playbook')
    expect(r01?.phase).toBe('0')
  })

  it('D01 is a supplementary resource with no depth', () => {
    const d01 = initial.items.find((x) => x.id === 'D01')
    expect(d01?.Type).toBe('Supplementary')
    expect(d01?.Depth).toBe('')
    expect(d01?.Source).toBe('https://playbook.agentskit.io/')
  })

  it('R10 is in phase 2 (Context and Memory Engineering research)', () => {
    const r10 = initial.items.find((x) => x.id === 'R10')
    expect(r10?.phase).toBe('2')
  })

  it('Chapter 01 is in phase 3 (Engineering Playbook learning)', () => {
    const ch01 = initial.items.find((x) => x.id === 'Chapter 01')
    expect(ch01?.name).toBe('Software Quality Engineering')
    expect(ch01?.phase).toBe('3')
  })

  it('Chapter 10 is in phase 4 (Context and Memory Engineering learning)', () => {
    const ch10 = initial.items.find((x) => x.id === 'Chapter 10')
    expect(ch10?.phase).toBe('4')
  })

  it('Chapter 17 is in phase 5 (AI Infrastructure learning)', () => {
    const ch17 = initial.items.find((x) => x.id === 'Chapter 17')
    expect(ch17?.phase).toBe('5')
  })

  it('all item IDs are unique', () => {
    const ids = initial.items.map((x) => x.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('phase deliverables exist for each research phase', () => {
    for (let i = 1; i <= 3; i++) {
      const dels = initial.items.filter(
        (x) => x.kind === 'Deliverable' && x.parent === `Phase ${i}`
      )
      expect(dels.length).toBeGreaterThan(0)
    }
  })

  it('each Learning chapter has at least one Deliverable', () => {
    const chapters = initial.items.filter((x) => x.kind === 'Learning')
    for (const ch of chapters) {
      const dels = initial.items.filter(
        (x) => x.kind === 'Deliverable' && x.parent === ch.id
      )
      expect(dels.length, `${ch.id} has no deliverables`).toBeGreaterThan(0)
    }
  })

  it('stages, phases, milestones have expected lengths', () => {
    expect(stages).toHaveLength(4)
    expect(phases).toHaveLength(6)
    expect(milestones).toHaveLength(4)
  })
})

// ---------------------------------------------------------------------------
// validate — valid data
// ---------------------------------------------------------------------------

describe('validate — accepts valid data', () => {
  it('accepts the unmodified initial state', () => {
    expect(() => validate(initial)).not.toThrow()
  })

  it('accepts a task added to a Research item', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'TSK-001',
          kind: 'Task',
          name: 'Read the repository README',
          parent: 'R01',
          status: 'Not Started',
          Priority: 'Medium',
          Criteria: '',
          checked: '',
        },
      ],
    }
    expect(() => validate(state)).not.toThrow()
  })

  it('accepts a Finding linked to a Research item', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'FND-001',
          kind: 'Finding',
          name: 'GSA uses AGENTS.md for agent instructions',
          parent: 'R01',
          status: 'Adopt',
        },
      ],
    }
    expect(() => validate(state)).not.toThrow()
  })

  it('accepts a Decision record', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'DEC-001',
          kind: 'Decision',
          name: 'Use Next.js App Router',
          status: 'Accepted',
        },
      ],
    }
    expect(() => validate(state)).not.toThrow()
  })

  it('accepts an activity log entry', () => {
    const state: State = {
      ...initial,
      logs: [
        {
          time: new Date().toISOString(),
          action: 'Research updated',
          before: { id: 'R01', status: 'Not Started' },
          after: { id: 'R01', status: 'In Progress' },
        },
      ],
    }
    expect(() => validate(state)).not.toThrow()
  })
})

// ---------------------------------------------------------------------------
// validate — invalid data
// ---------------------------------------------------------------------------

describe('validate — rejects invalid data', () => {
  it('rejects when project.id is not "Project"', () => {
    const state = { ...initial, project: { ...initial.project, id: 'wrong' } }
    expect(() => validate(state)).toThrow('Invalid project or activity history')
  })

  it('rejects when project has a kind field', () => {
    const state = { ...initial, project: { ...initial.project, kind: 'Project' } }
    expect(() => validate(state)).toThrow('Invalid project or activity history')
  })

  it('rejects when project name is empty', () => {
    const state = { ...initial, project: { ...initial.project, name: '' } }
    expect(() => validate(state)).toThrow('Invalid project or activity history')
  })

  it('rejects duplicate item IDs', () => {
    const dup = { ...initial.items[0] }
    const state: State = { ...initial, items: [...initial.items, dup] }
    expect(() => validate(state)).toThrow('Invalid project or activity history')
  })

  it('rejects a modified roadmap Research item (phase changed)', () => {
    const items = initial.items.map((x) =>
      x.id === 'R01' ? { ...x, phase: '99' } : x
    )
    expect(() => validate({ ...initial, items })).toThrow(
      'Missing or inconsistent roadmap entry R01'
    )
  })

  it('rejects a missing roadmap item', () => {
    const items = initial.items.filter((x) => x.id !== 'R01')
    expect(() => validate({ ...initial, items })).toThrow(
      'Missing or inconsistent roadmap entry R01'
    )
  })

  it('rejects an item with unknown kind', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        { id: 'X-001', kind: 'Unknown', name: 'test', status: 'Not Started' },
      ],
    }
    expect(() => validate(state)).toThrow('Invalid record or missing title')
  })

  it('rejects an item with empty name', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        { id: 'TSK-001', kind: 'Task', name: '', status: 'Not Started' },
      ],
    }
    expect(() => validate(state)).toThrow('Invalid record or missing title')
  })

  it('rejects an item with invalid status for its kind', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        { id: 'DEC-001', kind: 'Decision', name: 'A decision', status: 'Completed' },
      ],
    }
    expect(() => validate(state)).toThrow('Invalid record or missing title')
  })

  it('rejects Research item with invalid Depth', () => {
    const items = initial.items.map((x) =>
      x.id === 'R01' ? { ...x, Depth: 'L4' } : x
    )
    expect(() => validate({ ...initial, items })).toThrow('Invalid depth')
  })

  it('rejects when Start is after Completion', () => {
    const items = initial.items.map((x) =>
      x.id === 'R01' ? { ...x, Start: '2026-12-31', Completion: '2026-01-01' } : x
    )
    expect(() => validate({ ...initial, items })).toThrow('Check start and completion dates')
  })

  it('rejects a Task with an invalid parent kind', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        { id: 'TSK-001', kind: 'Task', name: 'bad parent', status: 'Not Started', parent: 'DEC-001' },
        { id: 'DEC-001', kind: 'Decision', name: 'A decision', status: 'Accepted' },
      ],
    }
    expect(() => validate(state)).toThrow('Invalid task assignment')
  })

  it('rejects a Source URL that is not http/https', () => {
    const items = initial.items.map((x) =>
      x.id === 'R01' ? { ...x, Source: 'ftp://example.com' } : x
    )
    expect(() => validate({ ...initial, items })).toThrow('Enter an HTTP or HTTPS URL')
  })

  it('rejects Verified Deliverable without Evidence', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'DEL-999',
          kind: 'Deliverable',
          name: 'Some output',
          parent: 'R01',
          status: 'Verified',
          Criteria: 'done',
          checked: 'done',
          Evidence: '',
        },
      ],
    }
    expect(() => validate(state)).toThrow('Verification evidence required')
  })

  it('rejects Completed Task without acceptance criteria defined', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'TSK-001',
          kind: 'Task',
          name: 'A task',
          parent: 'R01',
          status: 'Completed',
          Criteria: '',
          checked: '',
        },
      ],
    }
    expect(() => validate(state)).toThrow('Define and check all acceptance criteria first')
  })

  it('rejects Completed Task with unchecked criteria', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'TSK-001',
          kind: 'Task',
          name: 'A task',
          parent: 'R01',
          status: 'Completed',
          Criteria: 'criterion A\ncriterion B',
          checked: 'criterion A',
        },
      ],
    }
    expect(() => validate(state)).toThrow('Define and check all acceptance criteria first')
  })

  it('rejects circular dependency', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'TSK-A',
          kind: 'Task',
          name: 'Task A',
          parent: 'R01',
          status: 'Not Started',
          Dependencies: 'TSK-B',
        },
        {
          id: 'TSK-B',
          kind: 'Task',
          name: 'Task B',
          parent: 'R01',
          status: 'Not Started',
          Dependencies: 'TSK-A',
        },
      ],
    }
    expect(() => validate(state)).toThrow('circular dependency')
  })

  it('rejects done item with incomplete prerequisite', () => {
    const state: State = {
      ...initial,
      items: [
        ...initial.items,
        {
          id: 'TSK-A',
          kind: 'Task',
          name: 'Task A',
          parent: 'R01',
          status: 'Completed',
          Dependencies: 'TSK-B',
          Criteria: 'done',
          checked: 'done',
        },
        {
          id: 'TSK-B',
          kind: 'Task',
          name: 'Task B',
          parent: 'R01',
          status: 'Not Started',
        },
      ],
    }
    expect(() => validate(state)).toThrow('Complete prerequisites first')
  })

  it('rejects log entry with invalid timestamp', () => {
    const state: State = {
      ...initial,
      logs: [
        { time: 'not-a-date', action: 'Task updated', before: {}, after: {} },
      ],
    }
    expect(() => validate(state)).toThrow('Invalid project or activity history')
  })
})
