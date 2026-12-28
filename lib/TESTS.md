# Playbook Portal — 測試紀錄

每個 Sprint 的測試檔案位於 `lib/`，使用 Vitest 執行。
執行指令：`npm test`

---

## Sprint 1 · `lib/sprint1.test.ts`

**範圍**：初始資料結構、翻譯函式、進度計算、搜尋邏輯、任務選擇
**測試數**：56 個

### `t()` — 翻譯函式

| 測試 | 說明 |
|---|---|
| 英文直通 | 英文模式下，`t('Overview')` 直接回傳原字串 |
| 未知鍵不翻譯 | zh-TW 模式下，找不到翻譯鍵時仍回傳原文 |
| 11 個導覽標籤（含對照表） | Overview/總覽、Roadmap/路線圖、Research/研究、Learning/學習、Tasks/任務、Research Findings/研究發現、Deliverables/交付成果、Decision Records/決策紀錄、Context Generator/情境產生器、Activity History/活動歷程、Settings/設定 |
| 所有導覽標籤均有翻譯 | 11 個標籤在 zh-TW 模式下皆不等於原文 |
| 側邊欄分組標籤 | Workspace/工作區、Knowledge/知識庫、Project management/專案管理 |
| 六個標準狀態 | Not Started/尚未開始、In Progress/進行中、Blocked/受阻、In Review/審查中、Verified/已驗證、Completed/已完成 |
| 總覽頁 UI 字串（16 個） | 包含 Project progress、Completed tasks、Recommended next task 等 |

### `percent()` — 進度百分比

| 測試 | 說明 |
|---|---|
| 初始資料為 0% | 所有項目都是 Not Started |
| 全部完成為 100% | 兩個 Completed 項目 |
| 一半完成為 50% | 一個 Completed、一個 Not Started |
| 空陣列不除以零 | 回傳 0 |
| 四捨五入 | 1/3 → 33% |

### `byStage` — 階段分群

| 測試 | 說明 |
|---|---|
| 共 4 個階段 | 符合 `stages` 陣列長度 |
| Stage 0 有 17 個 Research 項目 | phase 0、1、2 |
| Stage 0 的 phase 皆為 0、1、2 | 驗證分群邏輯 |
| Stage 1 有 9 個 Learning 章節（phase 3） | Engineering Playbook 階段 |
| Stage 2 有 7 個 Learning 章節（phase 4） | Context and Memory 階段 |
| Stage 3 有 4 個 Learning 章節（phase 5） | AI Development 階段 |
| 四個階段合計 37 個項目 | 17 Research + 20 Learning |
| 沒有項目同時出現在多個階段 | ID 不重複 |

### `getNext()` — 建議下一步

| 測試 | 說明 |
|---|---|
| 初始資料回傳 R01 | 第一個未完成的 Research 項目 |
| 全部完成時回傳 undefined | 沒有可建議的項目 |
| 跳過 Blocked 項目 | R01 被封鎖後不再回傳 R01 |
| 優先回傳 In Progress 的 Task | Task 比 Not Started 的 Research 優先 |
| 跳過有未完成依賴的 Task | 依賴項未完成則跳過，回傳依賴項本身 |

### 當前階段索引

| 測試 | 說明 |
|---|---|
| 初始資料為 Stage 0 | 第一個有未完成項目的階段 |
| 所有 Research 完成後推進到 Stage 1 | 階段索引正確遞進 |
| 全部完成時索引為 -1 | 表示全部結束 |

### 當前里程碑

| 測試 | 說明 |
|---|---|
| 初始資料顯示第一個里程碑 | 比較研究並核准架構 |
| Stage 0 完成後顯示第二個里程碑 | Engineering Playbook v1.0 |

### `matches()` — 搜尋過濾

