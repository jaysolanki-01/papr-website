import { Check, Minus } from "lucide-react";
import type { PricingData } from "@/types/content";

export function ComparisonTable({ pricing }: { pricing: PricingData }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border [contain:paint]" tabIndex={0} role="region" aria-label="Plan comparison, scrollable">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <caption className="sr-only">Compare Papr plans</caption>
        <thead>
          <tr className="border-b border-border bg-surface">
            <th scope="col" className="sticky left-0 bg-surface px-4 py-4 text-left font-medium text-muted">Feature</th>
            {pricing.plans.map((p) => (
              <th key={p.id} scope="col" className="px-4 py-4 text-left font-semibold">{p.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pricing.comparison.map((row, i) => {
            const header = row.group && row.group !== pricing.comparison[i - 1]?.group ? row.group : null;
            return [
              header && (
                <tr key={`g-${header}`}>
                  <th colSpan={pricing.plans.length + 1} scope="colgroup" className="bg-black px-4 pb-2 pt-6 text-left text-xs font-medium text-muted">{header}</th>
                </tr>
              ),
              <tr key={row.label} className="border-t border-border">
                <th scope="row" className="sticky left-0 bg-background px-4 py-3 text-left font-normal">{row.label}</th>
                {pricing.plans.map((p) => {
                  const v = row.values[p.id];
                  return (
                    <td key={p.id} className="px-4 py-3">
                      {v === true ? (
                        <><Check size={16} className="text-accent" aria-hidden /><span className="sr-only">Included</span></>
                      ) : v === false || v === undefined ? (
                        <><Minus size={16} className="text-[#555]" aria-hidden /><span className="sr-only">Not included</span></>
                      ) : (
                        <span>{v}</span>
                      )}
                    </td>
                  );
                })}
              </tr>,
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}
