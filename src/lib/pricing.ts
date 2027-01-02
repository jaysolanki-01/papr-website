import { formatINR } from "@/config/sample-data";
import type { Plan, PricingData } from "@/types/content";

export type Interval = "monthly" | "annual";

export type PriceDisplay =
  | { kind: "custom" }
  | { kind: "paid"; perMonth: string; billedNote: string | null; savingsPercent: number | null; gstNote: string | null };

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

/** GST on a base price in INR, worked out in whole paise. Returns null when no rate is set. */
export function gstBreakdown(base: number, percent: number | null | undefined) {
  if (percent == null || percent <= 0) return null;
  const baseP = Math.round(base * 100);
  const gstP = Math.round((baseP * percent) / 100);
  return { gst: gstP / 100, total: (baseP + gstP) / 100 };
}

const inr2 = (n: number) => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

function gstNote(base: number, percent: number | null | undefined, per: string) {
  const g = gstBreakdown(base, percent);
  return g ? `+ ${percent}% GST ${inr2(g.gst)} = ${inr2(g.total)}/${per}` : null;
}

export function priceDisplay(plan: Plan, interval: Interval, pricing: Pick<PricingData, "annualDiscountPercent" | "gstPercent">): PriceDisplay {
  if (plan.monthlyPrice == null) return { kind: "custom" };
  if (interval === "monthly") {
    return { kind: "paid", perMonth: formatINR(plan.monthlyPrice), billedNote: null, savingsPercent: null, gstNote: gstNote(plan.monthlyPrice, pricing.gstPercent, "month") };
  }
  const total = annualTotal(plan, pricing.annualDiscountPercent)!;
  const gross = plan.monthlyPrice * 12;
  const savings = total < gross ? Math.round((1 - total / gross) * 100) : null;
  return {
    kind: "paid",
    perMonth: formatINR(Math.round(total / 12)),
    billedNote: `Billed ${formatINR(total)} yearly${monthsFree(plan, pricing.annualDiscountPercent) ? ` (${monthsFree(plan, pricing.annualDiscountPercent)} months free)` : ""}`,
    savingsPercent: savings,
    gstNote: gstNote(total, pricing.gstPercent, "year"),
  };
}

/**
 * The "Start free trial" link on a pricing card, tagged so signups can be traced to the plan and billing choice:
 *   utm_source=paprnow_website  utm_medium=pricing_page  utm_campaign=free_trial  utm_content=<plan>_<monthly|annual>
 * Only links into the Papr app get tags (never other sites), and tags already on the link are kept.
 */
export function pricingCtaHref(href: string, planId: string, interval: Interval, appUrl: string): string {
  if (!href.startsWith(appUrl)) return href;
  const url = new URL(href);
  const tags: Record<string, string> = {
    utm_source: "paprnow_website",
    utm_medium: "pricing_page",
    utm_campaign: "free_trial",
    utm_content: `${planId.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_${interval}`,
  };
  for (const [k, v] of Object.entries(tags)) if (!url.searchParams.has(k)) url.searchParams.set(k, v);
  return url.toString();
}