| 測試 | 說明 |
|---|---|
| 精確 ID 匹配 | `'R01'` 匹配 R01 |
| 部分名稱匹配 | `'Agentic'` 匹配 R01 |
| 不區分大小寫 | `'gsa'`、`'GSA'`、`'aGEnTIc'` 皆匹配 |
| 匹配 Source URL 片段 | `'github.com'` 匹配 R01 |
| 匹配狀態字串 | `'Not Started'` 匹配 R01 |
| 不匹配時回傳 false | `'zzznomatch'` 不匹配 |
| 空字串匹配所有項目 | 97 個項目全部通過 |
| `'R01'` 只搜到 R01 | 精確結果驗證 |
| 不可能的查詢回傳空陣列 | 零結果 |
| `'github.com'` 匹配所有 Repository 型 Research | 12 個 GitHub 項目 |
| `'Supplementary'` 匹配所有補充資料項目 | D01–D05 |

---

## Sprint 2 · `lib/sprint2.test.ts`

**範圍**：路線圖、研究頁、學習頁、任務看板、階段交付物、里程碑對應、徽章顏色、過濾器組合
**測試數**：104 個

### 研究頁 — 階段分群

| 測試 | 說明 |
|---|---|
| 共 17 個 Research 項目 | 初始資料總數 |
| Phase 0 有 5 個項目 | Engineering Foundation |
| Phase 1 有 7 個項目 | Anti-Slop and Quality Governance |
| Phase 2 有 5 個項目 | Context and Memory Engineering |
| 所有 17 個項目在 phase 0–2 中各出現一次 | 無重複 |
| 沒有 Research 項目的 phase 為 3、4、5 | 分群邊界正確 |
| Phase 0 包含 R01 | 具體 ID 驗證 |
| Phase 1 包含 D01（Supplementary） | 具體 ID 驗證 |
| Phase 2 包含 R10（LangGraph） | 具體 ID 驗證 |

### 學習頁 — 階段分群

| 測試 | 說明 |
|---|---|
| 共 20 個 Learning 章節 | 初始資料總數 |
| Phase 3 有 9 章（Chapter 01–09） | Engineering Playbook |
| Phase 4 有 7 章（Chapter 10–16） | Context and Memory Engineering |
| Phase 5 有 4 章（Chapter 17–20） | AI Development Infrastructure |
| 所有 20 章在 phase 3–5 中各出現一次 | 無重複 |
| Chapter 01 屬於 phase 3 | 分群起點驗證 |
| Chapter 10 屬於 phase 4 | 分群起點驗證 |
| Chapter 17 屬於 phase 5 | 分群起點驗證 |

### 階段交付物

| 測試 | 說明 |
|---|---|
| Phase 1 有 3 個交付物 | 分析報告三份 |
| Phase 2 有 4 個交付物 | 分析報告四份 |
| Phase 3 有 4 個交付物 | 分析報告四份 |
| 所有階段交付物的 kind 皆為 Deliverable | 型別正確 |
| 階段交付物合計 11 個 | 跨三個階段加總 |

### 路線圖 — 里程碑對應

| 測試 | 說明 |
|---|---|
| 共 4 個里程碑 | `milestones` 陣列長度 |
| Phase 2 → milestones\[0\]：比較研究並核准架構 | 對應正確 |
| Phase 3 → milestones\[1\]：Engineering Playbook v1.0 | 對應正確 |
| Phase 4 → milestones\[2\]：Persistent Project Memory v1.0 | 對應正確 |
| Phase 5 → milestones\[3\]：Personal AI Development Framework v1.0 | 對應正確 |
| phase 2–5 完整對應四個里程碑 | 全覆蓋驗證 |

### 路線圖 — 階段篩選器

| 測試 | 說明 |
|---|---|
| Stage 0 涵蓋全部 17 個 Research 項目 | 範圍正確 |
| Stage 1 涵蓋 9 個 Learning（phase 3） | 範圍正確 |
| Stage 2 涵蓋 7 個 Learning（phase 4） | 範圍正確 |
| Stage 3 涵蓋 4 個 Learning（phase 5） | 範圍正確 |
| `stages.indexOf` 對全部四個名稱回傳正確索引 | 索引查找正確 |
| 篩選 "Research and Discovery" 回傳 17 個 | 完整過濾 |
| 篩選 "Engineering Playbook" 回傳 9 個 | 完整過濾 |

### `badgeColor()` — 徽章顏色

