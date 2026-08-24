import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// As chaves ficam no arquivo .env.local (veja .env.example).
// Se não estiverem configuradas, o app usa os dados de exemplo locais.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && anonKey ? createClient(url, anonKey) : null;

/** true quando o app está conectado ao banco na nuvem */
export function hasCloud(): boolean {
  return supabase !== null;
}
