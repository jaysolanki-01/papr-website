import { RevenueChartLazy } from "@/components/charts/revenue-chart-lazy";
import { Reveal } from "@/components/animations/reveal";
import { formatINR, sampleActivity, sampleClients, sampleDocuments } from "@/config/sample-data";
import { cn } from "@/lib/utils";

const kpis = [
  ["Total invoices", "42"],
  ["Total outstanding", formatINR(95500)],
  ["Payments received", formatINR(412000)],
];

const statusTone = (s: string) => (s === "Overdue" ? "text-accent-text" : "text-muted");

export function ProductPreview() {
  return (
    <section id="product" className="py-14 sm:py-20" aria-labelledby="product-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-8 max-w-2xl">
            <p className="mb-4 text-sm font-medium text-accent">Product</p>
            <h2 id="product-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              A clear view of your whole business.
            </h2>
            <p className="mt-4 text-sm text-muted">The interface below shows illustrative sample data.</p>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
            <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {kpis.map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-border bg-black/40 p-4">
                    <p className="text-xs text-muted">{k}</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-border bg-black/40 p-4">
                <p className="text-xs text-muted">Revenue, last 12 months</p>
                <RevenueChartLazy />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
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
              <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
                <p className="text-sm font-medium">Who owes you</p>
                <p className="mt-1 text-xs text-muted">Outstanding by client</p>
                <ul className="mt-4 divide-y divide-border text-sm">
                  {sampleClients.filter((c) => c.outstanding > 0).sort((a, b) => b.outstanding - a.outstanding).map((c) => (
                    <li key={c.name} className="flex items-center justify-between gap-3 py-3">
                      <span className="min-w-0 truncate">{c.name}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{formatINR(c.outstanding)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex justify-between border-t border-border pt-3 text-sm"><span className="text-muted">Total outstanding</span><span className="font-semibold tabular-nums">{formatINR(sampleClients.reduce((n, c) => n + c.outstanding, 0))}</span></p>
                <p className="mt-3 text-center text-[0.7rem] text-muted">Illustrative sample data</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
