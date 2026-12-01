// OIML R 76-1 (2006), initial verification. Discrimination assumes d = e.
export type Cls = 'I' | 'II' | 'III' | 'IIII'
const BANDS: Record<Cls, [number, number]> = { I: [50000, 200000], II: [5000, 20000], III: [500, 2000], IIII: [50, 200] }
export const num = (s: string) => (s.trim() === '' || isNaN(+s) ? null : +s)
const r3 = (x: number) => Math.round(x * 1e6) / 1e3
export function mpeG(cls: Cls, loadG: number, eG: number) {
  const [a, b] = BANDS[cls], m = loadG / eG
  return (m <= a ? 0.5 : m <= b ? 1 : 1.5) * eG
}
export function wRow(cls: Cls, e: number, load: number, ind: number) {
  const errG = r3(ind - load), mpe = mpeG(cls, load * 1000, e)
  return { errG, mpe, pass: Math.abs(errG) <= mpe + 1e-9 }
}
export function repeat(cls: Cls, e: number, load: number, inds: number[]) {
  const spread = r3(Math.max(...inds) - Math.min(...inds)), mpe = mpeG(cls, load * 1000, e)
  return { load, inds, spread, mpe, pass: spread <= mpe + 1e-9 }
}
export function discr(e: number, before: number, after: number) {
  const rise = r3(after - before)
  return { rise, pass: rise >= e - 1e-9 }
}
