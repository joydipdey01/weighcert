import { notFound } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase/server'
import ReportView from '@/components/ReportView'
export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  const { data: r } = await (await supabaseServer()).from('reports').select('*').eq('id', (await params).id).maybeSingle()
  if (!r) notFound()
  return <ReportView r={r} />
}
