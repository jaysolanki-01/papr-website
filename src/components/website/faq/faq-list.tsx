"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import type { Faq } from "@/types/content";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const reduce = useReducedMotion();
  return (
    <ul className="divide-y divide-border border-y border-border">
      {faqs.map((f) => {
        const isOpen = open === f.id;
        return (
          <li key={f.id}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-${f.id}`}
                id={`faq-btn-${f.id}`}
                onClick={() => setOpen(isOpen ? null : f.id)}
                className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-lg font-medium"
              >
                {f.question}
                <Plus size={20} aria-hidden className={`shrink-0 text-muted transition-transform duration-300 ${isOpen ? "rotate-45 text-accent" : ""}`} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-${f.id}`}
                  role="region"
                  aria-labelledby={`faq-btn-${f.id}`}
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pb-6 leading-relaxed text-muted">{f.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
