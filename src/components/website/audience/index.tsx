import { Reveal } from "@/components/animations/reveal";
import { getContent } from "@/lib/content";
import { AudienceGrid } from "./audience-grid";

export async function AudienceSection() {
  const c = await getContent("home.audience");
  return (
    <section id="built-for" className="py-14 sm:py-20" aria-labelledby="built-for-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="max-w-3xl">
            {c.eyebrow && <p className="mb-4 text-sm font-medium text-accent">{c.eyebrow}</p>}
            <h2 id="built-for-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">{c.title}</h2>
            {c.intro && <p className="mt-5 text-lg leading-relaxed text-muted">{c.intro}</p>}
          </div>
        </Reveal>
        <AudienceGrid items={c.items} />
      </div>
    </section>
  );
}
