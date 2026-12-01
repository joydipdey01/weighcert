'use client'
import { useEffect, useState } from 'react'
import { useT } from './Providers'
import PrintButton from './PrintButton'
export default function DownloadPdf({ id }: { id: string }) {
  const { t, lang } = useT(), [l, setL] = useState<string>(lang)
  useEffect(() => setL(lang), [lang])
  return (<div className="noprint dl"><div><label htmlFor="pl">{t('dlLang')}</label><select id="pl" value={l} onChange={e => setL(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="bn">বাংলা</option></select></div>
    <a className="btn" href={`/api/report/${id}/pdf?lang=${l}`}>{t('download')}</a><PrintButton /></div>)
}