| 測試 | 說明 |
|---|---|
| Completed → 綠色 `#09986e` | 完成狀態顏色 |
| Verified → 綠色 `#09986e` | 驗證通過顏色 |
| Approved → 綠色 `#09986e` | 核准狀態顏色 |
| Blocked → 紅色 `#d75045` | 封鎖狀態顏色 |
| Not Started → `var(--muted)` | 未開始狀態顏色 |
| In Progress → `var(--blue)` | 進行中顏色 |
| In Review → `var(--blue)` | 審查中顏色 |
| 所有初始 Research 項目都是 `var(--muted)` | 全部 Not Started |
| 所有初始 Learning 項目都是 `var(--muted)` | 全部 Not Started |

### 看板 — 欄位分群

| 測試 | 說明 |
|---|---|
| 產生正好 6 個欄位對應標準狀態 | 欄位數正確 |
| 全部 17 個 Research 在「Not Started」欄 | 初始狀態分群正確 |
| 其他欄位在初始 Research 資料中都是空的 | 無錯誤分配 |
| 全部 20 個 Learning 在「Not Started」欄 | 初始狀態分群正確 |
| 所有欄位的項目加總等於輸入總數 | 無遺漏 |
| 分別放入 Not Started、In Progress、Completed 各一個項目後正確分配 | 分群邏輯 |

### 研究頁 — 過濾器

| 測試 | 說明 |
|---|---|
| 無篩選條件回傳全部 17 個 | 預設無過濾 |
| Phase 0 回傳 5 個 | 分相過濾 |
| Phase 1 回傳 7 個 | 分相過濾 |
| Phase 2 回傳 5 個 | 分相過濾 |
| L1 只有 1 個（R05） | 深度過濾 |
| L2 有 6 個 | 深度過濾 |
| L3 有 5 個 | 深度過濾 |
| L1 + L2 + L3 = 12，剩下 5 個是 Supplementary | 無深度的補充資料項目 |
| 5 個 Supplementary 沒有 Depth 值 | 資料結構驗證 |
| 所有 Repository 型都有 L1/L2/L3 深度 | 資料完整性 |
| Phase 0 + L2 → R02、R03、R04（3 個） | 組合過濾 |
| Phase 0 + L3 → 只有 R01 | 組合過濾 |
| Phase 1 + L3 → R06、R07（2 個） | 組合過濾 |
| Status "Not Started" 回傳全部 17 個 | 狀態過濾 |
| Status "In Progress" 回傳 0 個 | 狀態過濾（初始無進行中）|

### 學習頁 — 過濾器

| 測試 | 說明 |
|---|---|
| 無篩選條件回傳全部 20 章 | 預設無過濾 |
| Phase 3 回傳 9 章 | 分相過濾 |
| Phase 4 回傳 7 章 | 分相過濾 |
| Phase 5 回傳 4 章 | 分相過濾 |
| 搜尋 "Continuous" 包含 Chapter 09 | 關鍵字搜尋 |
| Status "Not Started" 回傳全部 20 章 | 狀態過濾 |
| Status "Completed" 回傳 0 章 | 狀態過濾（初始無完成）|

### 路線圖頁 — 組合過濾器

| 測試 | 說明 |
|---|---|
| 無篩選回傳全部 37 個基礎項目 | 預設無過濾 |
| Phase 0 回傳 5 個 Research | 分相過濾 |
| Stage "Research and Discovery" 回傳 17 個 | 階段過濾 |
| Stage "AI Development Infrastructure" 回傳 4 個 | 階段過濾 |
| Status "Not Started" 回傳全部 37 個 | 狀態過濾 |
| Status "Completed" 回傳 0 個 | 狀態過濾 |
| 搜尋 "R01" 包含 R01 | 關鍵字搜尋 |
| Stage "Research" + Phase 0 → 5 個 | 相容組合 |
| Stage "Research" + Phase 3 → 0 個 | 不相容組合 |

### `percent()` — 各階段進度

| 測試 | 說明 |
|---|---|
| 所有 Research 階段初始都是 0% | Phase 0、1、2 |
| 所有 Learning 階段初始都是 0% | Phase 3、4、5 |
| 某階段全部完成後為 100% | Phase 0 全設 Completed |
| 部分完成介於 0% 和 100% 之間 | 2/5 完成 |

