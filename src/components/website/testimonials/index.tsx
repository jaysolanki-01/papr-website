import { Reveal } from "@/components/animations/reveal";
import { ReviewCards } from "./review-cards";
import { getFooter, getTestimonials } from "@/lib/content";
import { FeedbackStrip } from "./feedback-strip";

/** Real reviews from the CMS. While there are none, a feedback invitation is shown instead (never made-up reviews). */
export async function Testimonials() {
  const items = await getTestimonials();
  if (!items.length) {
    const email = (await getFooter()).contactEmail;
    return email ? <FeedbackStrip email={email} /> : null;
  }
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
