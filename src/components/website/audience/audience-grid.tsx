"use client";

import { motion } from "motion/react";
import { Briefcase, Building2, CalendarDays, Camera, Code2, Megaphone, Palette, Scale } from "lucide-react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";

const ICONS = { code: Code2, palette: Palette, megaphone: Megaphone, building: Building2, scale: Scale, calendar: CalendarDays, camera: Camera, briefcase: Briefcase } as const;

export function AudienceGrid({ items }: { items: { icon: string; title: string }[] }) {
  const reduce = useSafeReducedMotion();
  return (
    <ul className="mt-12 grid grid-cols-1 gap-3 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it, i) => {
        const Icon = ICONS[it.icon as keyof typeof ICONS] ?? Briefcase;
        return (
          <motion.li
            key={`${it.title}-${i}`}
            initial={reduce ? false : { opacity: 0, y: 22, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, delay: (i % 4) * 0.07 + Math.floor(i / 4) * 0.12, ease: [0.16, 1, 0.3, 1] }}
            whileHover={reduce ? undefined : { y: -4 }}
            className="group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-accent/50"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -left-10 -top-10 size-28 rounded-full bg-accent/0 blur-2xl transition-colors duration-500 group-hover:bg-accent/25"
            />
            <span className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-black/50 text-white transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-110">
              <Icon size={20} aria-hidden />
            </span>
            <span className="relative text-[0.95rem] font-medium leading-snug">{it.title}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}