### `t()` — Sprint 2 相關翻譯

| 測試 | 說明 |
|---|---|
| 篩選與操作標籤（9 個） | All phases/所有階段、All stages/所有主軸、All depths/所有深度、All statuses/所有狀態、Table/表格、Kanban/看板、Add task/新增任務、View details/查看詳情、No results/沒有搜尋結果 |
| 路線圖結構字串（3 個） | Phase deliverables/階段交付成果、Milestone/里程碑、Pending approval in Settings/待前往設定核准 |
| 六個階段名稱 | Engineering Foundation/工程基礎 等 |
| 六個目標說明字串均有翻譯 | goals 陣列全覆蓋 |

---

## Sprint 3 · `lib/sprint3.test.ts`

**範圍**：研究發現、交付物、決策紀錄、活動歷程、情境產生器、設定頁、備份匯出
**測試數**：101 個

### 種類狀態清單

| 測試 | 說明 |
|---|---|
| Finding：Further Research Required、Adopt、Adapt、Reject | 完整狀態清單驗證 |
| Deliverable：6 個狀態，含 Changes Requested 和 Approved | 完整狀態清單驗證 |
| Decision：Proposed、Accepted、Rejected、Superseded | 完整狀態清單驗證 |
| Handoff：Recorded、Reviewed | 完整狀態清單驗證 |
| Task、Research、Learning 使用標準 6 個狀態 | 一致性驗證 |

### 研究發現頁 — 初始狀態

| 測試 | 說明 |
|---|---|
| 初始資料沒有任何 Finding | 使用者才能建立 |
| 無篩選條件回傳空列表 | 空集合行為正確 |
| 初始沒有標籤 | 無 Finding 則無標籤 |
| 17 個 Research 可作為父項選項 | 下拉選單資料 |
| 以 R01 為父項篩選回傳 0 個 | 空集合行為正確 |

### 交付物頁 — 初始資料

| 測試 | 說明 |
|---|---|
| 初始資料有交付物（階段 + 章節） | 資料存在 |
| 11 個階段交付物（parent = Phase 1/2/3） | 階段交付物數量 |
| 章節交付物數量超過 11 個 | 章節比階段多 |
| 所有交付物初始狀態都是 Not Started | 初始值驗證 |
| Status "Not Started" 篩選回傳所有交付物 | 過濾邏輯 |
| Status "Approved" 篩選回傳 0 個 | 初始無核准項目 |
| 搜尋 "engineering-principles" 有結果 | 關鍵字搜尋 |
| Chapter 01 有 2 個交付物 | 具體章節驗證 |
| Chapter 05（Testing）有 3 個交付物 | 具體章節驗證 |
| 搜尋 "adr-template" 只有 1 個結果 | 精確搜尋 |

### 決策紀錄頁 — 初始狀態

| 測試 | 說明 |
|---|---|
| 初始資料沒有任何 Decision | 使用者才能建立 |
| 無篩選條件回傳空列表 | 空集合行為正確 |
| 任何狀態篩選都回傳空列表 | 四個 Decision 狀態全部驗證 |

### 活動歷程 — 初始狀態

| 測試 | 說明 |
|---|---|
| 初始資料沒有任何 log | 新工作區無歷程 |
| filterLogs 對空資料回傳空陣列 | 空集合行為 |
| 以日期篩選空 logs 回傳空陣列 | 空集合行為 |
| 初始無任何操作類型 | 無 action 可萃取 |

### 活動歷程 — 合成資料測試

使用三筆假記錄（2026-01-01 和 2026-01-02 的 Research updated / Task created）

| 測試 | 說明 |
|---|---|
| 無篩選回傳全部 3 筆 | 預設無過濾 |
| 日期 "2026-01-01" 回傳 1 筆 | 日期過濾 |
| 日期 "2026-01-02" 回傳 2 筆 | 日期過濾 |
| action "Task created" 回傳 1 筆 | 操作類型過濾 |
| action "Research updated" 回傳 2 筆 | 操作類型過濾 |
| 關鍵字 "Completed" 回傳 1 筆 | 內容搜尋 |
| 合成資料有 2 種不同操作類型 | 操作類型萃取 |

