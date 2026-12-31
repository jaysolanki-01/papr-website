import { createBrowserClient } from "@supabase/ssr";
import { sessionCookieOptions } from "@/lib/auth/cookie-options";
import { supabaseUrl, supabaseAnonKey } from "@/lib/supabase/env";

export function createSupabaseBrowser() {
  // Same shared session cookie as the server (see lib/auth/cookie-options.ts)
  return createBrowserClient(supabaseUrl, supabaseAnonKey, { cookieOptions: sessionCookieOptions(window.location.hostname) });
}
