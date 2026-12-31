"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ACCEPT_ALL, REJECT_ALL, consentCookieString, isWithdrawal, readConsent, type ConsentChoice, type StoredConsent } from "@/lib/consent/consent";
import { loadAdvertising, loadAnalytics, removeOptionalCookies, trackPageView } from "@/lib/consent/trackers";

export const OPEN_COOKIE_SETTINGS = "papr:cookie-settings";

const btn =
  "inline-flex min-h-11 w-full items-center justify-center rounded-full border border-white/25 bg-surface-2 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function Switch({ on, onChange, label, disabled }: { on: boolean; onChange?: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled}
      onClick={() => onChange?.(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${on ? "border-accent-fill bg-accent-fill" : "border-white/25 bg-surface-2"} ${disabled ? "opacity-60" : ""}`}
    >
      <span className={`absolute top-0.5 size-5 rounded-full bg-white transition-all ${on ? "left-6" : "left-0.5"}`} />
    </button>
  );
}

/**
 * Cookie banner. Until the visitor chooses, nothing optional is loaded. "Reject" and "no choice" load nothing.
 * The choice lasts 6 months and can be changed from the footer ("Cookie settings").
 */
export function CookieConsent() {
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<StoredConsent | null>(null);
  const [view, setView] = useState<"banner" | "manage" | null>(null);
  const [draft, setDraft] = useState<ConsentChoice>(REJECT_ALL);
  const [fromBanner, setFromBanner] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const firstPath = useRef(true);

  // On load: apply a saved choice, or ask. The cookie can only be read in the browser, after the page has loaded.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const existing = readConsent(document.cookie);
    setSaved(existing);
    if (existing) {
      if (existing.analytics) loadAnalytics();
      if (existing.advertising) loadAdvertising();
    } else {
      setView("banner");
    }
    setReady(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // Page views for soft navigations (only for the tools that are allowed and loaded)
  useEffect(() => {
    if (firstPath.current) { firstPath.current = false; return; }
    trackPageView();
  }, [pathname]);

  const openManage = useCallback(() => {
    const current = readConsent(document.cookie);
    setDraft(current ? { analytics: current.analytics, advertising: current.advertising } : REJECT_ALL);
    setFromBanner(false);
    setView("manage");
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_COOKIE_SETTINGS, openManage);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, openManage);
  }, [openManage]);

  useEffect(() => { if (view === "manage" && !fromBanner) panel.current?.focus(); }, [view, fromBanner]);

  function save(choice: ConsentChoice) {
    const before = readConsent(document.cookie);
    document.cookie = consentCookieString(choice, window.location.protocol === "https:");
    setSaved(readConsent(document.cookie));
    setView(null);
    if (isWithdrawal(before, choice)) {
      removeOptionalCookies();
      window.location.reload(); // stops anything already running
      return;
    }
    if (choice.analytics) loadAnalytics();
    if (choice.advertising) loadAdvertising();
  }

  if (!ready || !view) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5">
      <div
        ref={panel} tabIndex={-1} role="dialog" aria-modal="false" aria-label="Cookie consent"
        className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface p-5 text-sm shadow-[0_24px_80px_-12px_rgb(0_0_0/0.9)] outline-none sm:p-6"
      >
        {view === "banner" ? (
          <>
            <p className="text-muted">
              We use cookies to run this site and, with your permission, to measure visits and improve our ads.{" "}
              <Link href="/privacy" className="text-white underline underline-offset-4">Privacy policy</Link>.
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              <button type="button" className={btn} onClick={() => save(ACCEPT_ALL)}>Accept all</button>
              <button type="button" className={btn} onClick={() => save(REJECT_ALL)}>Reject</button>
              <button type="button" className={btn} onClick={() => { setDraft(REJECT_ALL); setFromBanner(true); setView("manage"); }}>Manage choices</button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-base font-medium text-white">Cookie choices</h2>
            <p className="mt-1 text-muted">Choose which cookies we may use. You can change this at any time from “Cookie settings” in the footer.</p>
            <ul className="mt-4 divide-y divide-border">
              <li className="flex items-start justify-between gap-4 py-3">
                <div><p className="font-medium text-white">Necessary</p><p className="mt-0.5 text-muted">Needed to run the site and to remember this choice. Always on.</p></div>
                <Switch on disabled label="Necessary cookies, always on" />
              </li>
              <li className="flex items-start justify-between gap-4 py-3">
                <div><p className="font-medium text-white">Analytics</p><p className="mt-0.5 text-muted">Google Analytics counts visits and shows which pages are used. Off unless you allow it.</p></div>
                <Switch on={draft.analytics} onChange={(v) => setDraft({ ...draft, analytics: v })} label="Analytics cookies" />
              </li>
              <li className="flex items-start justify-between gap-4 py-3">
                <div><p className="font-medium text-white">Advertising</p><p className="mt-0.5 text-muted">Meta Pixel helps us measure and improve our ads. Off unless you allow it.</p></div>
                <Switch on={draft.advertising} onChange={(v) => setDraft({ ...draft, advertising: v })} label="Advertising cookies" />
              </li>
            </ul>
            <div className={`mt-4 grid gap-2 ${fromBanner || saved === null ? "sm:grid-cols-2" : "sm:grid-cols-2"}`}>
              <button type="button" className={btn} onClick={() => save(draft)}>Save choices</button>
              <button type="button" className={btn} onClick={() => (saved === null ? setView("banner") : setView(null))}>{saved === null ? "Back" : "Close"}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** "Cookie settings" link for the footer: reopens the choices. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}>
      Cookie settings
    </button>
  );
}
