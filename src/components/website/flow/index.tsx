import { Reveal } from "@/components/animations/reveal";
import { getContent } from "@/lib/content";
import { FlowLazy } from "./flow-lazy";

export async function FlowSection() {
  const c = await getContent("home.flow");
  return (
    <section id="process" className="py-24 sm:py-32" aria-labelledby="process-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-12 max-w-3xl sm:mb-16">
            {c.eyebrow && <p className="mb-4 text-sm font-medium text-accent">{c.eyebrow}</p>}
            <h2 id="process-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">{c.title}</h2>
            {c.intro && <p className="mt-5 text-lg leading-relaxed text-muted">{c.intro}</p>}
          </div>
        </Reveal>
        {/* The canvas is decorative for assistive tech; this list carries the same content. */}
        <ol className="sr-only">
          {c.steps.map((s, i) => <li key={i}>{s.title}. {s.body}</li>)}
        </ol>
        <FlowLazy steps={c.steps} />
      </div>
    </section>
  );
}
