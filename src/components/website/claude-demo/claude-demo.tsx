"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ClaudeIcon } from "@/components/ui/claude-icon";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { Check, Loader2, RotateCcw } from "lucide-react";
import { InvoiceSheet } from "@/components/website/invoice-sheet";
import { cn } from "@/lib/utils";

const PROMPT = "Create an invoice for ABC Technologies for website development worth ₹50,000 with applicable GST.";

const STEPS = [
  { title: "Identify the client", detail: "ABC Technologies matched in your client list" },
  { title: "Prepare the invoice draft", detail: "Website development · ₹50,000" },
  { title: "Apply the right GST", detail: "Gujarat to Maharashtra: IGST 18% = ₹9,000" },
  { title: "Generate the document", detail: "INV-0042 created" },
  { title: "Present for review", detail: "Waiting for your approval" },
];

const STEP_MS = 1100;

/** Where the scripted demo is, for anything that wants to react to it (the Papr + Claude duo scene). */
export type DemoPhase = "idle" | "handoff" | "working" | "done";

export function ClaudeDemo({ onPhase }: { onPhase?: (phase: DemoPhase) => void } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduce = useSafeReducedMotion();
  const [progress, setProgress] = useState(0); // completed steps (animated)
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const timers = STEPS.map((_, i) => setTimeout(() => setProgress(i + 1), 900 + STEP_MS * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, [inView, run, reduce]);

  const done = reduce ? STEPS.length : progress;

  const finished = done >= STEPS.length;

  // Report the phase: the request is handed over at the start, Claude works through the steps, then it is done.
  const phase: DemoPhase = !inView ? "idle" : finished ? "done" : done === 0 ? "handoff" : "working";
  useEffect(() => {
    onPhase?.(phase);
  }, [phase, run, onPhase]);

  return (
    <div ref={ref} className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.05fr_1fr]">
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-medium"><ClaudeIcon size={16} /> Claude · Papr workspace</p>
          <span className="rounded-full border border-border px-2.5 py-1 text-xs text-muted">Illustrative demo</span>
        </div>

        <p className="ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-white/10 px-4 py-3 text-[0.95rem] leading-snug">
          {PROMPT}
        </p>

        <ol className="mt-5 space-y-1" aria-live="polite" aria-label="Papr workflow steps">
          {STEPS.map((s, i) => {
            const complete = i < done;
            const active = i === done && inView && !finished;
            return (
              <li
                key={s.title}
                className={cn(
                  "flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all duration-500",
                  complete || active ? "text-white" : "text-muted",
                  active && "bg-white/[0.04]",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border text-[0.65rem]",
                    complete ? "border-accent bg-accent text-white" : "border-border text-muted",
                  )}
                >
                  {complete ? <Check size={12} strokeWidth={3} aria-hidden /> : active ? <Loader2 size={12} className="animate-spin motion-reduce:animate-none" aria-hidden /> : i + 1}
                </span>
                <span className="text-sm">
                  <span className="font-medium">{s.title}</span>
                  <span className={cn("block", complete || active ? "text-muted" : "text-[#8a8a8a]")}>{s.detail}</span>
                </span>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-xs leading-relaxed text-muted">
            A scripted demonstration, not a live Claude connection. Papr is not affiliated with or endorsed by Anthropic.
          </p>
          {!reduce && (
            <button
              type="button"
              onClick={() => {
                setProgress(0);
                setRun((r) => r + 1);
              }}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm text-muted hover:text-white"
            >
              <RotateCcw size={14} aria-hidden /> Replay
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <AnimatePresence mode="wait">
          {done >= 4 ? (
            <motion.div
              key="invoice"
              initial={reduce ? false : { opacity: 0, y: 24, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <InvoiceSheet />
              <div className="glass mt-3 flex items-center justify-between rounded-2xl px-4 py-3">
                <span className="text-sm text-white/90">{finished ? "Draft ready for your review" : "Finishing up…"}</span>
                <span className="rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent-text">Draft</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={false}
              exit={{ opacity: 0 }}
              className="grid min-h-[320px] place-items-center rounded-2xl border border-dashed border-border text-sm text-muted"
            >
              Your invoice will appear here
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
