"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { priceDisplay, type Interval } from "@/lib/pricing";
import type { PricingData } from "@/types/content";

const options: { value: Interval; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Annual" },
];

export function PricingSection({ pricing, trialDays, planHeading: PlanHeading = "h3" }: { pricing: PricingData; trialDays: number; planHeading?: "h2" | "h3" }) {
  const [interval, setInterval] = useState<Interval>("monthly");
  const reduce = useReducedMotion();
  const groupId = useId();
  const maxSavings = Math.max(
    0,
    ...pricing.plans.map((p) => {
      const d = priceDisplay(p, "annual", pricing);
      return d.kind === "paid" && d.savingsPercent ? d.savingsPercent : 0;
    }),
  );

  return (
    <div>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <div role="radiogroup" aria-label="Billing interval" className="glass inline-flex rounded-full p-1">
          {options.map((o) => {
            const active = interval === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setInterval(o.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") setInterval(interval === "monthly" ? "annual" : "monthly");
                }}
                tabIndex={active ? 0 : -1}
                className={cn("relative min-h-10 rounded-full px-5 text-sm font-medium transition-colors", active ? "text-black" : "text-muted hover:text-white")}
              >
                {active && (
                  <motion.span
                    layoutId={`pill-${groupId}`}
                    className="absolute inset-0 rounded-full bg-white"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <span className="relative">{o.label}</span>
              </button>
            );
          })}
        </div>
        {maxSavings > 0 && <p className="text-sm text-accent">Save up to {maxSavings}% with annual billing</p>}
      </div>

      <ul className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {pricing.plans.map((plan) => {
          const d = priceDisplay(plan, interval, pricing);
          const external = plan.cta.href.startsWith("http");
          return (
            <li
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-2xl border bg-surface p-6",
                plan.popular ? "border-accent/70 shadow-[0_0_0_1px_rgb(237_40_48/0.35),0_24px_60px_-24px_rgb(237_40_48/0.35)]" : "border-border",
              )}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-6 rounded-full bg-accent-fill px-3 py-1 text-xs font-medium text-white">Most popular</span>
              )}
              <PlanHeading className="text-lg font-semibold">{plan.name}</PlanHeading>
              <p className="mt-1 min-h-10 text-sm text-muted">{plan.description}</p>
              <div className="mt-5 min-h-[4.5rem]">
                {d.kind === "custom" ? (
                  <p className="text-3xl font-bold tracking-tight">Custom</p>
                ) : (
                  <>
                    <p className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold tabular-nums tracking-tight">{d.perMonth}</span>
                      <span className="text-sm text-muted">/month</span>
                    </p>
                    <p className="mt-1 text-xs text-muted">{d.billedNote ?? "Billed monthly"}</p>
                  </>
                )}
              </div>
              <Button
                href={plan.cta.href}
                variant={plan.popular ? "primary" : "glass"}
                className="mt-5 w-full"
                {...(external ? { target: "_blank", rel: "noopener" } : {})}
              >
                {plan.cta.label}
              </Button>
              {d.kind !== "custom" && (
                <p className="mt-2 text-center text-xs text-muted">{trialDays}-day free trial. No credit card required.</p>
              )}
              <ul className="mt-6 space-y-2.5 border-t border-border pt-6 text-sm">
                {plan.highlights.map((h) => (
                  <li key={h} className="flex gap-2.5">
                    <Check size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
