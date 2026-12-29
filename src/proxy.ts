import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseUrl, supabaseAnonKey } from "@/lib/supabase/env";

/**
 * Keeps the Supabase session fresh and bounces signed-out visitors away from /admin and /account.
 * This is a first gate only: every admin page and action re-checks admin rights on the server.
 */
export async function proxy(request: NextRequest) {
  const url = supabaseUrl;
  const key = supabaseAnonKey;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  if (!data.user && path !== "/admin/login") {
    const to = request.nextUrl.clone();
    to.pathname = path.startsWith("/admin") ? "/admin/login" : "/login";
    to.search = path.startsWith("/admin") ? "" : `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = { matcher: ["/admin/:path*", "/account"] };
