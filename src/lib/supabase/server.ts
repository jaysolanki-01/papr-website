import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { sessionCookieOptions } from "@/lib/auth/cookie-options";
import { supabaseAnonKey, supabaseUrl } from "./env";

/** Session-aware client for Server Components, Actions and Route Handlers. RLS applies as the signed-in user. */
export async function createSupabaseServer() {
  const store = await cookies();
  const h = await headers();
  return createServerClient(supabaseUrl!, supabaseAnonKey!, {
    // The session cookie is shared with app.paprnow.in (see lib/auth/cookie-options.ts)
    cookieOptions: sessionCookieOptions(h.get("x-forwarded-host") ?? h.get("host")),
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}
