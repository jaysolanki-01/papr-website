"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { APP_HOST } from "@/config/app-url";
import { Check, ChevronRight, KeyRound, Link2, Plug, Settings, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

/** Types text out over time; instantly complete when motion is reduced. */
function useTyped(text: string, reduce: boolean, delay = 500, speed = 28) {
  const [n, setN] = useState(reduce ? text.length : 0);
  useEffect(() => {
    if (reduce) return;
    let i = 0;
    let int: ReturnType<typeof setInterval>;
    const start = setTimeout(() => { int = setInterval(() => { i += 1; setN(i); if (i >= text.length) clearInterval(int); }, speed); }, delay);
    return () => { clearTimeout(start); clearInterval(int); };
  }, [text, reduce, delay, speed]);
  return text.slice(0, reduce ? text.length : n);
}

/** Flips true after `ms`, to sequence moments inside a scene. */
function useAfter(ms: number, reduce: boolean) {
  const [on, setOn] = useState(reduce);
  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setOn(true), ms);
    return () => clearTimeout(t);
  }, [ms, reduce]);
  return on;
}

function Window({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-black/60">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" />
        <span className="ml-2 truncate text-xs text-muted">{title}</span>
        <span className="ml-auto rounded-full border border-border px-2 py-0.5 text-[0.65rem] text-muted">Illustrative</span>
      </div>
      <div className="relative flex-1 p-4 sm:p-5">{children}</div>
    </div>
  );
}

const Row = ({ icon, label, on, delay = 0, reduce }: { icon: ReactNode; label: string; on?: boolean; delay?: number; reduce: boolean }) => (
  <motion.div
    initial={reduce ? false : { opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay, duration: 0.35 }}
    className={cn("flex min-h-10 items-center gap-3 rounded-xl border px-3 text-sm transition-colors duration-500", on ? "border-accent/60 bg-accent-soft text-white" : "border-border text-muted")}
  >
    {icon}{label}{on && <ChevronRight size={14} className="ml-auto" aria-hidden />}
  </motion.div>
);

const Button = ({ children, pressed }: { children: ReactNode; pressed?: boolean }) => (
  <span className={cn("inline-flex min-h-10 items-center rounded-full bg-accent-fill px-5 text-sm font-medium text-white transition-transform duration-150", pressed && "scale-95")}>{children}</span>
);

/* 1 — token in Papr settings */
function StepToken({ reduce }: { reduce: boolean }) {
  const clicked = useAfter(1300, reduce);
  const shown = useAfter(1700, reduce);
  return (
    <Window title={`${APP_HOST} · Settings`}>
      <div className="grid grid-cols-1 h-full gap-4 sm:grid-cols-[9rem_1fr]">
        <div className="space-y-2">
          <Row reduce={reduce} icon={<Settings size={15} aria-hidden />} label="General" />
          <Row reduce={reduce} icon={<Plug size={15} aria-hidden />} label="Claude AI" on delay={0.1} />
          <Row reduce={reduce} icon={<UserRound size={15} aria-hidden />} label="Team" delay={0.2} />
        </div>
        <div className="space-y-4">
          <p className="text-sm font-medium">Claude AI</p>
          <p className="text-xs text-muted">Create an access token so Claude can read your Papr data.</p>
          <Button pressed={clicked && !shown}>Generate Token</Button>
          {shown && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-xl border border-border bg-surface p-3"
            >
              <p className="text-xs text-muted">Your token (shown once)</p>
              <p className="mt-1 break-all font-mono text-sm tracking-widest">••••••••••••••••••••••</p>
              <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-accent-text"><Check size={13} aria-hidden /> Copied</span>
            </motion.div>
          )}
        </div>
      </div>
    </Window>
  );
}

