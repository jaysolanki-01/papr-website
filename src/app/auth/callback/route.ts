import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { safeNext } from "@/lib/auth/safe-next";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

/** Landing point for email links (verification and password reset) and for Google, Microsoft and Claude sign-in. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  if (!isSupabaseConfigured) return NextResponse.redirect(`${origin}/login?error=link`);

  const supabase = await createSupabaseServer();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  let ok = false;
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;

  // First social sign-in: start the trial. The database function refuses anyone who is not a brand-new social user.
  if (ok && ["oauth", "google"].includes(searchParams.get("flow") ?? "")) await supabase.rpc("start_trial_for_current_user");

  return NextResponse.redirect(`${origin}${ok ? next : "/login?error=link"}`);
}
