import { Check } from "lucide-react";
import { formatINR, sampleClients, sampleDocuments, sampleRevenue } from "@/config/sample-data";
import { computeInvoiceTax } from "@/lib/gst";
import { cn } from "@/lib/utils";

const Frame = ({ children, label }: { children: React.ReactNode; label: string }) => (
  <figure className="rounded-2xl border border-border bg-surface p-4 sm:p-6" aria-label={`${label} (illustrative sample)`}>
    {children}
    <figcaption className="mt-4 text-[0.7rem] text-muted">Illustrative sample data</figcaption>
  </figure>
);

const gstCases = [
  { title: "Same state", route: "Gujarat → Gujarat", tax: computeInvoiceTax({ supplierState: "24", placeOfSupply: "24", lines: [{ amount: 50000, rate: 18 }] }) },
  { title: "Different state", route: "Gujarat → Maharashtra", tax: computeInvoiceTax({ supplierState: "24", placeOfSupply: "27", lines: [{ amount: 50000, rate: 18 }] }) },
];

export function InvoiceMock() {
  return (
    <Frame label="GST on an invoice">
      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-white px-3 py-1.5 font-medium text-black">GST invoice</span>
        <span className="rounded-full border border-border px-3 py-1.5 text-muted">Non-GST invoice</span>
      </div>
      <p className="mb-3 text-xs text-muted">The rate is set on each line. The place of supply starts as your client’s state, and you can change it.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {gstCases.map((c) => (
          <div key={c.title} className="rounded-xl border border-border bg-black/40 p-4">
            <p className="text-sm font-medium">{c.title}</p>
            <p className="text-xs text-muted">{c.route}</p>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Service, ₹50,000 at 18%</dt></div>
              {c.tax.summary.map((t) => (
                <div key={t.label} className="flex justify-between gap-3"><dt>{t.label}</dt><dd className="tabular-nums">{formatINR(t.amount)}</dd></div>
              ))}
              <div className="flex justify-between gap-3 border-t border-border pt-1.5 font-semibold"><dt>Total</dt><dd className="tabular-nums">{formatINR(c.tax.total)}</dd></div>
            </dl>
          </div>
        ))}
      </div>
    </Frame>
  );
}

const stages = [
  { name: "Draft", items: [["PRP-0019", "Kite Analytics"]] },
  { name: "Sent", items: [["PRP-0018", "Meridian Foods"], ["PRP-0016", "Orbit Labs"]] },
  { name: "Approved", items: [["PRP-0017", "Lotus Interiors"]] },
];

export function ProposalMock() {
  return (
    <Frame label="Proposal pipeline">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stages.map((s) => (
          <div key={s.name}>
            <p className="mb-2 flex items-center gap-1.5 text-xs text-muted">
              <span className={cn("size-1.5 rounded-full", s.name === "Approved" ? "bg-accent" : "bg-[#444]")} />
              {s.name}
            </p>
            <div className="space-y-2">
              {s.items.map(([id, c]) => (
                <div key={id} className="rounded-lg border border-border bg-black/40 p-2.5 sm:p-3">
                  <p className="text-[0.7rem] text-muted">{id}</p>
                  <p className="mt-0.5 truncate text-xs font-medium sm:text-sm">{c}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function ClientMock() {
  const c = sampleClients[0];
  return (
    <Frame label="Client record">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-white/10 text-sm font-semibold">AT</span>
        <div>
          <p className="font-semibold">{c.name}</p>
          <p className="text-xs text-muted">Pune, Maharashtra</p>
        </div>
      </div>
      <p className="mb-2 mt-5 text-xs text-muted">Document history</p>
      <ul className="divide-y divide-border rounded-xl border border-border text-sm">
        {sampleDocuments.slice(0, 3).map((d) => (
          <li key={d.id} className="flex justify-between gap-3 px-3 py-2.5">
            <span className="min-w-0 truncate">{d.kind} {d.id}</span>
            <span className="shrink-0 text-muted">{d.status}</span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function PaymentsMock() {
  const rows = [
    ["INV-0040", "Kite Analytics", 12000, "Received"],
    ["INV-0038", "Lotus Interiors", 45000, "Received"],
    ["INV-0041", "Meridian Foods", 24500, "Overdue"],
  ] as const;
  return (
    <Frame label="Payment ledger">
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-black/40 p-3">
          <p className="text-xs text-muted">Received</p>
          <p className="text-lg font-semibold tabular-nums">{formatINR(57000)}</p>
        </div>
        <div className="rounded-xl border border-border bg-black/40 p-3">
          <p className="text-xs text-muted">Outstanding</p>
          <p className="text-lg font-semibold tabular-nums">{formatINR(24500)}</p>
        </div>
      </div>
      <ul className="divide-y divide-border text-sm">
        {rows.map(([id, name, amt, st]) => (
          <li key={id} className="flex items-center justify-between gap-3 py-2.5">
            <span className="min-w-0 truncate">{name}</span>
            <span className="flex shrink-0 items-center gap-3">
              <span className="tabular-nums text-muted">{formatINR(amt)}</span>
              <span className={cn("text-xs", st === "Overdue" ? "text-accent-text" : "text-muted")}>{st}</span>
            </span>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

export function ExpensesMock() {
  const rows = [["Hosting", "Software", 3200], ["Co-working", "Office", 8000], ["Design tools", "Software", 1800]] as const;
  return (
    <Frame label="Expense list">
      <ul className="divide-y divide-border text-sm">
        {rows.map(([n, cat, amt]) => (
          <li key={n} className="flex items-center justify-between py-3">
            <span>
              {n} <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-[0.65rem] text-muted">{cat}</span>
            </span>
            <span className="tabular-nums">{formatINR(amt)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        <Check size={13} className="text-accent" aria-hidden /> Records stay organised by category
      </p>
    </Frame>
  );
}

export function ReportsMock() {
  const max = Math.max(...sampleRevenue);
  return (
    <Frame label="Business report">
      <p className="text-xs text-muted">Invoiced vs collected</p>
      <div className="mt-4 flex h-36 items-end gap-1.5 sm:gap-2" aria-hidden>
        {sampleRevenue.map((v, i) => (
          <div key={i} className="flex-1 rounded-t bg-white/15" style={{ height: `${(v / max) * 100}%` }}>
            {i === sampleRevenue.length - 1 && <div className="h-full rounded-t bg-accent" />}
          </div>
        ))}
      </div>
    </Frame>
  );
}
