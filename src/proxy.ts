import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { sessionCookieOptions } from "@/lib/auth/cookie-options";
import { supabaseUrl, supabaseAnonKey } from "@/lib/supabase/env";

/**
 * Keeps the Supabase session fresh and bounces signed-out visitors away from /admin (the CMS). Customers use the app.
 * This is a first gate only: every admin page and action re-checks admin rights on the server.
 */
export async function proxy(request: NextRequest) {
  const url = supabaseUrl;
  const key = supabaseAnonKey;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookieOptions: sessionCookieOptions(request.headers.get("x-forwarded-host") ?? request.headers.get("host")),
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
    to.pathname = "/admin/login";
    to.search = "";
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = { matcher: ["/admin/:path*"] };
