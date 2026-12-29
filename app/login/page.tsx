'use client'

import { useSearchParams } from 'next/navigation'
import { useApp } from '@/app/providers'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" style={{ strokeWidth: 0 }}>
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

export default function LoginPage() {
  const { signIn, signInAsGuest, locale } = useApp()
  const params = useSearchParams()
  const error = params.get('error')

  function handleGuestSignIn() {
    const confirmed = window.confirm(
      locale === 'zh-TW'
        ? '訪客模式下所有資料僅保存在記憶體中，關閉頁面後將會消失。\n\n確定要以訪客身分繼續嗎？'
        : 'In guest mode, all data is stored in memory only and will be lost when you close the page.\n\nContinue as guest?'
    )
    if (confirmed) signInAsGuest()
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <i style={{ background: '#2c68ed', color: 'white', borderRadius: 12 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" width="36" height="36" strokeWidth="1.8">
              <rect x="2" y="3" width="20" height="14" rx="2"/>
              <path d="M8 21h8M12 17v4"/>
            </svg>
          </i>
          <span>Engineering Playbook</span>
        </div>
        <h1>Welcome back</h1>
        <p>Sign in to your engineering workspace</p>
        {error && (
          <p style={{ color: '#d75045', background: '#fdf2f2', border: '1px solid #f5c6c6', borderRadius: 8, padding: '8px 12px', fontSize: 14 }}>
            Sign-in failed. Please try again.
          </p>
        )}
        <div className="auth-buttons">
          <button className="auth-btn" onClick={() => signIn('google')}>
            <GoogleIcon />
            Continue with Google
          </button>
          <button className="auth-btn" onClick={() => signIn('github')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ strokeWidth: 0 }}>
              <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12c0-5.523-4.477-10-10-10z"/>
            </svg>
            Continue with GitHub
          </button>
          <button className="auth-guest" onClick={handleGuestSignIn}>
            Continue as guest
          </button>
        </div>
      </div>
    </div>
  )
}
