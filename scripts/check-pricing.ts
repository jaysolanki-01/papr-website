import { defaultPricing } from "../src/config/pricing";
import { annualOfferLabel, annualTotal, monthsFree, priceDisplay } from "../src/lib/pricing";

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
];
const failed = checks.filter(([, ok]) => !ok);
for (const [n, ok] of checks) console.log(`${ok ? "ok  " : "FAIL"} ${n}`);
if (failed.length) process.exit(1);
