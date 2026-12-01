import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { groq, BASE, langName } from '@/lib/groq'
import { limited } from '@/lib/limit'
import { num, wRow, repeat, discr, type Cls } from '@/lib/r76'
export const dynamic = 'force-dynamic'
type Row = Record<string, unknown>
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.slice(0, 60).filter(x => x && typeof x === 'object') : [])
const n = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? num(String(v)) : null)
const bad = (m: string, s = 400) => NextResponse.json({ error: m }, { status: s })
export async function POST(req: Request) {
  const { data: { user } } = await (await supabaseServer()).auth.getUser()
  if (!user) return bad('Login required', 401)
  if (limited('rep' + user.id, 10)) return bad('Too many requests. Please wait a minute.', 429)
  if (limited('repd' + user.id, 100, 86400000)) return bad('Daily report limit reached. Please try again tomorrow.', 429)
  const raw = await req.text().catch(() => '')
  if (raw.length > 60000) return bad('Too large', 413)
  let b: any = null
  try { b = JSON.parse(raw) } catch {}
  if (!b || typeof b !== 'object') return bad('Bad request')
  const cls = (['I', 'II', 'III', 'IIII'].includes(b.cls) ? b.cls : null) as Cls | null, max = n(b.max), e = n(b.e)
  const mf = String(b.manufacturer ?? '').trim().slice(0, 100), md = String(b.model ?? '').trim().slice(0, 100)
  if (!cls || !max || !e || max <= 0 || e <= 0 || e > max * 1000 || !mf || !md) return bad('Invalid instrument details.')
  const lr = (r: Row) => { const l = n(r.a), i = n(r.b); return l != null && i != null && l >= 0 && l <= max && i >= 0 && i <= max * 2 ? { a: String(l), b: String(i), ...wRow(cls, e, l, i) } : null }
  const weighing = rows(b.weighing).map(lr).filter(Boolean) as NonNullable<ReturnType<typeof lr>>[]
  const eccentricity = rows(b.eccentricity).map(lr).filter(Boolean)
  const rp = rows(b.repeatability), l0 = rp.length ? n(rp[0].a) : null
  const inds = rp.map(r => n(r.b)).filter((x): x is number => x != null && x >= 0 && x <= max * 2)
  const repeatability = l0 != null && l0 >= 0 && l0 <= max && inds.length >= 3 ? repeat(cls, e, l0, inds) : null
  const discrimination = rows(b.discrimination).map(r => { const c = n(r.c), d = n(r.d); return c != null && d != null && c >= 0 && d >= 0 && c <= max * 2 && d <= max * 2 ? { a: String(n(r.a) ?? ''), b: String(n(r.b) ?? ''), ...discr(e, c, d) } : null }).filter(Boolean) as { pass: boolean }[]
  if (!weighing.length) return bad('Add at least one valid weighing reading.')
  const fails = weighing.filter(p => !p.pass).length + (eccentricity as { pass: boolean }[]).filter(p => !p.pass).length + (repeatability && !repeatability.pass ? 1 : 0) + discrimination.filter(p => !p.pass).length
  const verdict = fails ? 'NON-COMPLIANT' : 'COMPLIANT', points = { weighing, eccentricity, repeatability, discrimination }
  let fb = ''
  if (b.ai === true) fb = (await groq(`${BASE} Always reply in ${langName(b.lang)}. Review the test report JSON. Give 3 to 5 short, practical suggestions: why failed points may have failed, what to re-check (warm-up, levelling, test weights), and what to do before resubmission.`,
    [{ role: 'user', content: JSON.stringify({ manufacturer: mf, model: md, class: cls, max_kg: max, e_g: e, points, verdict }).slice(0, 6000) }])) ?? ''
  const { data, error } = await supabaseAdmin().from('reports').insert({ user_id: user.id, manufacturer: mf, model: md, class: cls, max_kg: max, e_g: e, points, verdict, ai_feedback: fb || null }).select('id').single()
  if (error) { console.error('Report insert failed', error.message); return bad('Could not save the report.', 500) }
  return NextResponse.json({ id: data.id, verdict, fb })
}
