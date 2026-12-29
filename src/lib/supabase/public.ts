import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl, supabaseAnonKey } from "@/lib/supabase/env";

let client: SupabaseClient | null | undefined;

/** Read-only public client. Returns null when Supabase is not configured. */
export function getPublicSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = supabaseUrl;
  const key = supabaseAnonKey;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}
