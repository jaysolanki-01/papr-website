import { formatINR, sampleInvoice as inv } from "@/config/sample-data";
import { cn } from "@/lib/utils";

/** Light paper-style invoice used across the hero, Claude demo and product preview. */
export function InvoiceSheet({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <div className={cn("rounded-xl bg-white p-5 text-black shadow-2xl sm:p-6", className)} aria-label="Sample invoice">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[0.7rem] text-neutral-500">Tax invoice</p>
          <p className="text-lg font-bold tracking-tight">{inv.number}</p>
        </div>
        <div className="text-right text-[0.7rem] leading-relaxed text-neutral-500">
          <p>Issued {inv.issued}</p>
          <p>Due {inv.due}</p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 text-[0.72rem] leading-relaxed">
        <div>
          <p className="text-neutral-500">From</p>
          <p className="font-semibold">{inv.from.name}</p>
          <p className="text-neutral-500">{inv.from.detail}</p>
          {!compact && <p className="text-neutral-500">GSTIN {inv.from.gstin}</p>}
        </div>
        <div>
          <p className="text-neutral-500">Billed to</p>
          <p className="font-semibold">{inv.to.name}</p>
          <p className="text-neutral-500">{inv.to.detail}</p>
          {!compact && <p className="text-neutral-500">Place of supply: {inv.placeOfSupply}</p>}
        </div>
      </div>
      <table className="mt-4 w-full text-[0.72rem]">
        <thead>
          <tr className="border-b border-neutral-200 text-left text-neutral-500">
            <th className="pb-1.5 font-normal">Item{compact ? "" : " (GST rate)"}</th>
            <th className="pb-1.5 text-right font-normal">Amount</th>
          </tr>
        </thead>
        <tbody>
          {inv.items.map((i) => (
            <tr key={i.description}>
              <td className="py-2">{i.description}{!compact && <span className="text-neutral-500"> ({i.gstRate}%)</span>}</td>
              <td className="py-2 text-right tabular-nums">{formatINR(i.qty * i.rate)}</td>
            </tr>
          ))}
          {inv.taxes.map((t) => (
            <tr key={t.label} className="text-neutral-500">
              <td className="py-0.5">{t.label}</td>
              <td className="py-0.5 text-right tabular-nums">{formatINR(t.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex items-center justify-between border-t border-neutral-900 pt-3">
        <span className="text-[0.72rem] font-medium">Grand total</span>
        <span className="text-lg font-bold tabular-nums tracking-tight">{formatINR(inv.total)}</span>
      </div>
    </div>
  );
}
