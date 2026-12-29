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

/** How many months of the monthly price the yearly price saves (2 when yearly = 10 months). Null if it is not a whole number of months. */
export function monthsFree(plan: Plan, discount: number | null): number | null {
  if (plan.monthlyPrice == null || plan.monthlyPrice <= 0) return null;
  const total = annualTotal(plan, discount);
  if (total == null) return null;
  const free = (plan.monthlyPrice * 12 - total) / plan.monthlyPrice;
  return free >= 1 && Number.isInteger(Math.round(free * 1000) / 1000) && Math.abs(free - Math.round(free)) < 1e-9 ? Math.round(free) : null;
}

/** "2 months free" when every paid plan saves the same whole number of months; otherwise null. */
export function annualOfferLabel(pricing: Pick<PricingData, "plans" | "annualDiscountPercent">): string | null {
  const paid = pricing.plans.filter((p) => p.monthlyPrice != null);
  const free = paid.map((p) => monthsFree(p, pricing.annualDiscountPercent));
  if (free.length === 0 || free.some((f) => f == null || f !== free[0])) return null;
  return `${free[0]} month${free[0] === 1 ? "" : "s"} free`;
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
    billedNote: `Billed ${formatINR(total)} yearly${monthsFree(plan, pricing.annualDiscountPercent) ? ` (${monthsFree(plan, pricing.annualDiscountPercent)} months free)` : ""}`,
    savingsPercent: savings,
  };
}
