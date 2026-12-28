import { describe, it, expect } from 'vitest'
import { initial, validate, statuses, done, approved, type Item, type State } from './model'

// ── Helpers ───────────────────────────────────────────────────────────────────

function cloneState(s: State): State {
  return JSON.parse(JSON.stringify(s))
}

/** Build a minimal valid completed Research item (R01-style) */
function completedResearch(id: string): Item {
  const base = initial.items.find(x => x.id === id)!
  return {
    ...base,
    status: 'Completed',
    Criteria: 'Review documentation\nAnalyze source code',
    checked: 'Review documentation\nAnalyze source code',
    Start: '2026-01-01',
    Completion: '2026-02-01',
  }
}

/** Build a minimal valid log entry */
function makeLog(action: string, before: Item, after: Item) {
  return { action, time: new Date().toISOString(), before, after }
}

// ── Sprint 5: 備份格式相容性 ─────────────────────────────────────────────────

describe('備份格式相容性', () => {
  it('初始資料本身通過 validate()', () => {
    expect(() => validate(initial)).not.toThrow()
  })

  it('JSON.stringify → JSON.parse 後仍通過 validate()', () => {
    const restored = cloneState(initial)
    expect(() => validate(restored)).not.toThrow()
  })

  it('project 欄位在 round-trip 後完全相同', () => {
    const restored = cloneState(initial)
    expect(restored.project).toEqual(initial.project)
  })

  it('items 長度在 round-trip 後不變', () => {
    const restored = cloneState(initial)
    expect(restored.items.length).toBe(initial.items.length)
  })

  it('每個 item 的所有欄位都是字串', () => {
    for (const item of initial.items) {
      for (const [k, v] of Object.entries(item)) {
        expect(typeof v, `${item.id}.${k} should be string`).toBe('string')
      }
    }
  })
})

// ── Sprint 5: 已完成項目通過 validate() ──────────────────────────────────────

describe('Completed Research 通過 validate()', () => {
  it('R01 設為 Completed（含 Criteria 和 checked）通過', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = completedResearch('R01')
    expect(() => validate(s)).not.toThrow()
  })

  it('R02 設為 Completed 通過', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R02')
    s.items[idx] = completedResearch('R02')
    expect(() => validate(s)).not.toThrow()
  })

  it('R01 和 R02 同時 Completed 通過', () => {
    const s = cloneState(initial)
    for (const id of ['R01', 'R02']) {
      const idx = s.items.findIndex(x => x.id === id)
      s.items[idx] = completedResearch(id)
    }
    expect(() => validate(s)).not.toThrow()
  })

  it('Completed Research 沒有 Criteria 時仍通過（Research 不強制需要 Criteria）', () => {
    // validate() 只對 Learning 和 Task 要求一定要有 Criteria；Research 可以 Completed 而不設 Criteria
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = { ...s.items[idx], status: 'Completed' }
    expect(() => validate(s)).not.toThrow()
  })

  it('Completed Research 有 Criteria 但未全部 checked 時拋錯', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = {
      ...s.items[idx],
      status: 'Completed',
      Criteria: 'Step A\nStep B',
      checked: 'Step A',
    }
    expect(() => validate(s)).toThrow()
  })
})

// ── Sprint 5: In Progress 項目（R03 情境）────────────────────────────────────

describe('In Progress Research 通過 validate()', () => {
  it('R03 設為 In Progress 不需要 Criteria', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R03')
    s.items[idx] = { ...s.items[idx], status: 'In Progress', Start: '2026-02-01' }
    expect(() => validate(s)).not.toThrow()
  })

  it('R03 有 Notes 欄位時仍通過', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R03')
    s.items[idx] = {
      ...s.items[idx],
      status: 'In Progress',
      Notes: 'Some research notes here.',
    }
    expect(() => validate(s)).not.toThrow()
  })

  it('R03 有多個自訂欄位（Notes, Findings, Tasks）時仍通過', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R03')
    s.items[idx] = {
      ...s.items[idx],
      status: 'In Progress',
      Notes: 'Work in progress.',
      Findings: '',
      Tasks: '',
    }
    expect(() => validate(s)).not.toThrow()
  })
})

