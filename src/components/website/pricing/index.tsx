import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { siteConfig } from "@/config/site";
import { getContent, getPricing } from "@/lib/content";
import { PricingSection } from "./pricing-section";

export async function Pricing({ showCompareLink = true }: { showCompareLink?: boolean }) {
  const [pricing, intro] = await Promise.all([getPricing(), getContent("pricing.intro")]);
  return (
    <section id="pricing" className="py-24 sm:py-32" aria-labelledby="pricing-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-10 max-w-2xl">
            {intro.eyebrow && <p className="mb-4 text-sm font-medium text-accent">{intro.eyebrow}</p>}
            <h2 id="pricing-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              {intro.title}
            </h2>
            {intro.intro && <p className="mt-4 text-lg text-muted">{intro.intro}</p>}
          </div>
        </Reveal>
        <PricingSection pricing={pricing} trialDays={siteConfig.trial.days} />
        {showCompareLink && (
          <p className="mt-8 text-sm text-muted">
            <Link href="/pricing#compare" className="text-white underline-offset-4 hover:underline">Compare all features</Link>
          </p>
        )}
      </div>
    </section>
  );
}
