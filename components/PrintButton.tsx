'use client'
import { useT } from './Providers'
export default function PrintButton() { const { t } = useT(); return <button className="btn noprint" onClick={() => window.print()}>{t('print')}</button> }
