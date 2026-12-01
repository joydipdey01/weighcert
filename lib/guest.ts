import { createHmac, timingSafeEqual } from 'node:crypto'
// Guests (no account) get GUEST_LIMIT free assistant replies. The count lives in a signed,
// httpOnly cookie, so it cannot be edited from the browser. A tampered cookie counts as "used up".
export const GUEST_LIMIT = 2
export const GUEST_COOKIE = 'wc_g'
const key = () => createHmac('sha256', 'wc-guest-v1').update(process.env.GUEST_COOKIE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'dev-only-secret').digest()
const sign = (n: number) => createHmac('sha256', key()).update(String(n)).digest('hex').slice(0, 32)
export function readGuest(v?: string): number {
  if (!v) return 0
  const [n, sig] = v.split('.'), num = Number(n)
  if (!sig || !Number.isInteger(num) || num < 0 || num > 1000) return GUEST_LIMIT
  const a = Buffer.from(sig), b = Buffer.from(sign(num))
  return a.length === b.length && timingSafeEqual(a, b) ? num : GUEST_LIMIT
}
export const writeGuest = (n: number) => ({ name: GUEST_COOKIE, value: `${n}.${sign(n)}`,
  options: { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge: 60 * 60 * 24 * 30 } })
