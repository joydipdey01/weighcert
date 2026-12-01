'use client'
import { useT } from './Providers'
import DownloadPdf from './DownloadPdf'
export default function ReportView({ r }: { r: any }) {
  const { t } = useT(), p = r.points ?? {}, pf = (b: boolean) => <b className={b ? 'pass' : 'fail'}>{t(b ? 'pass' : 'fail')}</b>
  const tbl = (rows?: any[]) => rows?.length ? <table><thead><tr><th>{t('load')}</th><th>{t('ind')}</th><th>{t('error')}</th><th>{t('mpe')}</th><th>{t('result')}</th></tr></thead><tbody>
    {rows.map((x, i) => <tr key={i}><td>{x.a}</td><td>{x.b}</td><td>{x.errG}</td><td>±{x.mpe}</td><td>{pf(x.pass)}</td></tr>)}</tbody></table> : <p>{t('notTested')}</p>
  return (<div className="wrap sec"><h2>{t('testrep')}: {r.manufacturer} {r.model}</h2>
    <p>{t('classW')} {r.class} · {t('maxW')} {r.max_kg} kg · e = {r.e_g} g · {new Date(r.created_at).toLocaleString('en-IN')} · {t('repid')}: {r.id}</p>
    <div className={`verdict ${r.verdict === 'COMPLIANT' ? 'ok' : 'bad'}`}>{t(r.verdict === 'COMPLIANT' ? 'compliant' : 'noncompliant')} · {t('status')}: {t(r.status)}{r.reviewer_note ? ` · ${r.reviewer_note}` : ''}</div>
    <div className="sheet"><h3>{t('t1')}</h3>{tbl(p.weighing)}<h3 style={{ marginTop: 24 }}>{t('t2')}</h3>{tbl(p.eccentricity)}
      <h3 style={{ marginTop: 24 }}>{t('t3')}</h3>{p.repeatability ? <p>{p.repeatability.load} kg · {p.repeatability.inds.join(', ')} kg · {t('spread')} {p.repeatability.spread} g · {t('limit')} ±{p.repeatability.mpe} g: {pf(p.repeatability.pass)}</p> : <p>{t('notTested')}</p>}
      <h3 style={{ marginTop: 24 }}>{t('t4')}</h3>{p.discrimination?.length ? <table><thead><tr><th>{t('load')}</th><th>{t('extra')}</th><th>{t('rise')} (g)</th><th>{t('result')}</th></tr></thead><tbody>{p.discrimination.map((x: any, i: number) => <tr key={i}><td>{x.a}</td><td>{x.b}</td><td>{x.rise}</td><td>{pf(x.pass)}</td></tr>)}</tbody></table> : <p>{t('notTested')}</p>}</div>
    {r.ai_feedback && <div className="sheet" style={{ marginTop: 16 }}><h3>{t('aiGuide')}</h3><p style={{ whiteSpace: 'pre-wrap' }}>{r.ai_feedback}</p></div>}
    <DownloadPdf id={r.id} /></div>)
}
