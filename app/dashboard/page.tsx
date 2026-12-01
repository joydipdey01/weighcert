'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { useT } from '@/components/Providers'
export default function Dash() {
  const { t } = useT(), [rows, setRows] = useState<any[] | null>(null), [q, setQ] = useState('')
  useEffect(() => { supabase().from('reports').select('id,manufacturer,model,class,verdict,status,created_at').order('created_at', { ascending: false }).then(({ data }) => setRows(data ?? [])) }, [])
  const f = (rows ?? []).filter(r => `${r.manufacturer} ${r.model} ${r.verdict} ${r.status}`.toLowerCase().includes(q.toLowerCase()))
  return (<div className="wrap sec"><h2>{t('reports')}</h2>
    <input aria-label={t('search')} placeholder={t('search')} value={q} onChange={e => setQ(e.target.value)} style={{ maxWidth: 360, marginBottom: 16 }} />
    <div className="sheet">{!f.length ? <p>{rows ? t('none') : <span className="spin" role="status" aria-label={t('loading')} />}</p> : <table className="stack"><thead><tr><th>{t('instrument')}</th><th>{t('classW')}</th><th>{t('verdictL')}</th><th>{t('status')}</th><th>{t('date')}</th></tr></thead><tbody>
      {f.map(r => <tr key={r.id}><td data-l={t('instrument')}><Link href={`/dashboard/report/${r.id}`}>{r.manufacturer} {r.model}</Link></td><td data-l={t('classW')}>{r.class}</td><td data-l={t('verdictL')} className={r.verdict === 'COMPLIANT' ? 'pass' : 'fail'}>{t(r.verdict === 'COMPLIANT' ? 'compliant' : 'noncompliant')}</td><td data-l={t('status')}><span className="badge">{t(r.status)}</span></td><td data-l={t('date')}>{new Date(r.created_at).toLocaleDateString('en-IN')}</td></tr>)}</tbody></table>}</div>
    <p><Link className="btn" href="/dashboard/new">{t('newReport')}</Link></p></div>)
}
