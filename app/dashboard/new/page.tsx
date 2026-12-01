'use client'
import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { useT } from '@/components/Providers'
import { num, wRow, repeat, discr, type Cls } from '@/lib/r76'
type R = { a: string; b: string; c: string; d: string }
type Res = { t: string; ok: boolean } | null
const blank = (): R => ({ a: '', b: '', c: '', d: '' })
const K = ['a', 'b', 'c', 'd'] as const
function Grid({ title, hint, cols, rows, set, res, foot }: { title: string; hint: string; cols: string[]; rows: R[]; set: (r: R[]) => void; res?: (r: R) => Res; foot?: React.ReactNode }) {
  const { t } = useT()
  return (<section className="sec2"><h3>{title}</h3><p className="hint">{hint}</p><div className="sheet"><table className="stack"><thead><tr>{cols.map(c => <th key={c}>{c}</th>)}{res && <th>{t('result')}</th>}</tr></thead><tbody>
    {rows.map((r, i) => { const x = res?.(r); return (<tr key={i}>{cols.map((c, j) => <td key={c} data-l={c}><input aria-label={`${c} ${i + 1}`} inputMode="decimal" value={r[K[j]]} onChange={e => set(rows.map((y, k) => k === i ? { ...y, [K[j]]: e.target.value } : y))} /></td>)}{res && <td data-l={t('result')} className={x ? (x.ok ? 'pass' : 'fail') : ''}>{x?.t}</td>}</tr>) })}</tbody></table>
    <p><button type="button" className="btn alt sm" onClick={() => set([...rows, blank()])}>{t('addrow')}</button></p>{foot}</div></section>)
}
export default function NewReport() {
  const { t, lang } = useT()
  const [f, setF] = useState({ manufacturer: '', model: '', cls: 'III' as Cls, max: '30', e: '5' })
  const [w, setW] = useState([blank()]), [ec, setEc] = useState([blank()]), [rp, setRp] = useState([blank(), blank(), blank()]), [ds, setDs] = useState([blank()])
  const [ai, setAi] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [out, setOut] = useState<{ verdict: string; fb: string } | null>(null)
  const set = (k: string, v: string) => setF({ ...f, [k]: v }), e = num(f.e) ?? 0
  const lr = (r: R) => { const l = num(r.a), i = num(r.b); return l != null && i != null && e > 0 ? { ...r, ...wRow(f.cls, e, l, i) } : null }
  const show = (x: ReturnType<typeof lr>): Res => x ? { t: `${t(x.pass ? 'pass' : 'fail')}: ${x.errG > 0 ? '+' : ''}${x.errG} g (${t('limit')} ±${x.mpe} g)`, ok: x.pass } : null
  const dr = (r: R) => { const a = num(r.c), b = num(r.d); return a != null && b != null && e > 0 ? { ...r, ...discr(e, a, b) } : null }
  const wr = w.map(lr).filter(Boolean) as NonNullable<ReturnType<typeof lr>>[], er = ec.map(lr).filter(Boolean) as typeof wr
  const inds = rp.map(r => num(r.b)).filter((x): x is number => x != null), l0 = num(rp[0].a)
  const rr = l0 != null && inds.length >= 3 && e > 0 ? repeat(f.cls, e, l0, inds) : null
  const dd = ds.map(dr).filter(Boolean) as NonNullable<ReturnType<typeof dr>>[]
  const bad = wr.filter(p => !p.pass).length + er.filter(p => !p.pass).length + (rr && !rr.pass ? 1 : 0) + dd.filter(p => !p.pass).length
  const verdict = bad ? 'NON-COMPLIANT' : 'COMPLIANT', ready = wr.length > 0
  async function save() {
    if (!ready || !f.manufacturer || !f.model || !((num(f.max) ?? 0) > 0)) return setErr(t('fillIn'))
    setErr(''); setBusy(true)
    try {
      const r = await fetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, lang, ai, weighing: w, eccentricity: ec, repeatability: rp, discrimination: ds }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) setErr(d.error || t('saveErr')); else setOut({ verdict: d.verdict, fb: d.fb || '' })
    } catch { setErr(t('saveErr')) }
    setBusy(false)
  }
  return (<div className="wrap sec"><h2>{t('newReport')}</h2>
    <div className="form2">
      <div><label htmlFor="m1">{t('manufacturer')}</label><input id="m1" value={f.manufacturer} onChange={x => set('manufacturer', x.target.value)} /></div>
      <div><label htmlFor="m2">{t('model')}</label><input id="m2" value={f.model} onChange={x => set('model', x.target.value)} /></div>
      <div><label htmlFor="c">{t('cls')}</label><select id="c" value={f.cls} onChange={x => set('cls', x.target.value)}>{['I', 'II', 'III', 'IIII'].map(c => <option key={c}>{c}</option>)}</select></div>
      <div><label htmlFor="mx">{t('maxcap')}</label><input id="mx" inputMode="decimal" value={f.max} onChange={x => set('max', x.target.value)} /></div>
      <div><label htmlFor="ee">{t('eint')}</label><input id="ee" inputMode="decimal" value={f.e} onChange={x => set('e', x.target.value)} /></div></div>
    <Grid title={`1. ${t('t1')}`} hint={t('hint1')} cols={[t('load'), t('ind')]} rows={w} set={setW} res={r => show(lr(r))} />
    <Grid title={`2. ${t('t2')}`} hint={t('hint2')} cols={[t('load'), t('ind')]} rows={ec} set={setEc} res={r => show(lr(r))} />
    <Grid title={`3. ${t('t3')}`} hint={t('hint3')} cols={[t('load'), t('ind')]} rows={rp} set={setRp}
      foot={rr && <p className={rr.pass ? 'pass' : 'fail'}>{t(rr.pass ? 'pass' : 'fail')}: {t('spread')} {rr.spread} g, {t('limit')} ±{rr.mpe} g</p>} />
    <Grid title={`4. ${t('t4')}`} hint={t('hint4')} cols={[t('load'), t('extra'), t('before'), t('after')]} rows={ds} set={setDs}
      res={r => { const x = dr(r); return x ? { t: `${t(x.pass ? 'pass' : 'fail')}: ${t('rise')} ${x.rise} g`, ok: x.pass } : null }} />
    {ready && <div className={`verdict ${bad ? 'bad' : 'ok'}`} role="status">{bad ? t('badN').replace('{n}', String(bad)) : t('okAll')}</div>}
    <label className="chk"><input type="checkbox" checked={ai} onChange={x => setAi(x.target.checked)} />{t('aiTick')}</label>
    {err && <p className="err" role="alert">{err}</p>}
    <button className="btn" disabled={busy} aria-busy={busy} onClick={save}>{busy ? <><span className="spin" aria-hidden />{t('busySave')}</> : t('save')}</button>
    {out && <div className="sheet" style={{ marginTop: 24 }}><h3>{t(out.verdict === 'COMPLIANT' ? 'compliant' : 'noncompliant')}</h3>{out.fb && <p style={{ whiteSpace: 'pre-wrap' }}>{out.fb}</p>}<Link href="/dashboard">{t('reports')}</Link></div>}</div>)
}
