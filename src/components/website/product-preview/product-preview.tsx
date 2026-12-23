import { Reveal } from "@/components/animations/reveal";
import { InvoiceSheet } from "@/components/website/invoice-sheet";
import { formatINR, sampleActivity, sampleClients, sampleDocuments, sampleRevenue } from "@/config/sample-data";
import { cn } from "@/lib/utils";

function RevenueChart() {
  const w = 480, h = 140, max = 100;
  const pts = sampleRevenue.map((v, i) => [(i / (sampleRevenue.length - 1)) * w, h - (v / max) * h] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h + 4}`} className="h-36 w-full" role="img" aria-label="Revenue trend, illustrative">
      <path d={`${line} L${w} ${h} L0 ${h} Z`} fill="rgb(237 40 48 / 0.12)" />
      <path d={line} fill="none" stroke="#ED2830" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

const kpis = [
  ["Total invoices", "42"],
  ["Total outstanding", formatINR(95500)],
  ["Payments received", formatINR(412000)],
];

const statusTone = (s: string) => (s === "Overdue" ? "text-accent-text" : "text-muted");

export function ProductPreview() {
  return (
    <section id="product" className="py-24 sm:py-32" aria-labelledby="product-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-12 max-w-2xl">
            <p className="mb-4 text-sm font-medium text-accent">Product</p>
            <h2 id="product-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              A clear view of your whole business.
            </h2>
            <p className="mt-4 text-sm text-muted">The interface below shows illustrative sample data.</p>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
            <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
              <div className="grid gap-3 sm:grid-cols-3">
                {kpis.map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-border bg-black/40 p-4">
                    <p className="text-xs text-muted">{k}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-border bg-black/40 p-4">
                <p className="text-xs text-muted">Revenue, last 12 months</p>
                <RevenueChart />
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-border">
                  <p className="border-b border-border px-4 py-3 text-sm font-medium">Recent documents</p>
                  <ul className="divide-y divide-border text-sm">
                    {sampleDocuments.map((d) => (
                      <li key={d.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                        <span className="min-w-0 truncate">{d.client}</span>
                        <span className={cn("shrink-0 text-xs", statusTone(d.status))}>{d.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-4">
                  <div className="rounded-xl border border-border">
                    <p className="border-b border-border px-4 py-3 text-sm font-medium">Clients</p>
                    <ul className="divide-y divide-border text-sm">
                      {sampleClients.slice(0, 3).map((c) => (
                        <li key={c.name} className="flex justify-between gap-3 px-4 py-2.5">
                          <span className="min-w-0 truncate">{c.name}</span>
                          <span className="shrink-0 text-muted">{c.docs} docs</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-border p-4">
                    <p className="mb-2 text-sm font-medium">Recent activity</p>
                    <ul className="space-y-1.5 text-xs text-muted">
                      {sampleActivity.map((a) => (
                        <li key={a} className="flex gap-2"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-accent" />{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:sticky lg:top-24 lg:self-start">
              <InvoiceSheet />
              <p className="mt-3 text-center text-[0.7rem] text-muted">Illustrative sample invoice</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