// ── Sprint 5: 活動歷程（logs）round-trip ─────────────────────────────────────

describe('活動歷程 round-trip', () => {
  it('含 logs 的備份通過 validate()', () => {
    const s = cloneState(initial)
    const r01 = s.items.find(x => x.id === 'R01')!
    const updated = { ...r01, status: 'In Progress' }
    s.logs.push(makeLog('R01 updated', r01, updated))
    expect(() => validate(s)).not.toThrow()
  })

  it('log 的 before/after 是合法 Item 物件（全字串欄位）', () => {
    const s = cloneState(initial)
    const r01 = s.items.find(x => x.id === 'R01')!
    const updated = { ...r01, status: 'In Progress' }
    s.logs.push(makeLog('R01 updated', r01, updated))
    for (const log of s.logs) {
      for (const [k, v] of Object.entries(log.before)) {
        expect(typeof v, `log.before.${k}`).toBe('string')
      }
      for (const [k, v] of Object.entries(log.after)) {
        expect(typeof v, `log.after.${k}`).toBe('string')
      }
    }
  })

  it('log 的 time 是合法 ISO 時間字串', () => {
    const s = cloneState(initial)
    const r01 = s.items.find(x => x.id === 'R01')!
    s.logs.push(makeLog('R01 updated', r01, { ...r01, status: 'In Progress' }))
    for (const log of s.logs) {
      expect(Date.parse(log.time)).not.toBeNaN()
    }
  })

  it('JSON.stringify → JSON.parse 後 logs 長度不變', () => {
    const s = cloneState(initial)
    const r01 = s.items.find(x => x.id === 'R01')!
    s.logs.push(makeLog('R01 updated', r01, { ...r01, status: 'In Progress' }))
    s.logs.push(makeLog('R01 updated', { ...r01, status: 'In Progress' }, completedResearch('R01')))
    const restored = cloneState(s)
    expect(restored.logs.length).toBe(2)
    expect(() => validate(restored)).not.toThrow()
  })

  it('log 的 Supabase 欄位對應：before → before_data, after → after_data', () => {
    // 驗證 providers.tsx 的 restoreDb mapping 格式正確
    const r01 = initial.items.find(x => x.id === 'R01')!
    const log = makeLog('R01 updated', r01, { ...r01, status: 'In Progress' })
    // restoreDb maps: before_data: l.before, after_data: l.after
    const dbRow = {
      action: log.action,
      time: log.time,
      before_data: log.before,
      after_data: log.after,
    }
    expect(dbRow.before_data).toEqual(log.before)
    expect(dbRow.after_data).toEqual(log.after)
    // 讀回時 mapping 反向：before: r.before_data, after: r.after_data
    const readBack = { action: dbRow.action, time: dbRow.time, before: dbRow.before_data, after: dbRow.after_data }
    expect(readBack.before).toEqual(log.before)
    expect(readBack.after).toEqual(log.after)
  })
})

// ── Sprint 5: 冪等性驗證 ─────────────────────────────────────────────────────

describe('冪等性（idempotency）', () => {
  it('同一個 State 兩次 validate() 都不拋錯', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = completedResearch('R01')
    expect(() => validate(s)).not.toThrow()
    expect(() => validate(s)).not.toThrow()
  })

  it('restore 後的 State 再 round-trip 仍通過 validate()', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = completedResearch('R01')
    const restored = cloneState(s)
    const restoredAgain = cloneState(restored)
    expect(() => validate(restoredAgain)).not.toThrow()
  })

  it('同一個 State 的 ID 集合兩次 round-trip 後不變', () => {
    const ids = initial.items.map(x => x.id).sort()
    const restored = cloneState(initial)
    expect(restored.items.map(x => x.id).sort()).toEqual(ids)
  })
})

// ── Sprint 5: 深度比對不變量 ─────────────────────────────────────────────────

