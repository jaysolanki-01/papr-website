import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalendarClock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { SubmitButton } from "@/components/admin/ui";
import { logout } from "@/lib/auth/actions";
import { getPricing } from "@/lib/content";
import { priceDisplay } from "@/lib/pricing";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";
import { accessState, type WorkspaceRow } from "@/lib/trial";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const fmt = (d: Date) => d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST";

export default async function AccountPage() {
  if (!isSupabaseConfigured) redirect("/login");
  const supabase = await createSupabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login?next=/account");
  const { data: ws } = await supabase.from("workspaces").select("company_name,full_name,trial_eligible,trial_started_at,trial_ends_at,subscription_status").eq("owner_id", auth.user.id).maybeSingle();
  const state = ws ? accessState(ws as WorkspaceRow) : null;
  const pricing = state && (state.kind === "expired" || state.kind === "not_eligible") ? await getPricing() : null;

  return (
    <div className="mx-auto min-h-dvh max-w-3xl px-5 py-8 sm:px-8">
      <header className="flex items-center justify-between">
        <Logo />
        <form action={logout} className="flex items-center gap-3">
          <span className="hidden text-sm text-muted sm:block">{auth.user.email}</span>
          <SubmitButton variant="plain" pendingText="Signing out…">Sign out</SubmitButton>
        </form>
      </header>

      <main className="mt-14">
        <h1 className="text-3xl font-bold tracking-tight">{ws?.company_name ?? "Your account"}</h1>
        {!ws && (
          <p role="status" className="mt-6 rounded-xl border border-border bg-surface p-5 text-muted">
            Your email is verified, but your workspace isn’t ready yet. Refresh in a moment. If this persists, contact support.
          </p>
        )}

        {state?.kind === "trial" && (
          <section aria-labelledby="trial-title" className="mt-6 rounded-2xl border border-border bg-surface p-6">
            <p id="trial-title" className="flex items-center gap-2 text-sm text-muted"><CalendarClock size={16} aria-hidden /> Free trial</p>
            <p className="mt-2 text-4xl font-bold tabular-nums tracking-tight">{state.daysRemaining} <span className="text-lg font-medium text-muted">{state.daysRemaining === 1 ? "day" : "days"} remaining</span></p>
            <p className="mt-2 text-muted">Your trial ends on <strong className="font-medium text-white">{fmt(state.endsAt)}</strong>. You have full access to every available feature until then. No payment details are needed.</p>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10" role="presentation">
              <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(4, (state.daysRemaining / 7) * 100)}%` }} />
            </div>
          </section>
        )}

        {state?.kind === "subscribed" && (
          <p className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-surface p-5"><ShieldCheck size={18} className="text-accent" aria-hidden /> Your subscription is active.</p>
        )}

        {pricing && state && (
          <section aria-labelledby="choose-title" className="mt-6">
            <div className="rounded-2xl border border-accent/40 bg-surface p-6">
              <h2 id="choose-title" className="text-xl font-semibold">{state.kind === "expired" ? "Your free trial has ended" : "A free trial has already been used"}</h2>
              <p className="mt-2 text-muted">
                {state.kind === "expired"
                  ? `Your trial ended on ${fmt(state.endedAt)}. Paid features are paused. Choose a package to continue.`
                  : "A trial has already been used for this email address or company domain. Choose a package to continue."}{" "}
                All your customers, invoices, proposals and documents are safe and nothing has been deleted.
              </p>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {pricing.plans.map((p) => {
                const d = priceDisplay(p, "monthly", pricing);
                return (
                  <li key={p.id} className="rounded-xl border border-border bg-surface p-5">
                    <p className="font-semibold">{p.name}</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums">{d.kind === "custom" ? "Custom" : <>{d.perMonth}<span className="text-sm font-normal text-muted"> /month</span></>}</p>
                    <p className="mt-1 text-sm text-muted">{p.description}</p>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-sm text-muted">Online subscription checkout isn’t available yet. We’ll announce it before it opens, and your data will be waiting.</p>
          </section>
        )}

        <p className="mt-10 text-sm text-muted">The Papr workspace for creating and managing documents is still being built. This page shows your account and trial status.</p>
      </main>
    </div>
  );
}
