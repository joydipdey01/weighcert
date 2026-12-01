import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { supabaseServer } from '@/lib/supabase/server'
import { groq, BASE, langName, asksIdentity, identityReply, leaksIdentity } from '@/lib/groq'
import { limited, ip } from '@/lib/limit'
import { GUEST_LIMIT, GUEST_COOKIE, readGuest, writeGuest } from '@/lib/guest'
export const dynamic = 'force-dynamic'
export async function POST(req: Request) {
  const { data: { user } } = await (await supabaseServer()).auth.getUser()
  if (limited(user?.id ?? ip(req), user ? 20 : 8)) return NextResponse.json({ reply: 'Too many requests. Please wait a minute.' }, { status: 429 })
  if (user && limited('cd' + user.id, 400, 86400000)) return NextResponse.json({ reply: 'Daily message limit reached. Please try again tomorrow.' }, { status: 429 })
  if (!user && limited('gd' + ip(req), 60, 86400000)) return NextResponse.json({ limit: true }, { status: 403 })
  const raw = await req.text().catch(() => '')
  if (raw.length > 20000) return NextResponse.json({ error: 'Too large' }, { status: 413 })
  let body: any = null
  try { body = JSON.parse(raw) } catch {}
  if (!body || !Array.isArray(body.messages)) return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  const used = user ? 0 : readGuest((await cookies()).get(GUEST_COOKIE)?.value)
  if (!user && used >= GUEST_LIMIT) return NextResponse.json({ limit: true }, { status: 403 })
  const messages = body.messages.slice(-10).map((m: any) => ({ role: m?.role === 'assistant' ? 'assistant' : 'user', content: String(m?.content ?? '').slice(0, 1500) }))
  const lastUser = [...messages].reverse().find((m: { role: string }) => m.role === 'user')?.content ?? ''
  if (asksIdentity(lastUser)) return NextResponse.json({ reply: identityReply(body.lang) })
  const out = await groq(`${BASE} Always reply in ${langName(body.lang)}.`, messages)
  if (!out) return NextResponse.json({ error: 'Assistant unavailable' }, { status: 502 })
  const reply = leaksIdentity(out) ? identityReply(body.lang) : out
  const res = NextResponse.json({ reply })
  if (!user) { const c = writeGuest(used + 1); res.cookies.set(c.name, c.value, c.options) }
  return res
}
