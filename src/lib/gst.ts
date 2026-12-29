/**
 * GST on services: which taxes apply and how much.
 *
 * This file is plain TypeScript with no dependencies so the same logic can be copied into the invoicing
 * app, its PDF generator and the Claude connector. All maths is done in whole paise (no floating point).
 *
 * Rules implemented (CGST Act s.8-9, IGST Act s.5, UTGST Act s.7-8):
 *  - Supplier's state and place of supply are the same state          -> CGST + SGST, each half of the rate.
 *  - Same, and it is a union territory WITHOUT a legislature          -> CGST + UTGST.
 *  - Different states (or supplier in one, place of supply in another) -> IGST, the full rate.
 *  - The rate is set per line. There is no default of 18% for everything: callers pass the rate.
 *  - The place of supply defaults to the client's state but can be changed per invoice. For some services the
 *    law fixes it elsewhere (for example services linked to immovable property, or events); the user chooses.
 */

export type StateKind = "state" | "ut-with-legislature" | "ut-without-legislature";
export type GstState = { code: string; name: string; kind: StateKind };

/** GST state codes (as printed on a GSTIN's first two digits). */
export const GST_STATES: readonly GstState[] = [
  { code: "01", name: "Jammu and Kashmir", kind: "ut-with-legislature" },
  { code: "02", name: "Himachal Pradesh", kind: "state" },
  { code: "03", name: "Punjab", kind: "state" },
  { code: "04", name: "Chandigarh", kind: "ut-without-legislature" },
  { code: "05", name: "Uttarakhand", kind: "state" },
  { code: "06", name: "Haryana", kind: "state" },
  { code: "07", name: "Delhi", kind: "ut-with-legislature" },
  { code: "08", name: "Rajasthan", kind: "state" },
  { code: "09", name: "Uttar Pradesh", kind: "state" },
  { code: "10", name: "Bihar", kind: "state" },
  { code: "11", name: "Sikkim", kind: "state" },
  { code: "12", name: "Arunachal Pradesh", kind: "state" },
  { code: "13", name: "Nagaland", kind: "state" },
  { code: "14", name: "Manipur", kind: "state" },
  { code: "15", name: "Mizoram", kind: "state" },
  { code: "16", name: "Tripura", kind: "state" },
  { code: "17", name: "Meghalaya", kind: "state" },
  { code: "18", name: "Assam", kind: "state" },
  { code: "19", name: "West Bengal", kind: "state" },
  { code: "20", name: "Jharkhand", kind: "state" },
  { code: "21", name: "Odisha", kind: "state" },
  { code: "22", name: "Chhattisgarh", kind: "state" },
  { code: "23", name: "Madhya Pradesh", kind: "state" },
  { code: "24", name: "Gujarat", kind: "state" },
  { code: "26", name: "Dadra and Nagar Haveli and Daman and Diu", kind: "ut-without-legislature" },
  { code: "27", name: "Maharashtra", kind: "state" },
  { code: "29", name: "Karnataka", kind: "state" },
  { code: "30", name: "Goa", kind: "state" },
  { code: "31", name: "Lakshadweep", kind: "ut-without-legislature" },
  { code: "32", name: "Kerala", kind: "state" },
  { code: "33", name: "Tamil Nadu", kind: "state" },
  { code: "34", name: "Puducherry", kind: "ut-with-legislature" },
  { code: "35", name: "Andaman and Nicobar Islands", kind: "ut-without-legislature" },
  { code: "36", name: "Telangana", kind: "state" },
  { code: "37", name: "Andhra Pradesh", kind: "state" },
  { code: "38", name: "Ladakh", kind: "ut-without-legislature" },
];

/** The standard GST slabs, for a dropdown. Any rate from 0 to 40 is accepted; the user decides per line. */
export const GST_RATE_SLABS = [0, 0.25, 3, 5, 12, 18, 28] as const;

const byCode = new Map(GST_STATES.map((s) => [s.code, s]));
export const findState = (code: string) => byCode.get(code);
/** First two digits of a GSTIN are the state code. Returns undefined for a malformed GSTIN. */
export const stateFromGstin = (gstin: string) => (/^\d{2}[A-Z0-9]{13}$/i.test(gstin.trim()) ? findState(gstin.trim().slice(0, 2)) : undefined);

