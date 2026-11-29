import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\s/g, ""),
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "").replace(/\s/g, "")
  )
}