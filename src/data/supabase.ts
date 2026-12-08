import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/** Aceita a URL do projeto mesmo colada com caminho a mais (ex.: ".../rest/v1/"): usa só o endereço base. */
export function urlBase(u: string | undefined): string | undefined {
  if (!u?.trim()) return undefined
  try { return new URL(u.trim()).origin } catch { return u.trim() }
}

const url = urlBase(import.meta.env.VITE_SUPABASE_URL as string | undefined)
const chave = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim()

/** Sem as variáveis, o app roda em modo local (dados só neste navegador). */
export const supabase: SupabaseClient | null = url && chave ? createClient(url, chave) : null
export const modoLocal = !supabase
