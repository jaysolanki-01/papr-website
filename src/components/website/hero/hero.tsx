import { Check } from "lucide-react";
import { ClaudeIcon } from "@/components/ui/claude-icon";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/animations/reveal";
import { getContent } from "@/lib/content";
import { HeroVisual } from "./hero-visual";
import { HeroMascot } from "./hero-mascot";
import { APP_URL } from "@/config/app-url";

export async function Hero() {
  const c = await getContent("home.hero");
  return (
    <section className="relative overflow-hidden pb-10 pt-32 sm:pb-14 sm:pt-40" aria-labelledby="hero-title">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[900px] -translate-x-1/2 opacity-60"
        style={{ background: "radial-gradient(closest-side, rgb(237 40 48 / 0.16), transparent)" }}
      />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="relative z-10 max-w-3xl">
          {c.badge && (
            <Reveal>
              <a
                href="#claude"
                className="group relative mb-6 inline-flex min-h-11 overflow-hidden rounded-full p-px"
              >
                <span
                  aria-hidden
                  className="claude-orbit absolute left-1/2 top-1/2 size-[300%] -translate-x-1/2 -translate-y-1/2 animate-[claude-orbit_4s_linear_infinite]"
                  style={{ background: "conic-gradient(from 0deg, transparent 0 60%, #ED2830 85%, #ffd0d2 95%, transparent 100%)" }}
                />
                <span className="relative inline-flex items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-medium text-white transition-colors group-hover:bg-[#120506]">
                  <span className="relative grid size-5 place-items-center">
                    <span aria-hidden className="claude-pulse absolute inset-0 rounded-full bg-accent/40 blur-[6px] animate-[claude-pulse_2.4s_ease-in-out_infinite]" />
                    <ClaudeIcon size={18} className="relative" />
                  </span>
                  {c.badge}
                  <span aria-hidden className="text-muted transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </a>
            </Reveal>
          )}
          <Reveal>
            {c.eyebrow && <p className="mb-5 text-sm font-medium text-accent">{c.eyebrow}</p>}
          </Reveal>
          <Reveal delay={0.05}>
            <h1
              id="hero-title"
              className="text-[clamp(2.75rem,8vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.035em]"
            >
              {c.headline.split("\n").map((line, i) => (
                <span key={i} className="block">{line}</span>
              ))}
            </h1>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              {c.body}
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href={`${APP_URL}/signup`} className="min-h-12 px-7 text-base">
                {c.primaryCta}
              </Button>
              <Button href="#product" variant="glass" className="min-h-12 px-7 text-base">
                {c.secondaryCta}
              </Button>
            </div>
            {c.reassurance && (
              <p className="mt-4 flex items-center gap-2 text-sm text-muted">
                <Check size={15} className="text-accent" aria-hidden /> {c.reassurance}
              </p>
            )}
          </Reveal>
        </div>
        <HeroMascot className="relative z-0 mx-auto mt-6 h-[340px] w-full max-w-[460px] sm:h-[420px] sm:max-w-[600px] md:h-[500px] md:max-w-[720px] lg:absolute lg:-right-10 lg:top-6 lg:mt-0 lg:h-[580px] lg:w-[620px] lg:max-w-none" />
        <HeroVisual />
      </div>
    </section>
  );
}
