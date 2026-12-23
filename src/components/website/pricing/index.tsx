import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { siteConfig } from "@/config/site";
import { getPricing } from "@/lib/content";
import { PricingSection } from "./pricing-section";

export async function Pricing({ showCompareLink = true }: { showCompareLink?: boolean }) {
  const pricing = await getPricing();
  return (
    <section id="pricing" className="py-24 sm:py-32" aria-labelledby="pricing-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-10 max-w-2xl">
            <p className="mb-4 text-sm font-medium text-accent">Pricing</p>
            <h2 id="pricing-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              Simple plans. Try everything first.
            </h2>
            <p className="mt-4 text-lg text-muted">
              Every plan starts with a {siteConfig.trial.days}-day free trial with full access. No credit card required. You choose a paid package after the trial.
            </p>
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
