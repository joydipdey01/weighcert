'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import { useT } from '@/components/Providers'
export default function Review() {
  const { t } = useT()
  const [rows, setRows] = useState<any[]>([]), [msg, setMsg] = useState('')
  useEffect(() => { supabase().from('reports').select('id,manufacturer,model,class,verdict,created_at').eq('status', 'submitted').order('created_at').then(({ data }) => setRows(data ?? [])) }, [])
  async function decide(id: string, status: 'approved' | 'rejected') {
    const sb = supabase(), note = prompt(t('note')) ?? '', { data: { user } } = await sb.auth.getUser()
    const { data, error } = await sb.from('reports').update({ status, reviewer_note: note || null, reviewed_by: user?.id }).eq('id', id).select('id')
    if (error || !data?.length) return setMsg(t('needRole'))
    setRows(rows.filter(r => r.id !== id))
  }
  return (<div className="wrap sec"><h2>{t('queue')}</h2>{msg && <p className="err" role="alert">{msg}</p>}<div className="sheet">{!rows.length ? <p>{t('nothing')}</p> : <table><thead><tr><th>{t('instrument')}</th><th>{t('verdictL')}</th><th>{t('date')}</th><th></th></tr></thead><tbody>
    {rows.map(r => <tr key={r.id}><td><Link href={`/dashboard/report/${r.id}`}>{r.manufacturer} {r.model}</Link></td><td className={r.verdict === 'COMPLIANT' ? 'pass' : 'fail'}>{t(r.verdict === 'COMPLIANT' ? 'compliant' : 'noncompliant')}</td><td>{new Date(r.created_at).toLocaleDateString('en-IN')}</td>
      <td><button className="btn sm" onClick={() => decide(r.id, 'approved')}>{t('approve')}</button> <button className="btn alt sm" onClick={() => decide(r.id, 'rejected')}>{t('reject')}</button></td></tr>)}</tbody></table>}</div></div>)
}
