import './globals.css'
import type { Metadata } from 'next'
import { Source_Serif_4, IBM_Plex_Sans } from 'next/font/google'
import Providers from '@/components/Providers'
import { Nav, Footer } from '@/components/Nav'
import ChatWidget from '@/components/ChatWidget'
import { supabaseServer } from '@/lib/supabase/server'
const serif = Source_Serif_4({ subsets: ['latin'], variable: '--serif' })
const sans = IBM_Plex_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], variable: '--sans' })
export const metadata: Metadata = { title: 'WeighCert R76: OIML R 76 test reports for weighing instruments', description: 'Enter readings, get permissible-error checks and a compliance verdict for non-automatic weighing instruments.' }
export default async function Root({ children }: { children: React.ReactNode }) {
  const sb = await supabaseServer(), { data: { user } } = await sb.auth.getUser()
  const role = user ? (await sb.from('profiles').select('role').eq('id', user.id).maybeSingle()).data?.role ?? 'operator' : ''
  return (<html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable}`}><body><Providers>
    <Nav user={!!user} role={role} /><main>{children}</main><Footer /><ChatWidget loggedIn={!!user} /></Providers></body></html>)
}
