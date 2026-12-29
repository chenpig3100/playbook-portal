'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Layers,
  LayoutGrid,
  Map,
  FlaskConical,
  GraduationCap,
  ListChecks,
  NotebookText,
  Package,
  GitBranch,
  SquareTerminal,
  History,
  Settings,
  PanelLeft,
  LogOut,
} from 'lucide-react'
import { useApp } from '@/app/providers'

const navItems = [
  { label: 'Overview',          href: '/',             icon: LayoutGrid    },
  { label: 'Roadmap',           href: '/roadmap',      icon: Map           },
  { label: 'Research',          href: '/research',     icon: FlaskConical  },
  { label: 'Learning',          href: '/learning',     icon: GraduationCap },
  { label: 'Tasks',             href: '/tasks',        icon: ListChecks    },
  { label: 'Research Findings', href: '/findings',     icon: NotebookText  },
  { label: 'Deliverables',      href: '/deliverables', icon: Package       },
  { label: 'Decision Records',  href: '/decisions',    icon: GitBranch     },
  { label: 'Context Generator', href: '/context',      icon: SquareTerminal},
  { label: 'Activity History',  href: '/history',      icon: History       },
  { label: 'Settings',          href: '/settings',     icon: Settings      },
]

const groups = ['Workspace', 'Knowledge', 'Project management']
// Group headers appear before indices 0, 5, 8
const groupAt: Record<number, string> = { 0: groups[0], 5: groups[1], 8: groups[2] }

export function Sidebar() {
  const { t, small, setSmall, user, guestMode, signOut, locale } = useApp()
  const pathname = usePathname()

  async function handleSignOut() {
    const confirmed = window.confirm(
      locale === 'zh-TW' ? '確定要登出嗎？' : 'Sign out of your account?'
    )
    if (confirmed) await signOut()
  }

  return (
    <aside>
      {/* Brand */}
      <Link href="/" className="brand" style={{ textDecoration: 'none' }}>
        <i><Layers /></i>
        <span>Engineering Playbook</span>
      </Link>

      {/* Navigation */}
      {navItems.map(({ label, href, icon: Icon }, i) => {
        const active = pathname === href
        return (
          <div key={href}>
            {groupAt[i] && <h4>{t(groupAt[i])}</h4>}
            <Link href={href} style={{ textDecoration: 'none' }}>
              <button title={t(label)} className={active ? 'active' : ''}>
                <Icon />
                <span>{t(label)}</span>
              </button>
            </Link>
          </div>
        )
      })}

      {/* User */}
      <div className="user">
        <i>{guestMode ? 'GU' : (user?.user_metadata?.name ?? user?.email ?? 'BC').slice(0, 2).toUpperCase()}</i>
        <span>
          {guestMode ? (locale === 'zh-TW' ? '訪客' : 'Guest') : (user?.user_metadata?.name ?? user?.email ?? 'Bryan Chen')}
          <small>{guestMode ? (locale === 'zh-TW' ? '訪客工作區' : 'Guest workspace') : t('Personal workspace')}</small>
        </span>
        <button className="signout" onClick={handleSignOut} title={t('Sign out')}>
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  )
}