### 情境產生器 — 項目選單

| 測試 | 說明 |
|---|---|
| 37 個可選項目（17 Research + 20 Learning + 0 Task） | 選單資料量 |
| 預設選中 R01 | 第一個選項 |
| 所有可選項目種類正確（Research/Learning/Task） | 種類限制 |

### 情境產生器 — R01 情境內容

| 測試 | 說明 |
|---|---|
| R01 的父項是自己（無 parent 欄位） | 自參照邏輯 |
| body 包含 Project background 且非空 | 必要欄位 |
| body Roadmap version 為 "1.0" | 資料正確 |
| body Phase 為 "Engineering Foundation"（phase 0） | 階段對應 |
| body Assignment 為 "R01 — GSA Agentic Coding Playbook" | 項目標題 |
| body Depth 為 "L3" | 深度欄位 |
| body Status 為 "Not Started" | 初始狀態 |
| body Objectives 非空（繼承自階段目標） | 繼承邏輯 |
| body 包含 Methodology（Research 才有） | 種類判斷 |
| body 包含 Instructions | 必要欄位 |
| R01 無依賴項 | 兩個先決條件清單都是空的 |
| 無 Findings 或 Decisions（初始資料為空） | 相關項目清單 |
| R01 Sources 包含 GitHub URL | URL 資料正確 |

### 情境產生器 — Chapter 01 情境內容

| 測試 | 說明 |
|---|---|
| body Phase 為 "Engineering Playbook"（phase 3） | 階段對應 |
| body Assignment 為 "Chapter 01 — Software Quality Engineering" | 項目標題 |
| Learning 章節沒有 Methodology | 種類判斷 |
| Chapter 01 的情境有 2 個交付物 | 相關項目清單 |
| Learning 章節的 Topics 非空 | 章節主題 |

### 情境產生器 — Markdown 產生

| 測試 | 說明 |
|---|---|
| 生成的 Markdown 以 "## Project background" 開頭 | 格式驗證 |
| Markdown 包含 Assignment 段落和內容 | 段落存在 |
| Markdown 包含 Phase 段落和內容 | 段落存在 |
| Markdown 包含 Instructions 段落 | 段落存在 |
| Markdown 不含 "undefined" 字串 | 未定義值不外洩 |
| 各段落以雙換行分隔 | 格式驗證 |

### 情境產生器 — 交接樣板

| 測試 | 說明 |
|---|---|
| 樣板有 10 個鍵（name + parent + 8 個欄位） | 結構正確 |
| parent 設定為選中項目的 ID | 自動帶入父項 |
| 其他欄位都是空字串 | 初始空白樣板 |
| 切換選中項目後 parent 隨之改變 | 動態綁定 |

### 設定頁 — 專案資訊

| 測試 | 說明 |
|---|---|
| 專案名稱為 "Engineering Playbook" | 資料驗證 |
| 專案版本為 "1.0" | 資料驗證 |
| 專案描述非空 | 必填欄位 |
| 專案沒有 `kind` 欄位（與 items 區別） | 資料結構區別 |

### 設定頁 — 資料匯出

| 測試 | 說明 |
|---|---|
| 初始 State 有 project、items、logs 三個欄位 | 結構驗證 |
| 匯出 JSON 包含至少 86 個項目 | 資料量驗證 |
| JSON.stringify 不拋錯 | 序列化安全 |
| JSON.stringify → JSON.parse 能完整還原 | 備份資料可讀取 |

### `t()` — Sprint 3 相關翻譯

