"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useCountUp } from "./use-count-up";

/**
 * KPI card in the style of BoardUI's dashboard "plain" stat card (MIT, github.com/BoardUI/boardui):
 * icon tile, label, display value. Pass `number` for a value that rolls to its figure, or `text`.
 */
export function StatCard({ icon, label, number, unit, text, hint, tone = "default" }: { icon: ReactNode; label: string; number?: number; unit?: string; text?: string; hint?: string; tone?: "default" | "alert" }) {
  const n = useCountUp(number ?? 0, 600);
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center gap-3">
        <span className={cn("grid size-9 place-items-center rounded-xl border border-border bg-black/40", tone === "alert" ? "text-accent-text" : "text-white")}>
          {icon}
        </span>
        <p className="text-sm text-muted">{label}</p>
      </div>
      <p className="mt-4 text-3xl font-bold tabular-nums tracking-tight">
        {number !== undefined ? n : text}
        {unit && <>{" "}<span className="text-base font-medium text-muted">{unit}</span></>}
      </p>
      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}
