import { Reveal } from "@/components/animations/reveal";
import { getFaqs } from "@/lib/content";
import { FaqList } from "./faq-list";

export async function FaqSection() {
  const faqs = await getFaqs();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
  return (
    <section id="faq" className="py-14 sm:py-20" aria-labelledby="faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <Reveal>
          <h2 id="faq-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
            Frequently asked questions
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <FaqList faqs={faqs} />
        </Reveal>
      </div>
    </section>
  );
}
