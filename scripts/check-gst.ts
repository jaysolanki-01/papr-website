import { computeInvoiceTax, defaultPlaceOfSupply, findState, GST_STATES, stateFromGstin } from "../src/lib/gst";

const GJ = "24", MH = "27", CH = "04", DL = "07", LA = "38", PY = "34", AN = "35";
const one = (supplier: string, place: string, amount: number, rate: number) => computeInvoiceTax({ supplierState: supplier, placeOfSupply: place, lines: [{ amount, rate }] });
const labels = (t: ReturnType<typeof one>) => t.summary.map((s) => `${s.label}=${s.amount}`).join(", ");
const throws = (fn: () => unknown) => { try { fn(); return false; } catch { return true; } };

// Landing-page sample: Gujarat supplier, Pune (Maharashtra) client, ₹50,000 at 18%.
const sample = one(GJ, MH, 50000, 18);
const intra = one(GJ, GJ, 50000, 18);
const utIntra = one(CH, CH, 50000, 18);
const delhi = one(DL, DL, 50000, 18);
const mixed = computeInvoiceTax({ supplierState: GJ, placeOfSupply: GJ, lines: [{ amount: 10000, rate: 5 }, { amount: 20000, rate: 18 }, { amount: 5000, rate: 0 }] });
const paise = one(GJ, MH, 999.99, 18);

const checks: [string, boolean][] = [
  // inter-state
  ["inter-state sample: IGST 18% = ₹9,000, total ₹59,000", sample.regime === "inter-state" && labels(sample) === "IGST 18%=9000" && sample.taxTotal === 9000 && sample.total === 59000],
  ["inter-state has no CGST/SGST/UTGST", sample.lines[0].cgst === 0 && sample.lines[0].sgst === 0 && sample.lines[0].utgst === 0],
  // intra-state
  ["intra-state: CGST 9% + SGST 9%, total ₹59,000", intra.regime === "intra-state" && labels(intra) === "CGST 9%=4500, SGST 9%=4500" && intra.total === 59000 && intra.lines[0].igst === 0],
  // union territories
  ["UT without legislature (Chandigarh): CGST 9% + UTGST 9%", utIntra.regime === "intra-union-territory" && labels(utIntra) === "CGST 9%=4500, UTGST 9%=4500" && utIntra.lines[0].sgst === 0],
  ["UT with legislature (Delhi): CGST + SGST, not UTGST", delhi.regime === "intra-state" && labels(delhi) === "CGST 9%=4500, SGST 9%=4500" && delhi.lines[0].utgst === 0],
  ["Puducherry (legislature) uses SGST", labels(one(PY, PY, 1000, 18)).includes("SGST") && !labels(one(PY, PY, 1000, 18)).includes("UTGST")],
  ["Ladakh and Andaman (no legislature) use UTGST", labels(one(LA, LA, 1000, 18)).includes("UTGST") && labels(one(AN, AN, 1000, 18)).includes("UTGST")],
  ["state to UT is inter-state: IGST", labels(one(GJ, CH, 50000, 18)) === "IGST 18%=9000"],
  ["UT to a state is inter-state: IGST", labels(one(CH, GJ, 50000, 18)) === "IGST 18%=9000"],
  ["two different UTs is inter-state: IGST", one(CH, LA, 1000, 18).regime === "inter-state"],
  // per-line rates
  ["rate is per line (5%, 18%, 0%)", mixed.taxTotal === 500 + 3600 && mixed.total === 35000 + 4100 && mixed.lines.map((l) => l.rate).join() === "5,18,0"],
  ["mixed rates make separate summary rows", mixed.summary.map((s) => s.label).join("|") === "CGST 2.5%|SGST 2.5%|CGST 9%|SGST 9%"],
  ["0% line adds no tax and no summary row", one(GJ, MH, 1000, 0).taxTotal === 0 && one(GJ, MH, 1000, 0).summary.length === 0],
  ["1.5% and 0.25% slabs work", one(GJ, MH, 100000, 1.5).taxTotal === 1500 && one(GJ, MH, 100000, 0.25).taxTotal === 250],
  // rounding
  ["paise rounding: ₹999.99 at 18% = ₹180.00", paise.taxTotal === 180 && paise.total === 1179.99],
  ["intra-state halves are equal on odd paise", (() => { const t = one(GJ, GJ, 0.5, 18); return t.lines[0].cgst === t.lines[0].sgst; })()],
  ["no floating-point drift: 3 × ₹33.33 at 18%", (() => { const t = computeInvoiceTax({ supplierState: GJ, placeOfSupply: MH, lines: [33.33, 33.33, 33.33].map((a) => ({ amount: a, rate: 18 })) }); return Number.isInteger(Math.round(t.total * 100)) && t.subtotal === 99.99; })()],
  // place of supply
  ["place of supply defaults to the client's state", defaultPlaceOfSupply(MH) === MH],
  ["overriding the place of supply changes the tax (client in Maharashtra, property in Gujarat)", labels(one(GJ, defaultPlaceOfSupply(MH), 50000, 18)) === "IGST 18%=9000" && labels(one(GJ, GJ, 50000, 18)) === "CGST 9%=4500, SGST 9%=4500"],
  // safety
  ["unknown state code throws", throws(() => one("99", GJ, 100, 18)) && throws(() => one(GJ, "XX", 100, 18))],
  ["negative amount and bad rate throw", throws(() => one(GJ, MH, -1, 18)) && throws(() => one(GJ, MH, 100, -5)) && throws(() => one(GJ, MH, 100, 99)) && throws(() => one(GJ, MH, NaN, 18))],
  // data
  ["state list: unique codes, 36 entries, five UTs without legislature", new Set(GST_STATES.map((s) => s.code)).size === GST_STATES.length && GST_STATES.length === 36 && GST_STATES.filter((s) => s.kind === "ut-without-legislature").length === 5],
  ["GSTIN prefix gives the state (24 = Gujarat)", stateFromGstin("24AAAAA0000A1Z5")?.name === "Gujarat" && stateFromGstin("bad") === undefined && findState("27")?.name === "Maharashtra"],
];
const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) console.log(`${ok ? "ok  " : "FAIL"} ${name}`);
if (failed.length) process.exit(1);
