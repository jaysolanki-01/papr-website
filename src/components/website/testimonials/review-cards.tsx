"use client";

import { motion } from "motion/react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";
import { cn } from "@/lib/utils";

type Review = { quote: string; name: string; role: string; company: string };

/** Animated review cards: staggered entrance and a hover lift. More than three reviews become a swipeable row. */
export function ReviewCards({ items }: { items: Review[] }) {
  const reduce = useSafeReducedMotion();
  const row = items.length > 3;
  return (
    <ul
      className={cn(
        row
          ? "-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8"
          : "grid grid-cols-1 gap-6 md:grid-cols-3",
      )}
      tabIndex={row ? 0 : undefined}
      aria-label={row ? "Customer reviews, scroll sideways for more" : undefined}
    >
      {items.map((t, i) => (
        <motion.li
          key={i}
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, delay: Math.min(i, 5) * 0.1, ease: [0.22, 1, 0.36, 1] }}
          whileHover={reduce ? undefined : { y: -4 }}
          className={cn(row && "w-[85%] shrink-0 snap-start sm:w-[45%] lg:w-[31%]")}
        >
          <figure className="h-full rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-accent/50">
            <blockquote className="leading-relaxed">“{t.quote}”</blockquote>
            <figcaption className="mt-5 text-sm">
              <span className="font-medium">{t.name}</span>
              {(t.role || t.company) && <span className="block text-muted">{[t.role, t.company].filter(Boolean).join(", ")}</span>}
            </figcaption>
          </figure>
        </motion.li>
      ))}
    </ul>
  );
}
