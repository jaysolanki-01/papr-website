"use client";

import { motion } from "motion/react";
import { useSafeReducedMotion } from "@/lib/use-safe-reduced-motion";

/** Shown instead of the reviews section while there are no real reviews. Contains no testimonials. */
export function FeedbackStrip({ email }: { email: string }) {
  const reduce = useSafeReducedMotion();
  const subject = encodeURIComponent("My experience with Papr");
  const body = encodeURIComponent("Hi Papr team,\n\nHere is my feedback:\n\n\nName:\nBusiness:\nMay we quote this on the Papr website? (yes/no)\n");
  return (
    <section className="py-14 sm:py-20" aria-labelledby="feedback-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-10 sm:px-12 sm:py-14"
        >
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
            animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <h2 id="feedback-title" className="text-[clamp(1.75rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em]">Using Papr? Tell us how it’s going.</h2>
              <p className="mt-3 text-muted">Your feedback shapes what we build next. Tell us what works and what doesn’t, and we’ll read every message.</p>
            </div>
            <a
              href={`mailto:${email}?subject=${subject}&body=${body}`}
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-accent px-7 text-base font-medium text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Share your experience
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
