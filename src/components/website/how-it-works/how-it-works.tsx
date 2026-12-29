import { Reveal } from "@/components/animations/reveal";
import { getContent } from "@/lib/content";

export async function HowItWorks() {
  const c = await getContent("home.how");
  return (
    <section id="how-it-works" className="border-y border-border py-14 sm:py-20" aria-labelledby="how-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 id="how-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-[-0.03em]">{c.title}</h2>
        </Reveal>
        <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-8">
          {c.steps.map((s, i) => (
            <li key={`${s.title}-${i}`}>
              <Reveal delay={i * 0.1}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="text-sm tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span className="hairline flex-1" />
                </div>
                <h3 className="text-2xl font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-2 text-muted">{s.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
