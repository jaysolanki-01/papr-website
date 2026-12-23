"use client";

import { cn } from "@/lib/utils";

/**
 * Progress rail after BoardUI's Progress (MIT, github.com/BoardUI/boardui): the fill moves by
 * `translate` instead of width, so it eases on the compositor. Plain implementation, with
 * role="progressbar" so it is announced with its label and value.
 */
export function ProgressTrack({ value, max = 100, label, valueText, className }: { value: number; max?: number; label: string; valueText?: string; className?: string }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText} className={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-white/10", className)}>
      <span
        className="absolute inset-0 rounded-full bg-accent-fill transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ translate: `${-(100 - pct)}% 0` }}
      />
    </div>
  );
}
