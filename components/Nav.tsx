'use client'
import Link from 'next/link'
import { useT, Controls } from './Providers'
export function Nav({ user, role }: { user: boolean; role: string }) {
  const { t } = useT()
  return (<header className="nav"><div className="wrap"><Link href="/" className="logo"><span className="mark">W</span><span>Weigh<b>Cert</b></span></Link>
    <nav>{user ? (<><Link href="/dashboard">{t('reports')}</Link><Link href="/dashboard/new">{t('newReport')}</Link>{(role === 'approver' || role === 'admin') && <Link href="/dashboard/review">{t('review')}</Link>}
      <Controls /><form action="/auth/signout" method="post"><button className="out"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>{t('logout')}</button></form></>)
      : (<><Controls /><Link href="/login">{t('login')}</Link><Link href="/signup" className="btn">{t('signup')}</Link></>)}</nav></div></header>)
}
export function Footer() {
  const { t } = useT()
  return (<footer className="foot"><div className="wrap"><span>© {new Date().getFullYear()} Joydip Dey. {t('rights')}</span>
    <Link href="/legal/privacy">{t('privacy')}</Link><Link href="/legal/cookies">{t('cookies')}</Link><Link href="/legal/terms">{t('terms')}</Link>
    <a className="btn alt sm" href="mailto:deyjoydip12@gmail.com">{t('contact')}</a></div></footer>)
}
