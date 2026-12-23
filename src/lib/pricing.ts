import { formatINR } from "@/config/sample-data";
import type { Plan, PricingData } from "@/types/content";

export type Interval = "monthly" | "annual";

export type PriceDisplay =
  | { kind: "custom" }
  | { kind: "paid"; perMonth: string; billedNote: string | null; savingsPercent: number | null };

/** Yearly total for a plan, honouring an explicit price first, then a configured discount. */
export function annualTotal(plan: Plan, discount: number | null): number | null {
  if (plan.monthlyPrice == null) return null;
  if (plan.annualPrice != null) return plan.annualPrice;
  const gross = plan.monthlyPrice * 12;
  return discount && discount > 0 ? Math.round(gross * (1 - discount / 100)) : gross;
}

export function priceDisplay(plan: Plan, interval: Interval, pricing: Pick<PricingData, "annualDiscountPercent">): PriceDisplay {
  if (plan.monthlyPrice == null) return { kind: "custom" };
  if (interval === "monthly") {
    return { kind: "paid", perMonth: formatINR(plan.monthlyPrice), billedNote: null, savingsPercent: null };
  }
  const total = annualTotal(plan, pricing.annualDiscountPercent)!;
  const gross = plan.monthlyPrice * 12;
  const savings = total < gross ? Math.round((1 - total / gross) * 100) : null;
  return {
    kind: "paid",
    perMonth: formatINR(Math.round(total / 12)),
    billedNote: `Billed ${formatINR(total)} yearly`,
    savingsPercent: savings,
  };
}
