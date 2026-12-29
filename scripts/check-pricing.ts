import { defaultPricing } from "../src/config/pricing";
import { gstBreakdown, annualOfferLabel, annualTotal, monthsFree, priceDisplay } from "../src/lib/pricing";

const plan = (id: string) => defaultPricing.plans.find((p) => p.id === id)!;
const d = defaultPricing.annualDiscountPercent;
const checks: [string, boolean][] = [
  ["Solo: yearly ₹3,990 = 10 × ₹399", annualTotal(plan("solo"), d) === 3990 && plan("solo").monthlyPrice! * 10 === 3990],
  ["Pro: yearly ₹7,990 = 10 × ₹799", annualTotal(plan("pro"), d) === 7990 && plan("pro").monthlyPrice! * 10 === 7990],
  ["Business: yearly ₹14,990 = 10 × ₹1,499", annualTotal(plan("business"), d) === 14990 && plan("business").monthlyPrice! * 10 === 14990],
  ["every paid plan gets exactly 2 months free", ["solo", "pro", "business"].every((id) => monthsFree(plan(id), d) === 2)],
  ["toggle label reads '2 months free'", annualOfferLabel(defaultPricing) === "2 months free"],
  ["Enterprise (custom) has no yearly price", annualTotal(plan("enterprise"), d) === null && priceDisplay(plan("enterprise"), "annual", defaultPricing).kind === "custom"],
  ["annual card says billed ₹3,990 yearly (2 months free)", (() => { const x = priceDisplay(plan("solo"), "annual", defaultPricing); return x.kind === "paid" && x.billedNote === "Billed ₹3,990 yearly (2 months free)"; })()],
  ["monthly card shows ₹399 with no note", (() => { const x = priceDisplay(plan("solo"), "monthly", defaultPricing); return x.kind === "paid" && x.perMonth === "₹399" && x.billedNote === null; })()],
  ["no label when plans save different amounts", annualOfferLabel({ annualDiscountPercent: null, plans: [{ ...plan("solo"), annualPrice: 3990 }, { ...plan("pro"), annualPrice: 7191 }] }) === null],
  ["no label when there is no saving", annualOfferLabel({ annualDiscountPercent: null, plans: [{ ...plan("solo"), annualPrice: 4788 }] }) === null],
  ["GST 18% on ₹399 = ₹71.82, total ₹470.82", (() => { const g = gstBreakdown(399, 18); return !!g && g.gst === 71.82 && g.total === 470.82; })()],
  ["GST 18% on ₹7,990 = ₹1,438.20", gstBreakdown(7990, 18)?.gst === 1438.2],
  ["GST differs per plan", new Set(["solo", "pro", "business"].map((id) => gstBreakdown(plan(id).monthlyPrice!, 18)!.gst)).size === 3],
  ["no GST amount when rate is empty", gstBreakdown(399, null) === null && (() => { const x = priceDisplay(plan("solo"), "monthly", { ...defaultPricing, gstPercent: null }); return x.kind === "paid" && x.gstNote === null; })()],
  ["monthly card note: + 18% GST ₹71.82 = ₹470.82 /month", (() => { const x = priceDisplay(plan("solo"), "monthly", defaultPricing); return x.kind === "paid" && x.gstNote === "+ 18% GST ₹71.82 = ₹470.82/month"; })()],
  ["annual card note: GST on ₹3,990 = ₹718.20", (() => { const x = priceDisplay(plan("solo"), "annual", defaultPricing); return x.kind === "paid" && x.gstNote === "+ 18% GST ₹718.20 = ₹4,708.20/year"; })()],
];
const failed = checks.filter(([, ok]) => !ok);
for (const [n, ok] of checks) console.log(`${ok ? "ok  " : "FAIL"} ${n}`);
if (failed.length) process.exit(1);
