import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { AuthCard } from "@/components/auth/ui";
import { APP_URL } from "@/config/app-url";
import { safeAppPath } from "@/lib/auth/safe-path";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = pageMeta({ title: "Sign in", description: "Sign in to your Papr account.", path: "/login", noindex: true });
export const dynamic = "force-dynamic";

const REASONS: Record<string, string> = {
  session: "Your session ended. Please sign in again.",
  inactive: "This account is not active. Contact support@paprnow.in if you think this is a mistake.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; reason?: string }> }) {
  const { next, error, reason } = await searchParams;
  // Already signed in (the session cookie is shared with the app): go straight there.
  // Not when the app has just sent the person back (a "reason"), which would loop.
  if (isSupabaseConfigured && !reason && error !== "link") {
    const { data } = await (await createSupabaseServer()).auth.getUser();
    if (data.user) redirect(`${APP_URL}${safeAppPath(next)}`);
  }
  return (
    <AuthCard title="Sign in to Papr" subtitle={<>New here? <Link href="/signup" className="text-white underline underline-offset-4">Start your free trial</Link>.</>}>
      <LoginForm configured={isSupabaseConfigured} next={next} linkError={error === "link"} notice={reason ? REASONS[reason] : undefined} />
    </AuthCard>
  );
}
