"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

type Step = { title: string; body: string };
const FlowDiagram = dynamic(() => import("./flow-diagram"), { ssr: false });

/** The diagram library loads only when this block nears the viewport, so it never competes with first paint. */
export function FlowLazy({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "400px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="h-[56rem] lg:h-[19rem]" aria-hidden>
      {near ? <FlowDiagram steps={steps} /> : <div className="h-full w-full animate-pulse rounded-3xl bg-white/5" />}
    </div>
  );
}
