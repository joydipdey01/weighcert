const hits = new Map<string, number[]>()
export function limited(k: string, max: number, win = 60000) {
  const n = Date.now(), a = (hits.get(k) ?? []).filter(t => n - t < win); a.push(n); hits.set(k, a)
  if (hits.size > 5000) hits.clear()
  return a.length > max
}
export const ip = (req: Request) => (req.headers.get('x-vercel-forwarded-for') ?? req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for') ?? 'anon').split(',')[0].trim()
