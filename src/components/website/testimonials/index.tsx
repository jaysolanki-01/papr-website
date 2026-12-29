import { Reveal } from "@/components/animations/reveal";
import { ReviewCards } from "./review-cards";
import { getTestimonials } from "@/lib/content";

/** Renders nothing until real testimonials are added in the CMS. */
export async function Testimonials() {
  const items = await getTestimonials();
  if (!items.length) return null;
  return (
    <section className="py-14 sm:py-20" aria-labelledby="testimonials-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 id="testimonials-title" className="mb-12 text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-[-0.03em]">What customers say</h2>
        </Reveal>
        <ReviewCards items={items} />
      </div>
    </section>
  );
}
