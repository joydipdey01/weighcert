import { NextResponse } from 'next/server'
import fs from 'node:fs'
import path from 'node:path'
import { PDFDocument, rgb, type PDFFont } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import { supabaseServer } from '@/lib/supabase/server'
import { L } from '@/lib/labels'
import { SIGNATURE_PNG_B64 } from '@/lib/signature'
export const runtime = 'nodejs'
export const maxDuration = 60
const SIGN_NAME = 'Demo'
const H = 842
const COL = { dark: [.1, .15, .22], grey: [.4, .44, .5], ok: [.18, .42, .31], bad: [.64, .22, .18] } as const
type Col = keyof typeof COL
const hex = (c: Col) => '#' + COL[c].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
const sigBuf = Buffer.from(SIGNATURE_PNG_B64, 'base64')
const sigRatio = sigBuf.readUInt32BE(20) / sigBuf.readUInt32BE(16) // PNG header: height / width

const cache = new Map<string, Buffer>()
const fontBytes = (pkg: string, subset: string) => {
  const key = pkg + subset, hit = cache.get(key); if (hit) return hit
  const dir = path.join(process.cwd(), 'node_modules', '@fontsource', pkg, 'files')
  const file = fs.readdirSync(dir).find(f => f.endsWith(`-${subset}-400-normal.woff`))
  if (!file) throw new Error(`Font file not found: ${pkg} (${subset})`)
  const b = fs.readFileSync(path.join(dir, file)); cache.set(key, b); return b
}
// Split text into runs that each use the font that has those letters (Latin / Devanagari / Bengali).
const kind = (ch: string) => { const n = ch.codePointAt(0)!; return n < 0x900 ? 'lat' : n <= 0x97f ? 'dev' : n >= 0x980 && n <= 0x9ff ? 'ben' : 'lat' }
function runs(s: string) {
  const o: [string, string][] = []
  for (const ch of s) { const k = kind(ch), z = ch === '\u200c' || ch === '\u200d'; if (o.length && (z || o[o.length - 1][0] === k)) o[o.length - 1][1] += ch; else o.push([k, ch]) }
  return o
}

// A "pen" is a tiny drawing surface. y is the baseline measured from the bottom of the page.
type Pen = { w(s: string, z: number): number; text(s: string, x: number, y: number, z: number, c: Col): void; line(x1: number, x2: number, y: number): void; image(x: number, y: number, w: number, h: number): void; page(): void }

async function penPdfLib(subset: boolean) {
  const doc = await PDFDocument.create(); doc.registerFontkit(fontkit)
  const F: Record<string, PDFFont> = {
    lat: await doc.embedFont(fontBytes('noto-sans', 'latin'), { subset }),
    dev: await doc.embedFont(fontBytes('noto-sans-devanagari', 'devanagari'), { subset }),
    ben: await doc.embedFont(fontBytes('noto-sans-bengali', 'bengali'), { subset }) }
  const img = await doc.embedPng(sigBuf)
  let page = doc.addPage([595, H])
  const w = (s: string, z: number) => runs(s).reduce((a, [k, t]) => a + F[k].widthOfTextAtSize(t, z), 0)
  const pen: Pen = {
    w,
    text: (s, x, y, z, c) => { let cx = x; for (const [k, t] of runs(s)) { page.drawText(t, { x: cx, y, size: z, font: F[k], color: rgb(COL[c][0], COL[c][1], COL[c][2]) }); cx += F[k].widthOfTextAtSize(t, z) } },
    line: (x1, x2, y) => page.drawLine({ start: { x: x1, y }, end: { x: x2, y }, thickness: .7, color: rgb(COL.grey[0], COL.grey[1], COL.grey[2]) }),
    image: (x, y, iw, ih) => page.drawImage(img, { x, y, width: iw, height: ih }),
    page: () => { page = doc.addPage([595, H]) } }
  return { pen, save: async () => await doc.save() as Uint8Array }
}

