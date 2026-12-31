"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { createWorkScene, type WorkCamera, type WorkSceneController } from "./work-scene";
import type { WorkState } from "./states";

export const WORK_STATES: { id: WorkState; label: string }[] = [
  { id: "working", label: "Working" },
  { id: "thinking", label: "Thinking" },
  { id: "success", label: "Success" },
  { id: "relaxed", label: "Relaxed" },
  { id: "returning", label: "Back to work" },
];
export const WORK_CAMERAS_LABEL: { id: WorkCamera; label: string }[] = [
  { id: "threeQuarter", label: "Main 3/4" },
  { id: "side", label: "Side 3/4" },
  { id: "elevated", label: "Elevated" },
  { id: "typing", label: "Hands & laptop" },
  { id: "screen", label: "Screen" },
];

const pill = (on: boolean) =>
  cn(
    "rounded-full border px-3.5 py-1.5 text-[13px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    on ? "border-accent/60 bg-accent-soft text-foreground shadow-[0_0_0_1px_rgb(237_40_48/0.25)]" : "border-white/10 text-muted hover:border-white/25 hover:text-foreground",
  );

/** The working scene with its state and camera controls. Mount client-side only. */
export default function WorkingScene({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const ctl = useRef<WorkSceneController | null>(null);
  const [state, setState] = useState<WorkState>("working");
  const [cam, setCam] = useState<WorkCamera>("threeQuarter");
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!host.current) return;
    const c = createWorkScene(host.current, { auto: true });
    ctl.current = c;
    const off = c.onState(setState);
    return () => {
      off();
      c.dispose();
      ctl.current = null;
    };
  }, []);

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[radial-gradient(ellipse_at_50%_30%,#1f2233_0%,#13141a_55%,#0b0b0e_100%)] shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]">
        <div ref={host} className="aspect-[4/3] max-h-[78vh] min-h-[360px] w-full md:aspect-[16/10]" />
        <p className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-[11px] tracking-wide text-muted backdrop-blur">Drag to rotate</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div role="group" aria-label="Scene state">
          <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">State</p>
          <div className="flex flex-wrap gap-2">
            {WORK_STATES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={state === s.id}
                className={pill(state === s.id)}
                onClick={() => {
                  setAuto(false);
                  ctl.current?.setAuto(false);
                  ctl.current?.setState(s.id);
                }}
              >
                {s.label}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={auto}
              className={pill(auto)}
              onClick={() => {
                const next = !auto;
                setAuto(next);
                ctl.current?.setAuto(next);
              }}
            >
              Auto loop
            </button>
          </div>
        </div>
        <div role="group" aria-label="Camera">
          <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Camera</p>
          <div className="flex flex-wrap gap-2">
            {WORK_CAMERAS_LABEL.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cam === c.id}
                className={pill(cam === c.id)}
                onClick={() => {
                  setCam(c.id);
                  ctl.current?.setCamera(c.id);
                }}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
