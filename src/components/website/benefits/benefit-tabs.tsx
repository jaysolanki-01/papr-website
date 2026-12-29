"use client";

import { Tabs } from "@ark-ui/react/tabs";
import { useSyncExternalStore } from "react";
import { BarChart3, Handshake, Repeat, ShieldCheck, Sparkles, Users, Wallet } from "lucide-react";

type Group = { icon: string; title: string; summary: string; points: string[] };
const ICONS = { handshake: Handshake, wallet: Wallet, repeat: Repeat, users: Users, shield: ShieldCheck, sparkles: Sparkles, chart: BarChart3 } as const;

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
/** Tabs run vertically on large screens (Up/Down keys) and as a scrolling row on small ones (Left/Right keys). */
function useIsWide() {
  return useSyncExternalStore(subscribe, () => window.matchMedia("(min-width: 1024px)").matches, () => false);
}

export function BenefitTabs({ groups }: { groups: Group[] }) {
  const wide = useIsWide();
  return (
    <Tabs.Root defaultValue="g0" orientation={wide ? "vertical" : "horizontal"} className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr] lg:gap-10">
      <Tabs.List
        aria-label="Benefits for service businesses"
        className="relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {groups.map((g, i) => {
          const Icon = ICONS[g.icon as keyof typeof ICONS] ?? Sparkles;
          return (
            <Tabs.Trigger
              key={`${g.title}-${i}`}
              value={`g${i}`}
              className="benefit-trigger relative z-10 flex min-h-12 shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-[0.95rem] font-medium text-muted outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white data-[selected]:text-white"
            >
              <Icon size={18} aria-hidden className="shrink-0" />
              <span className="whitespace-nowrap lg:whitespace-normal">{g.title}</span>
            </Tabs.Trigger>
          );
        })}
        <Tabs.Indicator className="benefit-indicator absolute rounded-xl border border-white/10 bg-white/[0.07]" />
      </Tabs.List>

      <div className="min-h-[22rem] rounded-3xl border border-border bg-surface p-6 sm:p-10">
        {groups.map((g, i) => {
          const Icon = ICONS[g.icon as keyof typeof ICONS] ?? Sparkles;
          return (
            <Tabs.Content key={`${g.title}-${i}`} value={`g${i}`} className="benefit-panel outline-none">
              <span className="benefit-icon relative mb-6 grid size-14 place-items-center rounded-2xl border border-border bg-black/50 text-white">
                <span aria-hidden className="claude-pulse absolute inset-0 -z-10 rounded-2xl bg-accent/30 blur-xl animate-[claude-pulse_3s_ease-in-out_infinite]" />
                <Icon size={26} aria-hidden />
              </span>
              <h3 className="benefit-item text-2xl font-semibold tracking-tight sm:text-3xl" style={{ "--i": 0 } as React.CSSProperties}>{g.title}</h3>
              {g.summary && (
                <p className="benefit-item mt-3 max-w-xl text-lg leading-relaxed text-muted" style={{ "--i": 1 } as React.CSSProperties}>{g.summary}</p>
              )}
              <ul className="mt-8 space-y-4">
                {g.points.map((pt, j) => (
                  <li key={j} className="benefit-item flex items-start gap-3.5" style={{ "--i": j + 2 } as React.CSSProperties}>
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-fill">
                      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="white" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path className="benefit-check" d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
                      </svg>
                    </span>
                    <span className="text-base leading-relaxed sm:text-lg">{pt}</span>
                  </li>
                ))}
              </ul>
            </Tabs.Content>
          );
        })}
      </div>
    </Tabs.Root>
  );
}
