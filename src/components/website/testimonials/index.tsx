import { Reveal } from "@/components/animations/reveal";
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
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {items.map((t, i) => (
            <li key={i}>
              <figure className="h-full rounded-2xl border border-border bg-surface p-6">
                <blockquote className="leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-5 text-sm">
                  <span className="font-medium">{t.name}</span>
                  {(t.role || t.company) && <span className="block text-muted">{[t.role, t.company].filter(Boolean).join(", ")}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
