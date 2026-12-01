'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { useT } from './Providers'
function Pw({ id, label, value, set, auto, min }: { id: string; label: string; value: string; set: (v: string) => void; auto: string; min?: number }) {
  const { t } = useT(), [show, setShow] = useState(false)
  return (<><label htmlFor={id}>{label}</label><div className="pw"><input id={id} type={show ? 'text' : 'password'} required minLength={min} autoComplete={auto} value={value} onChange={e => set(e.target.value)} />
    <button type="button" className="eye" aria-label={t(show ? 'hidePw' : 'showPw')} aria-pressed={show} onClick={() => setShow(!show)}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {show ? <path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3 3.6M6.6 6.7C3.7 8.5 2 12 2 12s4 6 10 6c1.4 0 2.700-.3 3.900-.8M9.900 9.900a3 3 0 0 0 4.200 4.200" /> : <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>}</svg></button></div></>)
}
export default function AuthForm({ mode }: { mode: 'login' | 'signup' | 'reset' }) {
  const { t } = useT(), router = useRouter(), sb = supabase()
  const [step, setStep] = useState<'form' | 'otp' | 'pass'>('form')
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [pw2, setPw2] = useState(''), [phone, setPhone] = useState(''), [code, setCode] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const done = () => { router.push('/dashboard'); router.refresh() }
  const setting = (mode === 'signup' && step === 'form') || step === 'pass'
  async function go(e: React.FormEvent) {
    e.preventDefault(); setErr('')
    if (setting) { if (pw !== pw2) return setErr(t('mismatch')); if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return setErr(t('weakPw')) }
    if (mode === 'signup' && step === 'form' && phone.trim() && !/^\+?[0-9 ()-]{7,15}$/.test(phone.trim())) return setErr(t('badPhone'))
    setBusy(true)
    let msg = ''
    if (step === 'form') {
      if (mode === 'login') { const r = await sb.auth.signInWithPassword({ email, password: pw }); if (!r.error) return done(); msg = t('badLogin') }
      else { const r = mode === 'signup' ? await sb.auth.signUp({ email, password: pw, options: { data: phone.trim() ? { phone: phone.trim() } : {} } }) : await sb.auth.resetPasswordForEmail(email); if (r.error) msg = r.error.message; else setStep('otp') }
    } else if (step === 'otp') {
      const r = await sb.auth.verifyOtp({ email, token: code.trim(), type: mode === 'signup' ? 'signup' : 'recovery' })
      if (r.error) msg = t('badCode'); else if (mode === 'signup') return done(); else setStep('pass')
    } else { const r = await sb.auth.updateUser({ password: pw }); if (r.error) msg = r.error.message; else return done() }
    setErr(msg); setBusy(false)
  }
  const title = mode === 'login' ? t('login') : mode === 'signup' ? t('signup') : t('forgot')
  return (<form className="card" onSubmit={go} noValidate={false}><h2>{title}</h2>
    <label htmlFor="e">{t('email')}</label><input id="e" type="email" required autoComplete="email" disabled={step !== 'form'} value={email} onChange={x => setEmail(x.target.value)} />
    {((step === 'form' && mode !== 'reset') || step === 'pass') && <Pw id="p" label={t(step === 'pass' ? 'newpass' : 'password')} value={pw} set={setPw} auto={mode === 'login' ? 'current-password' : 'new-password'} min={setting ? 8 : undefined} />}
    {setting && <Pw id="p2" label={t('confirm')} value={pw2} set={setPw2} auto="new-password" min={8} />}
    {mode === 'signup' && step === 'form' && <><label htmlFor="ph">{t('phone')} ({t('optional')})</label><input id="ph" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={phone} onChange={x => setPhone(x.target.value)} /></>}
    {step === 'otp' && <><p>{t('sent')}</p><label htmlFor="c">{t('code')}</label><input id="c" required inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={x => setCode(x.target.value)} /></>}
    {mode === 'signup' && step === 'form' && <p style={{ fontSize: '.85rem' }}>{t('agree1')} <Link href="/legal/terms">{t('terms')}</Link> {t('and')} <Link href="/legal/privacy">{t('privacy')}</Link>.</p>}
    {err && <p className="err" role="alert">{err}</p>}
    <button className="btn" disabled={busy} aria-busy={busy} style={{ width: '100%', marginTop: 12 }}>{busy ? <><span className="spin" aria-hidden />{t(step === 'otp' ? 'busyVerify' : step === 'pass' ? 'busyPass' : mode === 'login' ? 'busyLogin' : mode === 'signup' ? 'busySignup' : 'busyCode')}</> : step === 'otp' ? t('verify') : step === 'pass' ? t('newpass') : mode === 'reset' ? t('sendcode') : title}</button>
    <p style={{ fontSize: '.9rem' }}>{mode === 'login' ? <><Link href="/reset">{t('forgot')}</Link> · <Link href="/signup">{t('signup')}</Link></> : <Link href="/login">{t('login')}</Link>}</p></form>)
}
