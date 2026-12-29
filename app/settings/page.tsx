'use client'

import { useRef, useState } from 'react'
import { Download, Info, Mail, Shield, X } from 'lucide-react'
import { useApp } from '@/app/providers'
import { type State } from '@/lib/model'

function download(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'text/plain' }),
  )
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

function AboutModal({ locale, onClose }: { locale: string; onClose: () => void }) {
  const isZh = locale === 'zh-TW'
  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal modal-lg" role="dialog" aria-modal="true">
        <div className="modal-header">
          <b style={{ flex: 1 }}>{isZh ? '關於 Engineering Playbook' : 'About Engineering Playbook'}</b>
          <button onClick={onClose} style={{ background: 'none', border: 0, padding: 6, cursor: 'pointer', color: 'var(--muted)' }}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body modal-body-scroll" style={{ gap: 20 }}>
          <div>
            <p style={{ margin: 0, fontWeight: 600, color: 'var(--text)', fontSize: 15 }}>
              Engineering Playbook
            </p>
            <p style={{ margin: '2px 0 0', fontSize: 13 }}>Version 1.0 · 2026</p>
          </div>

          <p style={{ margin: 0 }}>
            {isZh
              ? 'Engineering Playbook 是個人工程管理入口，專為 AI 輔助開發工作流程設計。它提供一個結構化的工作區，讓你系統性地規劃、追蹤並記錄工程研究、學習歷程與專案決策，確保跨 AI 工作階段的知識連貫性。'
              : 'Engineering Playbook is a personal engineering management portal built for AI-assisted development workflows. It provides a structured workspace to plan, track, and document engineering research, learning, and project decisions — ensuring continuity across AI sessions.'}
          </p>

          <div>
            <p style={{ margin: '0 0 10px', fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>
              {isZh ? '功能' : 'Features'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(isZh ? [
                ['研究', '按研究階段追蹤並評估工程資源、儲存庫與補充資料，支援 L1–L3 深度設定。'],
                ['學習', '將章節與主題組織成結構化學習路徑，追蹤進度並管理章節交付成果。'],
                ['任務', '建立任務並設定優先順序、所屬項目、相依關係與驗收條件。'],
                ['研究發現', '為每個評估過的來源記錄採用決策（採用 / 調整後採用 / 不採用）及佐證。'],
                ['交付成果', '透過完整的審查與核准生命週期管理章節和階段的文件產出。'],
                ['決策紀錄', '維護可稽核的架構與專案決策日誌，包含背景、決策理由與取捨。'],
                ['情境產生器', '產生結構化的 Markdown 交接文件，讓新的 AI 工作階段能快速取得完整的專案脈絡。'],
                ['活動歷程', '工作區所有變更的完整稽核日誌。'],
              ] : [
                ['Research', 'Evaluate repositories and supplementary materials across defined research phases with configurable depth levels (L1–L3).'],
                ['Learning', 'Organize chapters and topics into a structured curriculum, track progress, and manage chapter deliverables.'],
                ['Tasks', 'Create and prioritize tasks with parent assignments, dependencies, and acceptance criteria.'],
                ['Research Findings', 'Document adoption decisions (Adopt / Adapt / Reject) and supporting evidence for each evaluated source.'],
                ['Deliverables', 'Manage documents and outputs through a full review and approval lifecycle.'],
                ['Decision Records', 'Maintain an auditable log of architectural and project decisions with context, rationale, and trade-offs.'],
                ['Context Generator', 'Produce structured Markdown handoff documents for starting new AI sessions with full project context.'],
                ['Activity History', 'Complete audit log of all workspace changes.'],
              ]).map(([title, desc]) => (
                <div key={title}>
                  <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{title}</span>
                  <span style={{ fontSize: 14 }}> — {desc}</span>
                </div>
              ))}
            </div>
          </div>

          <p style={{ margin: 0, fontSize: 13 }}>
            {isZh ? '技術棧：' : 'Built with '}
            Next.js · TypeScript · Supabase · Vercel
          </p>

          <p style={{ margin: 0, fontSize: 13, textAlign: 'center' }}>
            © 2026 Bryan Chen. {isZh ? '版權所有。' : 'All rights reserved.'}
          </p>
        </div>
      </div>
    </>
  )
}

function PrivacyModal({ locale, onClose }: { locale: string; onClose: () => void }) {
  const isZh = locale === 'zh-TW'
  const sections = isZh ? [
    ['你的資料，你的工作區',
      '所有工作區資料——包括研究紀錄、筆記、任務、決策、研究發現與活動歷程——僅儲存在你專屬的私有 Supabase 工作區。每位使用者的工作區完全隔離，其他使用者無法存取你的資料。'],
    ['身分驗證',
      '登入功能透過 Google 和 GitHub OAuth 處理，由 Supabase Auth 安全管理。Engineering Playbook 不會儲存或管理密碼。系統僅使用你的電子郵件地址與顯示名稱來關聯你的帳號與工作區。'],
    ['資料分享',
      '你的資料絕不會與任何第三方分享。Engineering Playbook 不會將你的資訊出售、轉讓或揭露給任何外部服務、廣告商或分析提供商。'],
    ['分析與追蹤',
      'Engineering Playbook 不使用任何分析、廣告或行為追蹤工具，不加載任何第三方指令碼。Cookie 僅限於 Supabase 身分驗證所需的範圍。'],
    ['資料匯出與刪除',
      '你可以隨時從設定頁面將完整工作區匯出為 JSON 備份檔案。如需申請帳號或資料刪除，請聯絡 chenpig3100@gmail.com。'],
    ['聯絡方式',
      '如對本隱私權政策有任何疑問，請聯絡 chenpig3100@gmail.com。'],
  ] : [
    ['Your data, your workspace',
      'All workspace data — including research records, notes, tasks, decisions, findings, and activity logs — is stored exclusively in your private Supabase workspace. Each user\'s workspace is fully isolated; no other user can access your data.'],
    ['Authentication',
      'Sign-in is handled through Google and GitHub OAuth, managed securely by Supabase Auth. Engineering Playbook does not store or manage passwords. Only your email address and display name are used to associate your account with your workspace.'],
    ['Data sharing',
      'Your data is never shared with any third party. Engineering Playbook does not sell, transfer, or disclose your information to any external service, advertiser, or analytics provider.'],
    ['Analytics and tracking',
      'Engineering Playbook does not use any analytics, advertising, or behavioral tracking tools. No third-party scripts are loaded. Cookies are limited to those required for Supabase authentication.'],
    ['Data export and deletion',
      'You can export your complete workspace at any time as a JSON backup file from the Settings page. To request account or data deletion, contact chenpig3100@gmail.com.'],
    ['Contact',
      'For questions or concerns about this privacy policy, please contact chenpig3100@gmail.com.'],
  ]

  return (
    <>
      <div className="modal-overlay" onClick={onClose} />
      <div className="modal modal-lg" role="dialog" aria-modal="true">
        <div className="modal-header">
          <b style={{ flex: 1 }}>{isZh ? '隱私權政策' : 'Privacy Policy'}</b>
          <button onClick={onClose} style={{ background: 'none', border: 0, padding: 6, cursor: 'pointer', color: 'var(--muted)' }}>
            <X size={18} />
          </button>
        </div>
        <div className="modal-body modal-body-scroll" style={{ gap: 20 }}>
          <p style={{ margin: 0, fontSize: 13 }}>
            {isZh ? '最後更新：2026 年 12 月' : 'Last updated: December 2026'}
          </p>
          {sections.map(([title, body]) => (
            <div key={title}>
              <p style={{ margin: '0 0 4px', fontWeight: 600, color: 'var(--text)', fontSize: 14 }}>{title}</p>
              <p style={{ margin: 0, fontSize: 14 }}>{body}</p>
            </div>
          ))}
          <p style={{ margin: 0, fontSize: 13, textAlign: 'center' }}>
            © 2026 Bryan Chen. {isZh ? '版權所有。' : 'All rights reserved.'}
          </p>
        </div>
      </div>
    </>
  )
}

export default function SettingsPage() {
  const { t, locale, db, restoreDb } = useApp()
  const { project } = db

  const [showAbout, setShowAbout] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [restoreMsg, setRestoreMsg] = useState('')
  const [restoreErr, setRestoreErr] = useState('')
  const restoreRef = useRef<HTMLInputElement>(null)

  async function handleRestore(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const confirmed = window.confirm(
      locale === 'zh-TW'
        ? `還原 JSON 將會完全覆蓋目前所有資料，此操作無法復原。\n\n確定要繼續嗎？`
        : `Restoring will permanently overwrite all current data. This cannot be undone.\n\nAre you sure you want to continue?`
    )
    if (!confirmed) {
      e.target.value = ''
      return
    }
    setRestoreErr('')
    setRestoreMsg('')
    try {
      const data = JSON.parse(await file.text()) as State
      const err = await restoreDb(data)
      if (err) setRestoreErr(err)
      else setRestoreMsg(locale === 'zh-TW' ? '還原成功' : 'Restored successfully')
    } catch {
      setRestoreErr(locale === 'zh-TW' ? 'JSON 格式無效' : 'Invalid JSON file')
    }
    setTimeout(() => { setRestoreMsg(''); setRestoreErr('') }, 4000)
    e.target.value = ''
  }

  return (
    <>
      <div className="heading">
        <div><h1>{t('Settings')}</h1></div>
      </div>
      <section>
        <h2>{project.name} · v{project.version}</h2>
        <p>{project.description}</p>

        <h3>{t('Backup and recovery')}</h3>
        <p>
          {locale === 'zh-TW'
            ? 'JSON 包含所有紀錄、版本與附件參照，資料僅保存在此私有工作區。'
            : 'JSON includes all records, revisions, and attachment references. Files remain in this private workspace.'}
        </p>
        <div className="tools">
          <button onClick={() => download('playbook.json', db)}>
            <Download size={16} />{t('Export JSON')}
          </button>
          <button onClick={() => restoreRef.current?.click()}>{t('Restore JSON')}</button>
          <input
            ref={restoreRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleRestore}
          />
        </div>
        {restoreMsg && <p style={{ color: '#0a9d75', margin: '8px 0 0' }}>{restoreMsg}</p>}
        {restoreErr && <p style={{ color: '#d75045', margin: '8px 0 0' }}>{restoreErr}</p>}

        <h3>{t('About')}</h3>
        <div className="about-links">
          <button className="about-link" onClick={() => setShowAbout(true)}>
            <Info />
            {locale === 'zh-TW' ? '關於我們' : 'About us'}
          </button>
          <button className="about-link" onClick={() => setShowPrivacy(true)}>
            <Shield />
            {t('Privacy policy')}
          </button>
          <a className="about-link" href="mailto:chenpig3100@gmail.com">
            <Mail />
            {t('Report an issue')}
          </a>
        </div>

        <p className="copyright">© 2026 Bryan Chen. {locale === 'zh-TW' ? '版權所有。' : 'All rights reserved.'}</p>
      </section>

      {showAbout && <AboutModal locale={locale} onClose={() => setShowAbout(false)} />}
      {showPrivacy && <PrivacyModal locale={locale} onClose={() => setShowPrivacy(false)} />}
    </>
  )
}
