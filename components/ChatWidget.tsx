'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useT } from './Providers'
type M = { role: 'user' | 'assistant'; content: string; cta?: boolean }
const Ico = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
const SPK = 'M11 5L6 9H2v6h4l5 4z', ON = SPK + 'M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14', OFF = SPK + 'M17 9l5 6M22 9l-5 6'
const clean = (s: string) => s.replace(/\*\*/g, '').replace(/^#+\s*/gm, '').replace(/^\s*[-*]\s+/gm, '• ')
export default function ChatWidget({ loggedIn }: { loggedIn: boolean }) {
  const { t, lang } = useT()
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [busy, setBusy] = useState(false), [rec, setRec] = useState(false), [say, setSay] = useState(false), [msgs, setMsgs] = useState<M[]>([]), [capped, setCapped] = useState(false)
  const locked = capped && !loggedIn, end = useRef<HTMLDivElement>(null), tag = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }[lang]
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [msgs, busy, open])
  const stop = () => { try { speechSynthesis.cancel() } catch {} }
  async function ask(text: string, voice = false) {
    if (!text.trim() || busy || locked) return
    const next = [...msgs, { role: 'user' as const, content: text }]; setMsgs(next); setQ(''); setBusy(true)
    let reply = '', limit = false
    try { const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang, messages: next.filter(m => !m.cta).map(({ role, content }) => ({ role, content })) }) }); const d = await r.json().catch(() => ({})); reply = d.reply; limit = !!d.limit } catch {}
    if (limit) { setCapped(true); setMsgs([...next, { role: 'assistant', content: t('guestLimit'), cta: true }]); setBusy(false); return }
    reply ||= 'The assistant is unavailable. Please try again shortly.'
    setMsgs([...next, { role: 'assistant', content: reply }]); setBusy(false)
    if ((voice || say) && 'speechSynthesis' in window) { stop(); const u = new SpeechSynthesisUtterance(clean(reply)); u.lang = tag; speechSynthesis.speak(u) }
  }
  function mic() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return setMsgs(m => [...m, { role: 'assistant', content: 'Voice input is not supported in this browser. Try Chrome or Edge.' }])
    const r = new SR(); r.lang = tag; r.onresult = (e: any) => ask(e.results[0][0].transcript, true); r.onend = () => setRec(false); r.onerror = () => setRec(false); r.start(); setRec(true)
  }
  return (<div className="chat">{open && <div className="chatbox" role="dialog" aria-label={t('assistant')}>
    <div className="ch"><span className="mark">W</span><div><b>{t('assistant')}</b><small><span className="dot" />{t('online')} · {t(say ? 'voiceOn' : 'voiceOff')}</small></div>
      <div className="sp"><button className={`ic ${say ? 'on' : ''}`} aria-pressed={say} title={t(say ? 'voiceOn' : 'voiceOff')} aria-label={t(say ? 'voiceOn' : 'voiceOff')} onClick={() => { if (say) stop(); setSay(!say) }}><Ico d={say ? ON : OFF} /></button>
        <button className="ic" title={t('newchat')} aria-label={t('newchat')} onClick={() => { stop(); setMsgs([]) }}><Ico d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></button>
        <button className="ic" aria-label="Close" onClick={() => { stop(); setOpen(false) }}><Ico d="M6 6l12 12M18 6L6 18" /></button></div></div>
    <div className="msgs" aria-live="polite"><p className="m a">{t('chatHi')}</p>
      {!msgs.length && <div className="chips"><button onClick={() => ask(t('q1'))}>{t('q1')}</button><button onClick={() => ask(t('q2'))}>{t('q2')}</button></div>}
      {msgs.map((m, i) => m.cta ? (!loggedIn && <div key={i} className="m a"><p style={{ margin: '0 0 10px' }}>{m.content}</p><div className="cta"><Link href="/signup" className="btn sm" onClick={() => setOpen(false)}>{t('signup')}</Link><Link href="/login" className="btn alt sm" onClick={() => setOpen(false)}>{t('login')}</Link></div></div>) : <p key={i} className={`m ${m.role === 'user' ? 'u' : 'a'}`}>{clean(m.content)}</p>)}{busy && <div className="m a typing" role="status" aria-label={t('thinking')}><i /><i /><i /></div>}
      {rec && <p className="m a">{t('listening')}</p>}
      {!loggedIn && !locked && <p><Link href="/signup" className="btn sm">{t('guest')}</Link></p>}<div ref={end} /></div>
    <form className="cf" onSubmit={e => { e.preventDefault(); ask(q) }}><button type="button" className={`ic ${rec ? 'on rec' : ''}`} aria-label="Voice input" disabled={locked} onClick={mic}><Ico d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" /></button>
      <input aria-label={t('typeq')} value={q} maxLength={1000} disabled={locked} onChange={x => setQ(x.target.value)} placeholder={t('typeq')} /><button className="ic send" aria-label={t('send')} disabled={!q.trim() || busy || locked}><Ico d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></button></form></div>}
    <button className="btn fab" onClick={() => setOpen(!open)} aria-expanded={open}><Ico d="M21 12a8 8 0 0 1-11.5 7.2L4 21l1.8-5.5A8 8 0 1 1 21 12z" />{t('ask')}</button></div>)
}