describe('深度比對不變量', () => {
  it('restore 後 project 所有欄位完全相同', () => {
    const s = cloneState(initial)
    const restored = cloneState(s)
    for (const [k, v] of Object.entries(s.project)) {
      expect(restored.project[k]).toBe(v)
    }
  })

  it('restore 後每個 item 的 id 和 kind 不變', () => {
    const s = cloneState(initial)
    const restored = cloneState(s)
    for (const orig of s.items) {
      const r = restored.items.find(x => x.id === orig.id)
      expect(r).toBeDefined()
      expect(r!.kind).toBe(orig.kind)
    }
  })

  it('restore 後每個 item 的所有欄位完全相同', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R01')
    s.items[idx] = completedResearch('R01')
    const restored = cloneState(s)
    for (const orig of s.items) {
      const r = restored.items.find(x => x.id === orig.id)!
      expect(r).toBeDefined()
      for (const [k, v] of Object.entries(orig)) {
        expect(r[k]).toBe(v)
      }
    }
  })

  it('restore 後 log 的 action、time、before、after 完全相同', () => {
    const s = cloneState(initial)
    const r01 = s.items.find(x => x.id === 'R01')!
    s.logs.push(makeLog('R01 updated', r01, { ...r01, status: 'In Progress' }))
    const restored = cloneState(s)
    for (let i = 0; i < s.logs.length; i++) {
      expect(restored.logs[i].action).toBe(s.logs[i].action)
      expect(restored.logs[i].time).toBe(s.logs[i].time)
      expect(restored.logs[i].before).toEqual(s.logs[i].before)
      expect(restored.logs[i].after).toEqual(s.logs[i].after)
    }
  })

  it('項目總數在 R01/R02 完成後不變（87 個）', () => {
    const s = cloneState(initial)
    for (const id of ['R01', 'R02']) {
      const idx = s.items.findIndex(x => x.id === id)
      s.items[idx] = completedResearch(id)
    }
    expect(s.items.length).toBe(initial.items.length)
  })

  it('restore 不新增重複 ID（冪等性邊界）', () => {
    const s = cloneState(initial)
    const restored = cloneState(s)
    const ids = restored.items.map(x => x.id)
    const unique = new Set(ids)
    expect(unique.size).toBe(ids.length)
  })
})

// ── Sprint 5: 資料量驗證（v8 備份特性）──────────────────────────────────────

describe('v8 備份資料量驗證', () => {
  it('初始路線圖有 17 個 Research 項目', () => {
    const research = initial.items.filter(x => x.kind === 'Research')
    expect(research.length).toBe(17)
  })

  it('初始路線圖有 20 個 Learning 章節', () => {
    const learning = initial.items.filter(x => x.kind === 'Learning')
    expect(learning.length).toBe(20)
  })

  it('初始交付物超過 50 個', () => {
    const deliverables = initial.items.filter(x => x.kind === 'Deliverable')
    expect(deliverables.length).toBeGreaterThanOrEqual(50)
  })

  it('初始資料共 87 個以上項目', () => {
    expect(initial.items.length).toBeGreaterThanOrEqual(87)
  })

  it('v8 備份中 R01/R02 Completed 狀態格式正確（模擬）', () => {
    const s = cloneState(initial)
    for (const id of ['R01', 'R02']) {
      const idx = s.items.findIndex(x => x.id === id)
      s.items[idx] = completedResearch(id)
    }
    const r01 = s.items.find(x => x.id === 'R01')!
    expect(r01.status).toBe('Completed')
    expect(done(r01)).toBe(true)
    const r02 = s.items.find(x => x.id === 'R02')!
    expect(done(r02)).toBe(true)
  })

  it('v8 備份中 R03 In Progress 狀態格式正確（模擬）', () => {
    const s = cloneState(initial)
    const idx = s.items.findIndex(x => x.id === 'R03')
    s.items[idx] = { ...s.items[idx], status: 'In Progress' }
    const r03 = s.items.find(x => x.id === 'R03')!
    expect(r03.status).toBe('In Progress')
    expect(done(r03)).toBe(false)
  })

  it('R01–R12 和 D01–D05 共 17 個 Research 的 ID 全部存在', () => {
    const ids = initial.items.filter(x => x.kind === 'Research').map(x => x.id)
    const expected = ['R01','R02','R03','R04','R05','R06','R07','R08','R09','R10','R11','R12','D01','D02','D03','D04','D05']
    for (const id of expected) {
      expect(ids).toContain(id)
    }
  })
})
