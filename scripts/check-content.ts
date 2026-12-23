/* Sanity checks for CMS content specs: defaults validate and survive a form round-trip. */
import { fromForm, toForm } from "../src/lib/cms/codec";
import { specKeys, specs } from "../src/lib/cms/specs";

let failed = 0;
for (const key of specKeys) {
  const spec = specs[key];
  const fields = spec.fields as Parameters<typeof toForm>[0];
  const defaults = spec.defaults as Record<string, unknown>;
  const direct = spec.schema.safeParse(defaults);
  const round = spec.schema.safeParse(fromForm(fields, toForm(fields, defaults)));
  const same = JSON.stringify(round.success ? round.data : null) === JSON.stringify(direct.success ? direct.data : undefined);
  const ok = direct.success && round.success && same;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${key}`, ok ? "" : JSON.stringify(round.success ? "differs" : round.error.issues.slice(0, 2)));
}
process.exit(failed ? 1 : 0);
