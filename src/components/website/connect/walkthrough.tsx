"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { Check, Copy, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ContentOf } from "@/lib/cms/specs";
import { Visual } from "./visuals";

type Content = ContentOf<"home.connect">;
const STEP_MS = 6000;

export function ConnectWalkthrough({ content }: { content: Content }) {
  const reduce = useSafeReducedMotion();
  const steps = content.steps;
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // hover / focus inside pauses temporarily
  const [inView, setInView] = useState(false);
  const [round, setRound] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const autoplay = playing && !hold && inView && !reduce && steps.length > 1;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => { setActive((a) => (a + 1) % steps.length); setRound((r) => r + 1); }, STEP_MS);
    return () => clearTimeout(t);
  }, [autoplay, active, round, steps.length]);

  const go = useCallback((i: number) => { setActive(i); setRound((r) => r + 1); }, []);

  const copy = async () => {
    try { await navigator.clipboard.writeText(content.connectorUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable: address stays selectable */ }
  };

  return (
    <div
      ref={root}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false); }}
      className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14"
    >
      <div>
        <ol className="space-y-2">
          {steps.map((s, i) => {
            const isActive = i === active;
            const details = s.details.split("\n").map((d) => d.trim()).filter(Boolean);
            return (
              <li key={`${s.title}-${i}`}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={isActive ? "step" : undefined}
                  aria-expanded={isActive}
                  className={cn("flex w-full gap-4 rounded-2xl border p-4 text-left transition-colors sm:p-5", isActive ? "border-border bg-surface" : "border-transparent hover:bg-white/[0.03]")}
                >
                  <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border text-sm tabular-nums transition-colors", isActive ? "border-accent bg-accent-fill text-white" : i < active ? "border-border text-white" : "border-border text-muted")}>
                    {i < active ? <Check size={15} aria-hidden /> : i + 1}
                    <span className="sr-only">{`Step ${i + 1}`}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-lg font-semibold tracking-tight transition-colors", isActive ? "text-white" : "text-muted")}>{s.title}</span>
                    <span className={cn("grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                      <span className="overflow-hidden">
                        <span className="block pt-2 text-muted">{s.body}</span>
                        {details.length > 0 && (
                          <span className="mt-3 block space-y-1.5 text-sm text-muted">
                            {details.map((d, k) => (
                              <span key={d} className="flex gap-2"><span className="tabular-nums text-accent-text">{k + 1}.</span>{d}</span>
                            ))}
                          </span>
                        )}
                        {isActive && i === 2 && (
                          <span className="mt-4 flex flex-wrap items-center gap-2">
                            <code className="max-w-full select-all break-all rounded-lg border border-border bg-black px-3 py-2 text-sm text-white">{content.connectorUrl}</code>
                          </span>
                        )}
                        {isActive && i === steps.length - 1 && content.prompts.length > 0 && (
                          <span className="mt-4 block">
                            <span className="text-sm font-medium text-white">{content.successTitle}</span>
                            <span className="mt-2 block space-y-1.5">
                              {content.prompts.map((p) => <span key={p} className="block text-sm text-muted">“{p}”</span>)}
                            </span>
                          </span>
                        )}
                      </span>
                    </span>
                    {isActive && (
                      <span className="mt-4 block h-0.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
                        <span
                          key={`${active}-${round}`}
                          className={cn("block h-full origin-left bg-accent-fill", autoplay ? "[animation:connect-progress_6000ms_linear_forwards]" : "scale-x-0")}
                        />
                      </span>
                    )}
                  </span>
                </button>
                {isActive && i === 2 && (
                  <div className="px-5 pb-1 pt-2 sm:pl-[4.25rem]">
                    <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm hover:bg-white/5">
                      {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                      {copied ? "Copied" : "Copy address"}
                    </button>
                    <span role="status" className="sr-only">{copied ? "Address copied to clipboard" : ""}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex items-center gap-3">
          {!reduce && (
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={!playing} className="inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border px-4 text-sm text-muted hover:bg-white/5 hover:text-white">
              {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
              {playing ? "Pause walkthrough" : "Play walkthrough"}
            </button>
          )}
          <p className="text-xs text-muted">The screens shown are illustrative.</p>
        </div>
      </div>

      <div className="relative order-first h-[24rem] sm:h-[26rem] lg:order-none lg:sticky lg:top-28 lg:self-start" aria-hidden>
        <div className="glass absolute inset-0 overflow-hidden rounded-3xl p-4 sm:p-6" style={{ background: "rgb(21 21 21 / 0.7)" }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${active}-${round}`}
              initial={reduce ? false : { opacity: 0, y: 12, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <Visual step={Math.min(active, 4)} url={content.connectorUrl} prompts={content.prompts} reduce={!!reduce} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-muted lg:col-span-2">Papr is not affiliated with or endorsed by Anthropic. Claude is a product of Anthropic.</p>
    </div>
  );
}
