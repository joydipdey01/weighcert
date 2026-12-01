'use client'
import Link from 'next/link'
import { useT } from '@/components/Providers'
const R = [{ l: 5, i: '5.000', e: 0, m: 2.5 }, { l: 10, i: '10.002', e: 2, m: 5 }, { l: 20, i: '20.010', e: 10, m: 7.5 }]
export default function HomeView({ user, role }: { user: boolean; role: string }) {
  const { t } = useT()
  return (<><div className="wrap hero"><div><h1>{t('h1')}</h1><p>{t('sub')}</p>
    <div className="row">{user ? (<><Link href="/dashboard/new" className="btn">{t('newReport')}</Link><Link href="/dashboard" className="btn alt">{t('reports')}</Link>{(role === 'approver' || role === 'admin') && <Link href="/dashboard/review" className="btn alt">{t('review')}</Link>}</>) : (<><Link href="/signup" className="btn">{t('cta')}</Link><Link href="/login" className="btn alt">{t('login')}</Link></>)}</div></div>
    <div className="cert live" aria-label="Sample test result"><div className="ch2"><b>{t('classW')} III · {t('maxW')} 30 kg · e = 5 g</b><span className="chip">OIML R 76-1</span></div>
      {R.map((r, k) => { const bad = Math.abs(r.e) > r.m, x = Math.max(4, Math.min(96, 50 + (r.e / r.m) * 40)); return (
        <div className="mrow" key={r.l} style={{ '--d': `${0.3 + k * 0.5}s` } as React.CSSProperties}>
          <div><b>{r.l} kg</b><small>{r.i}</small></div><div className="meter" aria-hidden><i className={bad ? 'bad' : ''} style={{ '--x': `${x}%` } as React.CSSProperties} /></div>
          <div className={bad ? 'fail' : 'pass'}>{r.e > 0 ? '+' : ''}{r.e} g<small>±{r.m} g</small></div></div>) })}
      <p className="note">{t('meterNote')}</p><div className="verdict bad">{t('nonc20')}</div></div></div>
    <div className="ruler" aria-hidden />
    <div className="wrap sec grid3" style={{ borderTop: 0 }}>{['1', '2', '3'].map(n => <div key={n}><h3>{t(`f${n}t`)}</h3><p>{t(`f${n}d`)}</p></div>)}</div></>)
}
