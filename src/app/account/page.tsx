import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CalendarClock, Hourglass, ShieldCheck } from "lucide-react";
import { AccountMenu } from "@/components/account/account-menu";
import { StatCard } from "@/components/dashboard/stat-card";
import { ProgressTrack } from "@/components/dashboard/progress";
import { siteConfig } from "@/config/site";
import { Logo } from "@/components/ui/logo";
import { getPricing } from "@/lib/content";
import { priceDisplay } from "@/lib/pricing";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";
import { accessState, type WorkspaceRow } from "@/lib/trial";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TRIAL_DAYS = siteConfig.trial.days;
const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const fmtTime = (d: Date) => d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST";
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
        <AccountMenu email={auth.user.email ?? ""} />
      </header>

      <main className="mt-14">
        <h1 className="text-3xl font-bold tracking-tight">{ws?.company_name ?? "Your account"}</h1>
        {!ws && (
          <p role="status" className="mt-6 rounded-xl border border-border bg-surface p-5 text-muted">
            Your email is verified, but your workspace isn’t ready yet. Refresh in a moment. If this persists, contact support.
          </p>
        )}

        {state?.kind === "trial" && ws?.trial_started_at && (
          <section aria-labelledby="trial-title" className="mt-6">
            <h2 id="trial-title" className="sr-only">Free trial</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <StatCard icon={<CalendarClock size={18} aria-hidden />} label="Trial remaining" number={state.daysRemaining} unit={state.daysRemaining === 1 ? "day" : "days"} />
              <StatCard icon={<Hourglass size={18} aria-hidden />} label="Trial ends" text={fmtDate(state.endsAt)} hint={fmtTime(state.endsAt)} />
              <StatCard icon={<ShieldCheck size={18} aria-hidden />} label="Access" text="Full" hint="Every available feature" />
            </div>
            <div className="mt-3 rounded-2xl border border-border bg-surface p-5">
              <ProgressTrack
                label="Trial progress"
                value={Math.min(TRIAL_DAYS, Math.max(0, TRIAL_DAYS - state.daysRemaining))}
                max={TRIAL_DAYS}
                valueText={`${state.daysRemaining} of ${TRIAL_DAYS} days remaining`}
              />
              <p className="mt-3 text-sm text-muted">No payment details are needed during your trial. You choose a package after it ends, and nothing you create is deleted.</p>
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
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pricing.plans.map((p) => {
                const d = priceDisplay(p, "monthly", pricing);
                return (
                  <li key={p.id} className="rounded-xl border border-border bg-surface p-5">
                    <p className="font-semibold">{p.name}</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums">{d.kind === "custom" ? "Custom" : <>{d.perMonth}<span className="text-sm font-normal text-muted"> /month + GST</span></>}</p>
                    {d.kind === "paid" && d.gstNote && <p className="text-xs text-muted">{d.gstNote}</p>}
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
