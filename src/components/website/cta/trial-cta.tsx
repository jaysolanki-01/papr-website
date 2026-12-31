import { Reveal } from "@/components/animations/reveal";
import { Button } from "@/components/ui/button";
import { getContent } from "@/lib/content";
import { APP_URL } from "@/config/app-url";

export async function TrialCta() {
  const c = await getContent("home.cta");
  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32" aria-labelledby="cta-title">
      <Reveal>
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border bg-surface px-6 py-12 text-center sm:py-16">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-64 w-[34rem] max-w-full"
            style={{ background: "radial-gradient(closest-side, rgb(237 40 48 / 0.22), transparent)" }} />
          <h2 id="cta-title" className="relative mx-auto max-w-3xl text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
            {c.title}
          </h2>
          {c.body && <p className="relative mx-auto mt-5 max-w-xl text-lg text-muted">{c.body}</p>}
          <div className="relative mt-9 flex justify-center">
            <Button href={`${APP_URL}/signup`} className="min-h-12 px-8 text-base">{c.button}</Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
