import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/animations/reveal";
import { siteConfig } from "@/config/site";
import { HeroVisual } from "./hero-visual";

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40" aria-labelledby="hero-title">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 opacity-60"
        style={{ background: "radial-gradient(closest-side, rgb(237 40 48 / 0.16), transparent)" }}
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <Reveal>
            <p className="mb-5 text-sm font-medium text-accent">Your business workflow, reimagined</p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1
              id="hero-title"
              className="text-[clamp(2.75rem,8vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.035em]"
            >
              From conversation
              <br />
              to invoice.
            </h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              Create invoices, manage proposals and organise your business documents with the power of Claude and
              Papr.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href="/signup" className="min-h-12 px-7 text-base">
                Start {siteConfig.trial.days}-day free trial
              </Button>
              <Button href="#product" variant="glass" className="min-h-12 px-7 text-base">
                Explore the product
              </Button>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <Check size={15} className="text-accent" aria-hidden /> No credit card required.
            </p>
          </Reveal>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
