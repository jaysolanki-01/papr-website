import { SiteNavigation } from "@/components/website/navigation";
import { Hero } from "@/components/website/hero/hero";
import { ClaudeSection } from "@/components/website/claude-demo";
import { Features } from "@/components/website/features/features";
import { HowItWorks } from "@/components/website/how-it-works/how-it-works";
import { ProductPreview } from "@/components/website/product-preview/product-preview";
import { TrialCta } from "@/components/website/cta/trial-cta";
import { Footer } from "@/components/website/footer/footer";

export default function HomePage() {
  return (
    <>
      <SiteNavigation />
      <main>
        <Hero />
        <ProductPreview />
        <ClaudeSection />
        <Features />
        <HowItWorks />
        <TrialCta />
      </main>
      <Footer />
    </>
  );
}
