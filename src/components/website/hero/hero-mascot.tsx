"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";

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
 * Papr working on a bean bag, shown beside the hero copy. The 3D code loads in its own chunk and only
 * starts once the slot is near the viewport; it is skipped for reduced motion, data saver and no WebGL.
 */
export function HeroMascot({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const reduceMotion = useSafeReducedMotion();
  const supported = useSyncExternalStore(noop, canRun3d, () => false);
  const enabled = supported && !reduceMotion;

  useEffect(() => {
    const el = host.current;
    if (!el || !enabled) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        import("../../mascot/work/work-scene").then(({ createWorkScene }) => {
          if (cancelled) return;
          // Wide screens: the slot overlaps the headline's edge, so pull back and slide the scene right.
          const wide = matchMedia("(min-width: 1024px)").matches;
          dispose = createWorkScene(el, { auto: true, camera: "threeQuarter", zoomOut: wide ? 1.32 : 1.12, offsetX: wide ? 0.07 : 0 }).dispose;
        });
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      dispose?.();
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={host} role="img" aria-label="Papr, the mascot, typing on a laptop from a bean bag" className={className} />;
}