| 測試 | 說明 |
|---|---|
| 頁面標題（6 個） | Research Findings/研究發現、Deliverables/交付成果、Decision Records/決策紀錄、Context Generator/情境產生器、Activity History/活動歷程、Settings/設定 |
| Finding/Deliverable/Decision 狀態（10 個） | Further Research Required/需進一步研究、Adopt/採用、Adapt/調整後採用、Reject/不採用、Changes Requested/要求修改、Approved/已核准、Proposed/提案中、Accepted/已接受、Rejected/已否決、Superseded/已取代 |
| 活動歷程與設定標籤（10 個） | No activity yet/尚無活動、Export JSON/匯出 JSON、Restore JSON/還原 JSON、Edit project and criteria/編輯專案與驗收條件 等 |
| 研究發現篩選標籤（2 個） | All tags/所有標籤、All resources/所有資源 |

---

## Sprint 4 · `lib/sprint4.test.ts`

**範圍**：ID 生成、狀態清單、核心工具函式、`validate()` 備份驗證、面板欄位配置
**測試數**：69 個

### `generateId()` — ID 生成邏輯

| 測試 | 說明 |
|---|---|
| 沒有現有 Task 時產生 `TK-01` | 從 01 起跳 |
| 有 TK-01 時產生 TK-02 | 序號遞增 |
| 跳過不連續 ID（TK-01 + TK-05 → TK-06） | 以最大值 +1 為基準 |
| 格式一定補零（TK-01 而非 TK-1） | `padStart(2, '0')` |
| 10 個現有 ID 後不產生碰撞 | 生成的 ID 不在現有清單中 |
| Finding 使用 `FN-` 前綴 | 前綴對應正確 |
| Decision 使用 `DC-` 前綴 | 前綴對應正確 |
| Handoff 使用 `HO-` 前綴 | 前綴對應正確 |
| Task 不影響 Finding 的序號計數 | 不同種類計數器互相獨立 |
| Finding 和 Task 計數器各自獨立遞增 | 互不干擾 |

### `statuses(kind)` — 狀態清單

| 測試 | 說明 |
|---|---|
| Decision 有四個狀態（Proposed/Accepted/Rejected/Superseded） | 決策狀態清單正確 |
| Handoff 只有兩個狀態（Recorded/Reviewed） | 交接狀態清單正確 |
| Finding 有四個狀態（Further Research Required/Adopt/Adapt/Reject） | 發現狀態清單正確 |
| Deliverable 有六個狀態（含 Approved 和 Changes Requested） | 交付物狀態清單正確 |
| Task 使用標準六個狀態 | Not Started → Completed |
| Research 和 Learning 使用相同的狀態清單 | 一致性驗證 |
| 每個 kind 的第一個狀態是預設（新建項目）的初始狀態 | Task→Not Started、Decision→Proposed 等 |
| 沒有任何 kind 的狀態清單是空的 | 全部 7 個 kind |

### `done()` / `approved()` / `links()` — 工具函式

| 測試 | 說明 |
|---|---|
| `done()` 只在 Completed 時為 true（Verified 不算） | 語義邊界驗證 |
| `approved()` 在 Verified 和 Approved 都為 true | 兩個終態皆通過 |
| `links()` 正確解析逗號分隔字串、過濾空字串 | `'TK-01,TK-02'` → `['TK-01', 'TK-02']` |

### `validate()` — Project 層級規則

| 測試 | 說明 |
|---|---|
| 初始資料不拋錯 | 基準測試 |
| `project.id` 不是 `'Project'` 時拋錯 | 固定識別碼保護 |
| `project.kind` 有值時拋錯 | Project 不是一般項目 |
| `project.name` 為空時拋錯 | 必填欄位 |
| `project.version` 為空時拋錯 | 必填欄位 |
| `logs` 中有非日期格式的 `time` 時拋錯 | 時間欄位驗證 |

### `validate()` — 唯一 ID

| 測試 | 說明 |
|---|---|
| 重複 ID 拋錯 | 插入 R01 的副本 |
| 所有 ID 唯一時通過 | 插入一個新 TK-01 |

### `validate()` — 路線圖完整性

| 測試 | 說明 |
|---|---|
| 缺少 R01 時拋錯並指出 R01 | 固定路線圖項目不可刪除 |
| R01 的 kind 被改為 Task 時拋錯 | 種類不可篡改 |
| R01 的 phase 被改為 5 時拋錯 | 階段不可篡改 |

### `validate()` — 項目欄位規則

