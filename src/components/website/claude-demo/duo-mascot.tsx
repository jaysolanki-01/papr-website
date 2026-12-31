"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import type { DuoStep } from "@/components/mascot/work/states";
import type { WorkSceneController } from "@/components/mascot/work/work-scene";

type Connection = { saveData?: boolean; effectiveType?: string };
const noop = () => () => {};

function canRun3d() {
  if (typeof window === "undefined") return false;
  const c = (navigator as Navigator & { connection?: Connection }).connection;
  if (c?.saveData || (c?.effectiveType && /(^|-)2g$/.test(c.effectiveType))) return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Papr and its Claude companion, shown below the Claude demo. `step` follows the demo (handoff, working, done);
 * `null` lets the scene run its own timed loop. The 3D code loads in its own chunk, only once the band is near
 * the viewport, and is skipped entirely for reduced motion, data saver and no WebGL.
 */
export function DuoMascot({ step, className }: { step: DuoStep | null; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const ctl = useRef<WorkSceneController | null>(null);
  const latest = useRef<DuoStep | null>(step);
  const reduceMotion = useSafeReducedMotion();
  const supported = useSyncExternalStore(noop, canRun3d, () => false);
  const enabled = supported && !reduceMotion;

  useEffect(() => {
    latest.current = step;
    ctl.current?.setDuoStep(step);
  }, [step]);

  useEffect(() => {
    const el = host.current;
    if (!el || !enabled) return;
    let cancelled = false;
    let mounted = false;
    const mount = () => {
      if (mounted) return;
      mounted = true;
      import("@/components/mascot/work/work-scene").then(({ createWorkScene }) => {
        if (cancelled) return;
        const wide = matchMedia("(min-width: 1024px)").matches;
        const c = createWorkScene(el, { duo: true, zoomOut: wide ? 1.0 : 1.12 });
        ctl.current = c;
        c.setDuoStep(latest.current);
      });
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && mount(), { rootMargin: "200px" });
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      ctl.current?.dispose();
      ctl.current = null;
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={host} data-duo-step={step ?? "auto"} role="img" aria-label="Papr and its Claude companion working together on a laptop" className={className} />;
}
