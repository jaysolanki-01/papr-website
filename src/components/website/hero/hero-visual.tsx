"use client";

import { motion } from "motion/react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { FileText, LayoutDashboard, Users, Wallet, Sparkles } from "lucide-react";
import { InvoiceSheet } from "@/components/website/invoice-sheet";
import { formatINR, sampleDocuments } from "@/config/sample-data";

const ease = [0.16, 1, 0.3, 1] as const;

export function HeroVisual() {
  const reduce = useSafeReducedMotion();
  const enter = (delay: number, x = 0, y = 32) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, x, y },
          animate: { opacity: 1, x: 0, y: 0 },
          transition: { duration: 0.9, delay, ease },
        };

  return (
    <div className="relative mt-14 sm:mt-20" role="img" aria-label="Illustration of a Papr dashboard, a sample invoice and a Claude conversation">
      {/* Dashboard window */}
      <motion.div
        {...enter(0.3)}
        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]"
      >
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="size-2.5 rounded-full bg-[#333]" />
          <span className="size-2.5 rounded-full bg-[#333]" />
          <span className="size-2.5 rounded-full bg-[#333]" />
          <span className="ml-3 text-xs text-muted">Papr · Documents</span>
        </div>
        <div className="grid md:grid-cols-[180px_1fr]">
          <aside className="hidden border-r border-border p-3 md:block">
            {[
              [LayoutDashboard, "Overview", true],
              [FileText, "Invoices", false],
              [Users, "Clients", false],
              [Wallet, "Payments", false],
            ].map(([Icon, label, active]) => {
              const I = Icon as typeof FileText;
              return (
                <div
                  key={label as string}
                  className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${active ? "bg-white/[0.07] text-white" : "text-muted"}`}
                >
                  <I size={15} aria-hidden /> {label as string}
                </div>
              );
            })}
          </aside>
          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-3 gap-3">
              {[
                ["Outstanding", "₹95,500"],
                ["Received", "₹4,12,000"],
                ["Drafts", "3"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-border bg-black/40 p-3 sm:p-4">
                  <p className="text-[0.7rem] text-muted sm:text-xs">{k}</p>
                  <p className="mt-1 text-base font-semibold tabular-nums sm:text-xl">{v}</p>
                </div>
              ))}
            </div>
            <ul className="mt-4 divide-y divide-border rounded-xl border border-border">
              {sampleDocuments.slice(0, 4).map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs sm:px-4 sm:text-sm">
                  <span className="min-w-0 truncate">
                    <span className="text-muted">{d.id}</span> · {d.client}
                  </span>
                  <span className="shrink-0 tabular-nums text-muted">{formatINR(d.amount)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.7rem] text-muted">Illustrative sample data</p>
          </div>
        </div>
      </motion.div>

      {/* Floating invoice */}
      <motion.div
        {...enter(0.7, 24, 24)}
        className="absolute -bottom-10 right-0 hidden w-[300px] md:block lg:right-6 lg:w-[330px]"
      >
        <div className="rotate-[2deg]">
          <InvoiceSheet compact />
        </div>
      </motion.div>

      {/* Floating Claude conversation (liquid glass) */}
      <motion.div
        {...enter(1.0, -16, 24)}
        className="glass relative z-10 mx-auto mt-4 w-full max-w-sm rounded-2xl p-4 md:absolute md:-bottom-12 md:left-6 md:mt-0 md:w-[340px] lg:left-12"
      >
        <div className="mb-3 flex items-center gap-2 text-xs text-muted">
          <Sparkles size={14} className="text-accent" aria-hidden /> Claude · Papr workspace
        </div>
        <p className="rounded-xl rounded-br-sm bg-white/10 px-3.5 py-2.5 text-sm leading-snug">
          Create an invoice for ABC Technologies for website development worth ₹50,000 with GST.
        </p>
        <p className="mt-2.5 rounded-xl rounded-bl-sm border border-white/10 px-3.5 py-2.5 text-sm leading-snug text-white/90">
          Draft INV-0042 is ready: ₹50,000 + 18% GST = <span className="font-semibold">₹59,000</span>. Review and approve?
        </p>
      </motion.div>
      <div className="h-4 md:h-24" />
    </div>
  );
}