| 測試 | 說明 |
|---|---|
| 無效 `kind`（如 `'Bogus'`）拋錯 | 只允許 7 種 kind |
| 狀態與 kind 不相符時拋錯 | Task 使用 `'Proposed'` 狀態 |
| `name` 為空時拋錯 | 必填欄位 |
| `Depth` 為 `'L4'` 時拋錯 | 只允許 L1、L2、L3 |
| `Depth` 為 L1、L2、L3 時分別通過 | 有效深度值 |

### `validate()` — URL 驗證

| 測試 | 說明 |
|---|---|
| `Source` 不是合法 URL 時拋錯 | `'not-a-url'` |
| 合法 HTTPS URL 通過 | `'https://example.com/path'` |
| 合法 HTTP URL 通過 | `'http://example.com'` |
| `javascript:` 偽協定拋錯 | XSS 防護 |

### `validate()` — Deliverable Evidence

| 測試 | 說明 |
|---|---|
| Verified Deliverable 沒有 Evidence 時拋錯 | Evidence 為 Verified 必要條件 |
| Verified Deliverable 有 Evidence 時通過 | 滿足驗證條件 |
| Approved Deliverable 不需要 Evidence 時通過 | 只有 Verified 有此要求 |

### `validate()` — Task 父項限制

| 測試 | 說明 |
|---|---|
| Task 的 parent 指向 Finding（非 Research/Learning）時拋錯 | 任務只能掛在知識項目下 |
| Task 的 parent 是 Research 項目時通過 | 合法父項 |
| Task 沒有 parent 時通過 | 獨立任務合法 |

### `validate()` — 依賴規則

| 測試 | 說明 |
|---|---|
| 循環依賴（TK-01 → TK-02 → TK-01）拋錯 | 循環偵測 |
| 依賴項 ID 不存在時拋錯 | 孤立依賴 |
| 已完成的 Task 有未完成的依賴項時拋錯 | 完成順序保護 |

### `validate()` — 日期順序

| 測試 | 說明 |
|---|---|
| `Start` 晚於 `Completion` 時拋錯 | 時間邏輯驗證 |
| `Start` 等於 `Completion` 時通過 | 當天完成合法 |
| `Start` 早於 `Completion` 時通過 | 正常情境 |

### `validate()` — Criteria 和 checked 規則（Task）

| 測試 | 說明 |
|---|---|
| 已完成的 Task 沒有 Criteria 時拋錯 | 完成必須有驗收條件 |
| 已完成的 Task 有未勾選的 Criteria 時拋錯 | 所有條件需全部勾選 |
| 已完成的 Task 所有 Criteria 都勾選時通過 | 合法完成 |
| In Progress 的 Task 沒有 Criteria 時通過 | 進行中不需要 |

### `validate()` — 未知父項

| 測試 | 說明 |
|---|---|
| `parent` 指向不存在的 ID 時拋錯 | 孤兒項目 |
| `parent` 為 `'Phase 1'`、`'Phase 2'`、`'Phase 3'` 時通過 | 階段交付物的合法父項 |

### Sprint 4b — 面板欄位配置（`editableFields`）

| 測試 | 說明 |
|---|---|
| 每個 kind 至少有一個可編輯欄位 | 面板不會空白 |
| Task 包含 Criteria 欄位 | 完成所必需 |
| Deliverable 包含 Evidence 欄位 | Verified 狀態所必需 |
| Research 和 Learning 不含 name（固定路線圖） | 名稱不可篡改 |
| Task/Finding/Decision/Deliverable/Handoff 包含 name | 使用者建立的項目可改名 |
| Handoff 包含所有交接欄位 | Completed、Findings、Decisions、Deliverables、Evidence、Remaining、Blockers、Next |

### Sprint 4b — 新建彈窗欄位配置（`newFields`）

| 測試 | 說明 |
|---|---|
| 所有可建立的 kind 都有 name 欄位 | 建立時必填 |
| Task 有 parent 和 Priority 欄位 | 任務可指定所屬知識項目和優先度 |
| Finding 有 parent 和 Tags 欄位 | 發現可歸類到 Research 並加標籤 |
| Decision 只有 name（最簡潔） | 決策不需額外欄位即可建立 |