// pdfkit shapes Hindi/Bengali properly (conjuncts, matras, correct widths); used for hi and bn.
async function penPdfKit() {
  // @ts-ignore pdfkit ships without types here
  const mod: any = await import('pdfkit'), PDFKit = mod.default ?? mod
  const lat = fontBytes('noto-sans', 'latin')
  const doc = new PDFKit({ size: [595, H], margin: 0, font: lat, info: { Title: 'WeighCert R76 report', Author: 'WeighCert' } })
  doc.registerFont('lat', lat); doc.registerFont('dev', fontBytes('noto-sans-devanagari', 'devanagari')); doc.registerFont('ben', fontBytes('noto-sans-bengali', 'bengali'))
  const chunks: Buffer[] = []
  doc.on('data', (c: Buffer) => chunks.push(c))
  const done = new Promise<Uint8Array>((res, rej) => { doc.on('end', () => res(Buffer.concat(chunks))); doc.on('error', rej) })
  const w = (s: string, z: number) => runs(s).reduce((a, [k, t]) => a + doc.font(k).fontSize(z).widthOfString(t), 0)
  const pen: Pen = {
    w,
    text: (s, x, y, z, c) => { let cx = x; for (const [k, t] of runs(s)) { doc.font(k).fontSize(z).fillColor(hex(c)).text(t, cx, H - y, { lineBreak: false, baseline: 'alphabetic' }); cx += doc.widthOfString(t) } },
    line: (x1, x2, y) => { doc.lineWidth(.7).strokeColor(hex('grey')).moveTo(x1, H - y).lineTo(x2, H - y).stroke() },
    image: (x, y, iw, ih) => { doc.image(sigBuf, x, H - y - ih, { width: iw, height: ih }) },
    page: () => { doc.addPage() } }
  return { pen, save: async () => { doc.end(); return done } }
}

