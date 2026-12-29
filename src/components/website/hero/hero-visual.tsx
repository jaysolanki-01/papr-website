"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { FileText, LayoutDashboard, Users, Wallet } from "lucide-react";
import { ClaudeIcon } from "@/components/ui/claude-icon";
import { InvoiceSheet } from "@/components/website/invoice-sheet";
import { formatINR, sampleDocuments } from "@/config/sample-data";

const ease = [0.16, 1, 0.3, 1] as const;

const PROMPT = "Create an invoice for ABC Technologies for website development worth ₹50,000 with GST.";

/**
 * Loops: the request is typed, Claude "works in Papr", the draft appears and the invoice lights up.
 * It starts in the finished state so the server HTML, no-JS and reduced-motion visitors see the whole story.
 */
function useClaudeSequence(enabled: boolean) {
  const [typed, setTyped] = useState(PROMPT.length);
  const [phase, setPhase] = useState<"typing" | "working" | "done">("done");
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, fn: () => void) => timers.push(setTimeout(() => { if (!cancelled) fn(); }, ms));
    const run = () => {
      setTyped(0);
      setPhase("typing");
      const per = 28;
      for (let i = 1; i <= PROMPT.length; i++) at(500 + i * per, () => setTyped(i));
      const typedAt = 500 + PROMPT.length * per;
      at(typedAt + 300, () => setPhase("working"));
      at(typedAt + 2100, () => setPhase("done"));
      at(typedAt + 2100 + 6500, run);
    };
    at(2200, run); // after first paint, so it never competes with loading
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [enabled]);
  return { typed, phase };
}

export function HeroVisual() {
  const reduce = useSafeReducedMotion();
  const { typed, phase } = useClaudeSequence(!reduce);
  const enter = (delay: number, x = 0, y = 32) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, x, y },
          animate: { opacity: 1, x: 0, y: 0 },
          transition: { duration: 0.9, delay, ease },
        };

  return (
    <div className="relative mt-10 sm:mt-14" role="img" aria-label="Illustration of a Papr dashboard, a sample invoice and a Claude conversation">
      {/* Dashboard window */}
      <motion.div
        {...enter(0.3)}
        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]"
      >
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#333]" />
          <span className="size-2.5 rounded-full bg-[#333]" />
          <span className="size-2.5 rounded-full bg-[#333]" />
          <span className="ml-3 text-xs text-muted">Papr · Documents</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr]">
          <aside className="hidden border-r border-border p-3 md:block">
            {[
              [LayoutDashboard, "Overview", true],
              [FileText, "Invoices", false],
              [Users, "Clients", false],
              [Wallet, "Payments", false],
            ].map(([Icon, label, active]) => {
              const I = Icon as typeof FileText;
              return (
                <div
                  key={label as string}
                  className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${active ? "bg-white/[0.07] text-white" : "text-muted"}`}
                >
                  <I size={15} aria-hidden /> {label as string}
                </div>
              );
            })}
          </aside>
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-3 gap-3">
              {[
                ["Outstanding", "₹95,500"],
                ["Received", "₹4,12,000"],
                ["Drafts", "3"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-border bg-black/40 p-3 sm:p-4">
                  <p className="text-[0.7rem] text-muted sm:text-xs">{k}</p>
                  <p className="mt-1 text-base font-semibold tabular-nums sm:text-xl">{v}</p>
                </div>
              ))}
            </div>
            <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
              {sampleDocuments.slice(0, 4).map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs sm:px-4 sm:text-sm">
                  <span className="min-w-0 truncate">
                    <span className="text-muted">{d.id}</span> · {d.client}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">{formatINR(d.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.7rem] text-muted">Illustrative sample data</p>
          </div>
        </div>
      </motion.div>

      {/* Floating invoice */}
      <motion.div
        {...enter(0.7, 24, 24)}
        className="absolute -bottom-10 right-0 hidden w-[300px] md:block lg:right-6 lg:w-[330px]"
      >
        <div
          className={`rotate-[2deg] rounded-2xl transition-all duration-700 ${
            phase === "done" ? "brightness-100 shadow-[0_0_0_1px_rgb(237_40_48/0.55),0_0_48px_-8px_rgb(237_40_48/0.6)]" : "brightness-[0.35] blur-[1.5px]"
          }`}
        >
          <InvoiceSheet compact />
        </div>
      </motion.div>

      {/* Floating Claude conversation (liquid glass) */}
      <div className="relative z-10 mx-auto mt-4 w-full max-w-sm md:absolute md:-bottom-12 md:left-6 md:mx-0 md:mt-0 md:w-[340px] lg:left-12">
      <motion.div
        {...enter(1.0, -16, 24)}
        className="glass rounded-2xl p-4"
      >
        <div className="mb-3 flex items-center gap-2 text-xs text-muted">
          <ClaudeIcon size={16} /> Claude · Papr workspace
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2 py-0.5 text-[0.65rem] text-white/80">
            <span className={`size-1.5 rounded-full bg-accent ${phase === "working" ? "claude-pulse animate-[claude-pulse_1s_ease-in-out_infinite]" : ""}`} aria-hidden />
            Papr connected
          </span>
        </div>
        <p className="min-h-[4.25rem] rounded-xl rounded-br-sm bg-white/10 px-3.5 py-2.5 text-sm leading-snug">
          {PROMPT.slice(0, typed)}
          {phase === "typing" && <span aria-hidden className="ml-0.5 inline-block h-[1em] w-px translate-y-[2px] animate-pulse bg-white" />}
        </p>
        <div className="mt-2.5 min-h-[4.5rem]">
          {phase === "working" && (
            <p className="flex items-center gap-2 rounded-xl rounded-bl-sm border border-white/10 px-3.5 py-2.5 text-sm text-muted">
              Preparing the draft in Papr
              <span className="inline-flex gap-1" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="claude-dot size-1 rounded-full bg-accent animate-[claude-dot_1s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </span>
            </p>
          )}
          {phase === "done" && (
            <motion.p
              key="reply"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="rounded-xl rounded-bl-sm border border-white/10 px-3.5 py-2.5 text-sm leading-snug text-white/90"
            >
              Draft INV-0042 is ready: ₹50,000 + IGST 18% (₹9,000) = <span className="font-semibold">₹59,000</span>. Review and approve?
            </motion.p>
          )}
        </div>
      </motion.div>
      </div>
      <div className="h-2 md:h-14" />
    </div>
  );
}
