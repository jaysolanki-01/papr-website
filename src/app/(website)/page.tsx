import type { Metadata } from "next";
import { Hero } from "@/components/website/hero/hero";
import { AudienceSection } from "@/components/website/audience";
import { BenefitsSection } from "@/components/website/benefits";
import { ClaudeSection } from "@/components/website/claude-demo";
import { ConnectSection } from "@/components/website/connect";
import { Features } from "@/components/website/features/features";
import { FlowSection } from "@/components/website/flow";
import { HowItWorks } from "@/components/website/how-it-works/how-it-works";
import { ProductPreview } from "@/components/website/product-preview/product-preview";
import { Pricing } from "@/components/website/pricing";
import { ResourcesSection } from "@/components/website/blog/resources-section";
import { Testimonials } from "@/components/website/testimonials";
import { FaqSection } from "@/components/website/faq";
import { TrialCta } from "@/components/website/cta/trial-cta";

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      <Hero />
      <AudienceSection />
      <ProductPreview />
      <BenefitsSection />
      <ClaudeSection />
      <ConnectSection />
      <Features />
      <HowItWorks />
      <FlowSection />
      <Pricing />
      <ResourcesSection />
      <Testimonials />
      <FaqSection />
      <TrialCta />
    </>
  );
}

export const metadata: Metadata = { alternates: { canonical: "/" } };