// The whole report layout, written once and drawn by either pen.
function draw(pen: Pen, r: any, T: (k: string) => string, today: string) {
  let y = 800
  const put = (s: string, x: number, z = 10, c: Col = 'dark', right = false) => pen.text(s, right ? x - pen.w(s, z) : x, y, z, c)
  const nl = (h = 16) => { y -= h; if (y < 90) { pen.page(); y = 800 } }
  const wrap = (s: string, w: number, z: number) => { const out: string[] = []; for (const para of s.split('\n')) { let cur = ''; for (const wd of para.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (pen.w(t, z) > w && cur) { out.push(cur); cur = wd } else cur = t } out.push(cur) } return out }
  const tr = (p: boolean) => T(p ? 'pass' : 'fail')
  put('WeighCert R76', 40, 18); put(T('testrep'), 555, 12, 'grey', true); nl(26)
  put(`${r.manufacturer} ${r.model}`, 40, 14); nl(20)
  put(`${T('classW')} ${r.class} · ${T('maxW')} ${r.max_kg} kg · e = ${r.e_g} g`, 40, 10, 'grey'); nl(14)
  put(`${T('date')}: ${new Date(r.created_at).toLocaleDateString('en-IN')} · ${T('repid')}: ${r.id}`, 40, 8, 'grey'); nl(24)
  const comp = r.verdict === 'COMPLIANT'
  put(`${T(comp ? 'compliant' : 'noncompliant')} · ${T('status')}: ${T(r.status)}`, 40, 13, comp ? 'ok' : 'bad'); nl(26)
  const cols = [40, 135, 235, 335, 455], head = [T('load'), T('ind'), T('error'), T('mpe'), T('result')]
  const table = (title: string, rows: any[]) => {
    put(title, 40, 12); nl(18)
    if (!rows?.length) { put(T('notTested'), 40, 9, 'grey'); nl(22); return }
    head.forEach((h, i) => put(h, cols[i], 8, 'grey')); nl(14)
    rows.forEach(x => { [x.a, x.b, (x.errG > 0 ? '+' : '') + x.errG, '±' + x.mpe].forEach((v, i) => put(String(v), cols[i], 10)); put(tr(x.pass), cols[4], 10, x.pass ? 'ok' : 'bad'); nl(14) }); nl(10)
  }
  const p = r.points ?? {}
  table(T('t1'), p.weighing); table(T('t2'), p.eccentricity)
  put(T('t3'), 40, 12); nl(18)
  if (p.repeatability) { const q = p.repeatability; put(`${q.load} kg · ${q.inds.join(', ')} kg · ${T('spread')} ${q.spread} g · ${T('limit')} ±${q.mpe} g · ${tr(q.pass)}`, 40, 10, q.pass ? 'ok' : 'bad') } else put(T('notTested'), 40, 9, 'grey')
  nl(24); put(T('t4'), 40, 12); nl(18)
  if (p.discrimination?.length) p.discrimination.forEach((x: any) => { put(`${x.a} kg + ${x.b} g · ${T('rise')} ${x.rise} g · ${tr(x.pass)}`, 40, 10, x.pass ? 'ok' : 'bad'); nl(14) })
  else { put(T('notTested'), 40, 9, 'grey'); nl(14) }
  nl(10)
  if (r.ai_feedback) { put(T('aiGuide'), 40, 12); nl(18); for (const ln of wrap(String(r.ai_feedback).replace(/[*#]/g, ''), 515, 9).slice(0, 45)) { put(ln, 40, 9); nl(12) }; nl(10) }
  // Signature block: same signature image, name and live download date in every language.
  const sig = (k: string, x: number) => {
    const y0 = y, sw = 76, sh = Math.round(sw * sigRatio)
    put(T(k), x, 11); y -= 58
    pen.image(x + 4, y + 3, sw, sh)
    pen.line(x, x + 215, y); y -= 11; put(T('sigLine'), x, 8, 'grey'); y -= 30
    y += 5; put(`${SIGN_NAME}  ·  ${today}`, x + 2, 10); y -= 5
    pen.line(x, x + 215, y); y -= 11; put(`${T('nameL')} / ${T('date')}`, x, 8, 'grey'); y = y0
  }
  if (y < 230) { pen.page(); y = 800 }
  sig('sigTester', 40); sig('sigApprover', 320); y -= 125
  put(`WeighCert R76 · ${today}`, 40, 8, 'grey')
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const sb = await supabaseServer(), { data: { user } } = await sb.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Login required' }, { status: 401 })
  const { data: r } = await sb.from('reports').select('*').eq('id', (await params).id).maybeSingle()
  if (!r) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const ql = new URL(req.url).searchParams.get('lang') ?? 'en', lang = ['en', 'hi', 'bn'].includes(ql) ? ql : 'en', li = ({ en: 0, hi: 1, bn: 2 } as Record<string, number>)[lang] ?? 0
  const T = (k: string) => L[k]?.[li] ?? L[k]?.[0] ?? k
  const today = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date())
  // English: pdf-lib. Hindi/Bengali: pdfkit first, then pdf-lib (subset fonts) as a backup.
  const attempts: ['pdfkit' | 'pdf-lib', boolean][] = lang === 'en' ? [['pdf-lib', false]] : [['pdfkit', false], ['pdf-lib', true]]
  let bytes: Uint8Array | null = null, why = ''
  for (const [engine, subset] of attempts) {
    try { const { pen, save } = engine === 'pdfkit' ? await penPdfKit() : await penPdfLib(subset); draw(pen, r, T, today); bytes = await save(); break }
    catch (e) { why = e instanceof Error ? e.message : String(e); console.error(`PDF build failed (${engine}, ${lang})`, e) }
  }
  if (!bytes) return NextResponse.json({ error: process.env.NODE_ENV === 'production' ? 'The PDF could not be created. Please try again or choose English.' : `PDF failed: ${why}` }, { status: 500 })
  return new NextResponse(new Uint8Array(bytes), { headers: { 'Content-Type': 'application/pdf', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="weighcert-${String(r.id).slice(0, 8)}-${lang}.pdf"` } })
}