/** The place of supply starts as the client's state. The user may overwrite it per invoice. */
export const defaultPlaceOfSupply = (clientStateCode: string) => clientStateCode;

export type TaxHead = "CGST" | "SGST" | "UTGST" | "IGST";
export type InvoiceLineInput = { description?: string; amount: number; rate: number };
export type LineTax = { taxable: number; rate: number; cgst: number; sgst: number; utgst: number; igst: number; tax: number; total: number };
export type InvoiceTax = {
  regime: "intra-state" | "intra-union-territory" | "inter-state";
  lines: LineTax[];
  /** One row per tax head and rate, for the totals block, e.g. "IGST 18%". */
  summary: { head: TaxHead; rate: number; label: string; amount: number }[];
  subtotal: number;
  taxTotal: number;
  total: number;
};

const toPaise = (rupees: number) => Math.round(rupees * 100);
const toRupees = (paise: number) => paise / 100;
/** Round half up on non-negative integers: a / b. */
const divRound = (a: number, b: number) => Math.floor((2 * a + b) / (2 * b));
const fmtRate = (r: number) => `${Number.isInteger(r) ? r : r.toString()}%`;

export function computeInvoiceTax(input: { supplierState: string; placeOfSupply: string; lines: InvoiceLineInput[] }): InvoiceTax {
  const supplier = findState(input.supplierState);
  const place = findState(input.placeOfSupply);
  if (!supplier) throw new Error(`Unknown supplier state code: ${input.supplierState}`);
  if (!place) throw new Error(`Unknown place of supply code: ${input.placeOfSupply}`);

  const same = supplier.code === place.code;
  const regime: InvoiceTax["regime"] = !same ? "inter-state" : place.kind === "ut-without-legislature" ? "intra-union-territory" : "intra-state";
  const stateHead: TaxHead = regime === "intra-union-territory" ? "UTGST" : "SGST";

  const totals = new Map<string, { head: TaxHead; rate: number; paise: number }>();
  const add = (head: TaxHead, rate: number, paise: number) => {
    if (paise === 0) return;
    const k = `${head}@${rate}`;
    const cur = totals.get(k) ?? { head, rate, paise: 0 };
    cur.paise += paise;
    totals.set(k, cur);
  };

  let subtotalP = 0;
  let taxP = 0;
  const lines = input.lines.map((l, i): LineTax => {
    if (!Number.isFinite(l.amount) || l.amount < 0) throw new Error(`Line ${i + 1}: amount must be zero or more`);
    if (!Number.isFinite(l.rate) || l.rate < 0 || l.rate > 40) throw new Error(`Line ${i + 1}: GST rate must be between 0 and 40`);
    const base = toPaise(l.amount);
    const bp = Math.round(l.rate * 100); // basis points: 18% = 1800
    let cgst = 0, sgst = 0, utgst = 0, igst = 0;
    if (regime === "inter-state") {
      igst = divRound(base * bp, 10000);
      add("IGST", l.rate, igst);
    } else {
      // Each half is rounded on its own so CGST always equals the state/UT share.
      const half = divRound(base * bp, 20000);
      cgst = half;
      if (stateHead === "UTGST") utgst = half; else sgst = half;
      add("CGST", l.rate / 2, cgst);
      add(stateHead, l.rate / 2, half);
    }
    const tax = cgst + sgst + utgst + igst;
    subtotalP += base;
    taxP += tax;
    return { taxable: toRupees(base), rate: l.rate, cgst: toRupees(cgst), sgst: toRupees(sgst), utgst: toRupees(utgst), igst: toRupees(igst), tax: toRupees(tax), total: toRupees(base + tax) };
  });

  const order: Record<TaxHead, number> = { CGST: 0, SGST: 1, UTGST: 2, IGST: 3 };
  const summary = [...totals.values()]
    .sort((a, b) => a.rate - b.rate || order[a.head] - order[b.head])
    .map((t) => ({ head: t.head, rate: t.rate, label: `${t.head} ${fmtRate(t.rate)}`, amount: toRupees(t.paise) }));

  return { regime, lines, summary, subtotal: toRupees(subtotalP), taxTotal: toRupees(taxP), total: toRupees(subtotalP + taxP) };
}
