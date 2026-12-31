import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { APP_URL } from "@/config/app-url";
import { safeAppPath } from "@/lib/auth/safe-path";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

const noStore = (res: NextResponse) => (res.headers.set("Cache-Control", "no-store"), res);

/**
 * Landing point for email links (verification and password reset) and for Google, Microsoft and LinkedIn sign-in.
 * It starts the session (shared cookie), then sends the person on: the password form stays here, everything else goes to the app.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  if (!isSupabaseConfigured) return noStore(NextResponse.redirect(`${origin}/login?error=link`));

  const supabase = await createSupabaseServer();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  if (!ok) return noStore(NextResponse.redirect(`${origin}/login?error=link`));

  const next = searchParams.get("next");
  if (next === "/reset-password") return noStore(NextResponse.redirect(`${origin}/reset-password`));
  return noStore(NextResponse.redirect(`${APP_URL}${safeAppPath(next)}`));
}