/* 2 — Claude: Customize → Connectors */
function StepSettings({ reduce }: { reduce: boolean }) {
  const a = useAfter(500, reduce), b = useAfter(1200, reduce), c = useAfter(1900, reduce);
  return (
    <Window title="claude.ai">
      <div className="space-y-3">
        <p className="text-xs text-muted">Navigate</p>
        <Row reduce={reduce} icon={<UserRound size={15} aria-hidden />} label="Claude home" on={a && !b} />
        <Row reduce={reduce} icon={<Settings size={15} aria-hidden />} label="Customize" on={b && !c} delay={0.1} />
        <Row reduce={reduce} icon={<Plug size={15} aria-hidden />} label="Connectors" on={c} delay={0.2} />
      </div>
    </Window>
  );
}

/* 3 — add custom connector, address typed in */
function StepConnector({ url, reduce }: { url: string; reduce: boolean }) {
  const typed = useTyped(url, reduce, 900, 24);
  const done = typed.length >= url.length;
  return (
    <Window title="Connectors">
      <div className="space-y-4">
        <Button pressed={false}>+ Add custom connector</Button>
        <motion.div initial={reduce ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.3 }} className="rounded-xl border border-border bg-surface p-4">
          <p className="mb-2 flex items-center gap-2 text-sm font-medium"><Link2 size={15} aria-hidden /> Connector address</p>
          <div className="min-h-11 break-all rounded-lg border border-border bg-black px-3 py-2.5 font-mono text-xs sm:text-sm">
            {typed}{!done && <span className="ml-px inline-block h-4 w-px animate-pulse bg-white align-middle" />}
          </div>
          <div className="mt-3 flex justify-end"><span className={cn("rounded-full px-4 py-2 text-xs transition-colors", done ? "bg-accent-fill text-white" : "border border-border text-muted")}>Add</span></div>
        </motion.div>
      </div>
    </Window>
  );
}

/* 4 — token as a request header (Advanced settings → Request headers) */
function StepAuth({ reduce }: { reduce: boolean }) {
  const dots = useTyped("•".repeat(22), reduce, 700, 45);
  const done = dots.length >= 22;
  return (
    <Window title="Add custom connector · Advanced settings">
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-sm font-medium"><KeyRound size={15} aria-hidden /> Request headers</p>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 text-xs sm:text-sm">
          <div className="min-h-11 rounded-lg border border-border bg-black px-3 py-2.5 font-mono">Authorization</div>
          <div className="min-h-11 break-all rounded-lg border border-border bg-black px-3 py-2.5 font-mono">Bearer {dots}</div>
        </div>
        <p className="text-xs text-muted">Use the token you copied from Papr settings.</p>
        <div className="flex justify-end"><span className={cn("rounded-full px-5 py-2 text-sm transition-colors", done ? "bg-accent-fill text-white" : "border border-border text-muted")}>Add</span></div>
      </div>
    </Window>
  );
}

/* 5 — connected, ask away */
function StepConnected({ prompts, reduce }: { prompts: string[]; reduce: boolean }) {
  return (
    <Window title="Chat">
      <div className="space-y-4">
        <motion.div initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", duration: 0.5, bounce: 0.3 }} className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-accent-fill text-white"><Check size={18} aria-hidden /></span>
          <span className="text-sm font-medium">Papr connected</span>
        </motion.div>
        <div className="space-y-2">
          {prompts.slice(0, 4).map((p, i) => (
            <motion.div key={p} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.35, duration: 0.4 }} className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm">
              {p}
            </motion.div>
          ))}
        </div>
      </div>
    </Window>
  );
}

export function Visual({ step, url, prompts, reduce }: { step: number; url: string; prompts: string[]; reduce: boolean }) {
  switch (step) {
    case 0: return <StepToken reduce={reduce} />;
    case 1: return <StepSettings reduce={reduce} />;
    case 2: return <StepConnector url={url} reduce={reduce} />;
    case 3: return <StepAuth reduce={reduce} />;
    default: return <StepConnected prompts={prompts} reduce={reduce} />;
  }
}
