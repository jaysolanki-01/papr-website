import { Reveal } from "@/components/animations/reveal";

const steps = [
  { n: "01", title: "Connect", body: "Connect Claude with your Papr workspace." },
  { n: "02", title: "Create", body: "Use natural-language instructions to prepare documents." },
  { n: "03", title: "Manage", body: "Review, approve and track your business documents." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-border py-24 sm:py-32" aria-labelledby="how-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 id="how-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-[-0.03em]">How Papr works</h2>
        </Reveal>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 0.1}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="text-sm tabular-nums text-accent">{s.n}</span>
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
