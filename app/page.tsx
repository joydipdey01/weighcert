import { supabaseServer } from '@/lib/supabase/server'
import HomeView from '@/components/HomeView'

export default async function Home() {
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()
  const role = user ? (await sb.from('profiles').select('role').eq('id', user.id).maybeSingle()).data?.role ?? 'operator' : ''
  return <HomeView user={!!user} role={role} />
}
