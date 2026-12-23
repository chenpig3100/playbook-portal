'use client'

import { Download, Moon, Sun } from 'lucide-react'
import { useApp } from '@/app/providers'
import { initial } from '@/lib/model'

function download(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'text/plain' }),
  )
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export default function SettingsPage() {
  const { t, dark, setDark, locale } = useApp()
  const { project } = initial

  const themeLabel = locale === 'zh-TW'
    ? (dark ? '淺色模式' : '深色模式')
    : (dark ? 'Light' : 'Dark') + ' mode'

  return (
    <>
      <div className="heading">
        <div><h1>{t('Settings')}</h1></div>
      </div>
      <section>
        <h2>{project.name} · v{project.version}</h2>
        <p>{project.description}</p>
        <div className="tools">
          <button disabled>{t('Edit project and criteria')}</button>
          <button onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}{themeLabel}
          </button>
        </div>

        <h3>{t('Backup and recovery')}</h3>
        <p>
          JSON includes records, revisions and attachment references.
          Files remain in this private workspace.
        </p>
        <div className="tools">
          <button onClick={() => download('playbook.json', initial)}>
            <Download size={16} />{t('Export JSON')}
          </button>
          <button disabled>{t('Restore JSON')}</button>
        </div>
      </section>
    </>
  )
}
