import type { Metadata } from "next";
import { Pricing } from "@/components/website/pricing";
import { ComparisonTable } from "@/components/website/pricing/comparison-table";
import { FaqSection } from "@/components/website/faq";
import { TrialCta } from "@/components/website/cta/trial-cta";
import { getContent, getPricing } from "@/lib/content";

export const revalidate = 300;
export async function generateMetadata(): Promise<Metadata> {
  const seo = await getContent("site.seo");
  return {
    title: seo.pricingTitle,
    description: seo.pricingDescription,
    alternates: { canonical: "/pricing" },
    openGraph: { title: `${seo.pricingTitle} | Papr`, description: seo.pricingDescription },
  };
}

export default async function PricingPage() {
  const pricing = await getPricing();
  return (
    <>
      <div className="pt-6 sm:pt-10">
        <Pricing showCompareLink={false} asPageHeading />
      </div>
      <section id="compare" className="pb-24" aria-labelledby="compare-title">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 id="compare-title" className="mb-8 text-3xl font-bold tracking-tight">Compare plans</h2>
          <ComparisonTable pricing={pricing} />
        </div>
      </section>
      <FaqSection />
      <TrialCta />
    </>
  );
}