---

## Sprint 5 · `lib/sprint5.test.ts`

**範圍**：備份格式相容性、已完成項目驗證、活動歷程 round-trip、冪等性、深度比對不變量、v8 資料量驗證
**測試數**：34 個

### 備份格式相容性

| 測試 | 說明 |
|---|---|
| 初始資料本身通過 `validate()` | 基準檢查 |
| JSON.stringify → JSON.parse 後仍通過 `validate()` | 序列化不破壞資料 |
| project 欄位在 round-trip 後完全相同 | 專案資料不變 |
| items 長度在 round-trip 後不變 | 項目不遺失 |
| 每個 item 的所有欄位都是字串 | 格式規範符合 Supabase JSONB 要求 |

### Completed Research 通過 validate()

| 測試 | 說明 |
|---|---|
| R01 設為 Completed（含 Criteria 和 checked）通過 | v8 備份中 R01 已完成的合法格式 |
| R02 設為 Completed 通過 | v8 備份中 R02 已完成的合法格式 |
| R01 和 R02 同時 Completed 通過 | 多個完成項目共存 |
| Completed Research 沒有 Criteria 時仍通過 | Research 不強制需要 Criteria（只有 Learning/Task 才強制） |
| Completed Research 有 Criteria 但未全部 checked 時拋錯 | 半完成的驗收條件不可過關 |

### In Progress Research 通過 validate()（R03 情境）

| 測試 | 說明 |
|---|---|
| R03 設為 In Progress 不需要 Criteria | 進行中不要求驗收條件 |
| R03 有 Notes 欄位時仍通過 | 自訂欄位不影響驗證 |
| R03 有多個自訂欄位（Notes, Findings, Tasks）時仍通過 | 多個額外欄位共存 |

### 活動歷程（logs）round-trip

| 測試 | 說明 |
|---|---|
| 含 logs 的備份通過 `validate()` | 有歷程記錄的備份合法 |
| log 的 before/after 是合法 Item 物件（全字串欄位） | 歷程快照格式正確 |
| log 的 time 是合法 ISO 時間字串 | 時間格式驗證 |
| JSON.stringify → JSON.parse 後 logs 長度不變 | 歷程不遺失 |
| log 的 Supabase 欄位對應：before → before_data, after → after_data | 驗證 `restoreDb` 的 mapping 邏輯正確 |

### 冪等性（idempotency）

| 測試 | 說明 |
|---|---|
| 同一個 State 兩次 `validate()` 都不拋錯 | 重複驗證無副作用 |
| restore 後的 State 再 round-trip 仍通過 `validate()` | 連續兩次 restore 安全 |
| 同一個 State 的 ID 集合兩次 round-trip 後不變 | 冪等性：不新增重複 ID |

### 深度比對不變量

| 測試 | 說明 |
|---|---|
| restore 後 project 所有欄位完全相同 | 專案資料零損失 |
| restore 後每個 item 的 id 和 kind 不變 | 核心識別欄位不可變 |
| restore 後每個 item 的所有欄位完全相同 | 全欄位深度比對 |
| restore 後 log 的 action、time、before、after 完全相同 | 歷程零損失 |
| 項目總數在 R01/R02 完成後不變 | restore 不新增也不刪除項目 |
| restore 不新增重複 ID（冪等性邊界） | ID 唯一性保證 |

### v8 備份資料量驗證

| 測試 | 說明 |
|---|---|
| 初始路線圖有 17 個 Research 項目 | 資料量基準 |
| 初始路線圖有 20 個 Learning 章節 | 資料量基準 |
| 初始交付物超過 50 個 | 資料量基準 |
| 初始資料共 87 個以上項目 | v8 備份總項目數 |
| v8 備份中 R01/R02 Completed 狀態格式正確（模擬） | 完成狀態驗證 |
| v8 備份中 R03 In Progress 狀態格式正確（模擬） | 進行中狀態驗證 |
| R01–R12 和 D01–D05 共 17 個 Research 的 ID 全部存在 | 路線圖 ID 完整性 |
