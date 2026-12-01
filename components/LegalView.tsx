'use client'
import { useT } from './Providers'
import { LEGAL } from '@/lib/legal'
export default function LegalView({ slug }: { slug: string }) {
  const { lang } = useT(), i = { en: 0, hi: 1, bn: 2 }[lang], d = LEGAL[slug]
  return (<div className="wrap sec" style={{ maxWidth: 760 }}><h1 style={{ fontSize: '2.2rem' }}>{d.t[i]}</h1><p className="hint">24 November 2026</p>
    {d.s.map(([h, b]) => <section key={h[0]}><h3>{h[i]}</h3><p>{b[i]}</p></section>)}</div>)
}
