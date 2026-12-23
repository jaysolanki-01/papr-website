import { accessState, canUsePaidFeatures } from "../src/lib/trial";
import { passwordSchema, signUpSchema } from "../src/lib/validations/auth";
import { isDisposableEmail } from "../src/lib/validations/email-domains";

const now = new Date("2026-03-10T12:00:00Z");
const ws = (o: object) => ({ trial_eligible: true, trial_started_at: "2026-03-03T12:00:00Z", trial_ends_at: "2026-03-10T12:00:00Z", subscription_status: "none" as const, ...o });
const at = (iso: string) => ({ trial_ends_at: iso });
const checks: [string, boolean][] = [
  ["7 days left on day 0", (() => { const s = accessState(ws(at("2026-03-17T12:00:00Z")), now); return s.kind === "trial" && s.daysRemaining === 7; })()],
  ["1 day left (partial day rounds up)", (() => { const s = accessState(ws(at("2026-03-10T18:00:00Z")), now); return s.kind === "trial" && s.daysRemaining === 1; })()],
  ["expired exactly at end", accessState(ws(at("2026-03-10T12:00:00Z")), now).kind === "expired"],
  ["expired after end", accessState(ws(at("2026-03-01T00:00:00Z")), now).kind === "expired"],
  ["not eligible", accessState({ trial_eligible: false, trial_started_at: null, trial_ends_at: null, subscription_status: "none" }, now).kind === "not_eligible"],
  ["active subscription wins over expired trial", accessState(ws({ ...at("2026-03-01T00:00:00Z"), subscription_status: "active" }), now).kind === "subscribed"],
  ["trial can use paid features", canUsePaidFeatures(accessState(ws(at("2026-03-17T12:00:00Z")), now))],
  ["expired cannot", !canUsePaidFeatures(accessState(ws(at("2026-03-01T00:00:00Z")), now))],
  ["weak passwords rejected", ["short1A", "alllowercase123", "ALLUPPERCASE123", "NoDigitsHereAtAll"].every((p) => !passwordSchema.safeParse(p).success)],
  ["strong password accepted", passwordSchema.safeParse("Correct-Horse-7").success],
  ["disposable domain detected", isDisposableEmail("x@Mailinator.com") && !isDisposableEmail("x@acme.in")],
  ["signup requires terms", !signUpSchema.safeParse({ fullName: "Asha M", email: "a@acme.in", password: "Correct-Horse-7", company: "Acme", phone: "", acceptTerms: false }).success],
  ["signup valid with blank phone", signUpSchema.safeParse({ fullName: "Asha M", email: "a@acme.in", password: "Correct-Horse-7", company: "Acme", phone: "", acceptTerms: true }).success],
  ["bad phone rejected", !signUpSchema.safeParse({ fullName: "Asha M", email: "a@acme.in", password: "Correct-Horse-7", company: "Acme", phone: "abc", acceptTerms: true }).success],
];
let failed = 0;
for (const [n, ok] of checks) { if (!ok) failed++; console.log(ok ? "ok  " : "FAIL", n); }
process.exit(failed ? 1 : 0);
