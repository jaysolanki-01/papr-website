"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import type { MascotAngle, MascotPose } from "./poses";

// three.js is large and needs the browser, so it loads in its own chunk and only when needed.
const MascotCanvas = dynamic(() => import("./mascot-canvas"), { ssr: false });

export interface MascotViewerProps {
  pose?: MascotPose;
  angle?: MascotAngle;
  /** Drag to rotate 360 degrees. */
  interactive?: boolean;
  /** Head and eyes follow the cursor. */
  followPointer?: boolean;
  /** Slow auto-spin until the user touches it. */
  autoRotate?: boolean;
  /** Rigged model, for example "/models/papr-mascot.glb". Omit to use the placeholder character. */
  modelUrl?: string;
  /** Static image shown for reduced motion, slow connections and while the 3D loads. */
  fallbackSrc?: string;
  alt?: string;
  className?: string;
}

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
 * Drop-in 3D mascot. Renders nothing heavy until it scrolls into view, falls back to a still
 * image when 3D is unavailable or the visitor prefers reduced motion, and pauses off-screen.
 */
export function MascotViewer({
  pose = "relaxed",
  angle = "threeQuarter",
  interactive = true,
  followPointer = true,
  autoRotate = false,
  modelUrl,
  fallbackSrc,
  alt = "Papr mascot",
  className,
}: MascotViewerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useSafeReducedMotion();
  const [visible, setVisible] = useState(false);
  // False on the server and during hydration, then the real answer, so markup matches.
  const supported = useSyncExternalStore(noop, canRun3d, () => false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const show3d = supported && !reduceMotion;

  return (
    <div ref={ref} className={cn("relative aspect-square w-full", className)} role="img" aria-label={alt}>
      {fallbackSrc && (
        <Image
          src={fallbackSrc}
          alt=""
          fill
          sizes="(min-width: 768px) 480px, 90vw"
          className={cn("object-contain transition-opacity duration-500", show3d && visible ? "opacity-0" : "opacity-100")}
        />
      )}
      {show3d && visible && (
        <div className="absolute inset-0">
          <MascotCanvas
            pose={pose}
            angle={angle}
            interactive={interactive}
            followPointer={followPointer}
            modelUrl={modelUrl}
            autoRotate={autoRotate}
          />
        </div>
      )}
    </div>
  );
}
