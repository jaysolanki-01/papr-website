"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const RevenueChart = dynamic(() => import("./revenue-chart"), { ssr: false });
const Placeholder = () => <div className="h-36 w-full animate-pulse rounded-lg bg-white/5" aria-hidden />;

/** The chart library is fetched only when this block nears the viewport, so it never competes with first paint. */
export function RevenueChartLazy() {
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
    <div ref={ref} role="img" aria-label="Revenue trend, illustrative sample data" className="h-36">
      {near ? <RevenueChart /> : <Placeholder />}
    </div>
  );
}
