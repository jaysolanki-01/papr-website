import { Reveal } from "@/components/animations/reveal";
import { ClaudeDemo } from "./claude-demo";

export function ClaudeSection() {
  return (
    <section id="claude" className="py-24 sm:py-32" aria-labelledby="claude-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-12 max-w-3xl sm:mb-16">
            <p className="mb-4 text-sm font-medium text-accent">Claude integration</p>
            <h2 id="claude-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
              Your AI assistant. Your business documents. One workflow.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Describe what you need in plain language. Papr prepares the document, applies the tax and hands it back for
              your approval. Nothing is sent without you.
            </p>
          </div>
        </Reveal>
        <ClaudeDemo />
      </div>
    </section>
  );
}
