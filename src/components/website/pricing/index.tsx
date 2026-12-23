import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { siteConfig } from "@/config/site";
import { getContent, getPricing } from "@/lib/content";
import { PricingSection } from "./pricing-section";

export async function Pricing({ showCompareLink = true, asPageHeading = false }: { showCompareLink?: boolean; asPageHeading?: boolean }) {
  const Heading = asPageHeading ? "h1" : "h2";
  const [pricing, intro] = await Promise.all([getPricing(), getContent("pricing.intro")]);
  return (
    <section id="pricing" className="py-24 sm:py-32" aria-labelledby="pricing-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-10 max-w-2xl">
            {intro.eyebrow && <p className="mb-4 text-sm font-medium text-accent">{intro.eyebrow}</p>}
            <Heading id="pricing-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              {intro.title}
            </Heading>
            {intro.intro && <p className="mt-4 text-lg text-muted">{intro.intro}</p>}
          </div>
        </Reveal>
        <PricingSection pricing={pricing} trialDays={siteConfig.trial.days} planHeading={asPageHeading ? "h2" : "h3"} />
        {showCompareLink && (
          <p className="mt-8 text-sm text-muted">
            <Link href="/pricing#compare" className="text-white underline underline-offset-4">Compare all features</Link>
          </p>
        )}
      </div>
    </section>
  );
}
