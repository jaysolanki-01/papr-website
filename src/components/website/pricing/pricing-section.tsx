"use client";

import { useState } from "react";
import { SegmentGroup } from "@ark-ui/react/segment-group";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { annualOfferLabel, priceDisplay, pricingCtaHref, type Interval } from "@/lib/pricing";
import { APP_URL } from "@/config/app-url";
import type { PricingData } from "@/types/content";

const options: { value: Interval; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Annual" },
];

export function PricingSection({ pricing, trialDays, planHeading: PlanHeading = "h3" }: { pricing: PricingData; trialDays: number; planHeading?: "h2" | "h3" }) {
  const [interval, setInterval] = useState<Interval>("monthly");
  const maxSavings = Math.max(
    0,
    ...pricing.plans.map((p) => {
      const d = priceDisplay(p, "annual", pricing);
      return d.kind === "paid" && d.savingsPercent ? d.savingsPercent : 0;
    }),
  );

  const offer = annualOfferLabel(pricing);

  return (
    <div>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <SegmentGroup.Root
          value={interval}
          onValueChange={(d) => d.value && setInterval(d.value as Interval)}
          aria-label="Billing interval"
          className="glass relative inline-flex rounded-full p-1"
        >
          <SegmentGroup.Indicator className="absolute left-[var(--left)] top-[var(--top)] h-[var(--height)] w-[var(--width)] rounded-full bg-white transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" />
          {options.map((o) => (
            <SegmentGroup.Item
              key={o.value}
              value={o.value}
              className="relative z-10 inline-flex min-h-10 cursor-pointer items-center rounded-full px-5 text-sm font-medium text-muted transition-colors data-[state=checked]:text-black hover:text-white data-[state=checked]:hover:text-black focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white"
            >
              <SegmentGroup.ItemText>{o.label}</SegmentGroup.ItemText>
              {o.value === "annual" && offer && (
                <span className="ml-2 rounded-full bg-accent-fill px-2 py-0.5 text-[0.7rem] font-semibold leading-none text-white">{offer}</span>
              )}
              <SegmentGroup.ItemControl />
              <SegmentGroup.ItemHiddenInput />
            </SegmentGroup.Item>
          ))}
        </SegmentGroup.Root>
        {offer ? <p className="text-sm text-accent-text">Pay for 10 months, get 12 with annual billing</p> : maxSavings > 0 && <p className="text-sm text-accent-text">Save up to {maxSavings}% with annual billing</p>}
      </div>

      <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
              <div className="mt-5 min-h-[6.5rem]">
                {d.kind === "custom" ? (
                  <p className="text-3xl font-bold tracking-tight">Custom</p>
                ) : (
                  <>
                    <p className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold tabular-nums tracking-tight">{d.perMonth}</span>
                      <span className="whitespace-nowrap text-xs text-muted">/month <span className="font-medium text-white">+ GST</span></span>
                    </p>
                    <p className="mt-1 text-xs text-muted">{d.billedNote ?? "Billed monthly"}</p>
                    {d.gstNote && <p className="text-xs text-muted">{d.gstNote}</p>}
                  </>
                )}
              </div>
              <Button
                href={pricingCtaHref(plan.cta.href, plan.id, interval, APP_URL)}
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
