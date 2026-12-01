import { notFound } from 'next/navigation'
import LegalView from '@/components/LegalView'
import { LEGAL } from '@/lib/legal'
export default async function Legal({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!LEGAL[slug]) notFound()
  return <LegalView slug={slug} />
}
