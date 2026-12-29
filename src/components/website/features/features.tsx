import Image from "next/image";
import { Reveal } from "@/components/animations/reveal";
import { getContent } from "@/lib/content";
import { cn } from "@/lib/utils";
import { ClientMock, ExpensesMock, InvoiceMock, PaymentsMock, ProposalMock, ReportsMock } from "./mockups";

const mockups: Record<string, () => React.JSX.Element> = {
  invoice: InvoiceMock,
  proposals: ProposalMock,
  clients: ClientMock,
  payments: PaymentsMock,
  expenses: ExpensesMock,
  reports: ReportsMock,
};

export async function Features() {
  const c = await getContent("home.features");
  return (
    <section id="features" className="py-14 sm:py-20" aria-labelledby="features-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 id="features-title" className="max-w-2xl text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
            {c.title}
          </h2>
        </Reveal>
        <div className="mt-10 space-y-14 sm:mt-14 sm:space-y-20">
          {c.items.map(({ title, body, mockup, image, imageAlt }, i) => {
            const Mock = mockups[mockup] ?? InvoiceMock;
            return (
              <div key={`${title}-${i}`} className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-16">
                <Reveal className={cn(i % 2 === 1 && "lg:order-2")}>
                  <p className="mb-3 text-sm tabular-nums text-muted">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h3>
                  <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">{body}</p>
                </Reveal>
                <Reveal delay={0.08} className={cn(i % 2 === 1 && "lg:order-1")}>
                  {image ? (
                    <Image src={image} alt={imageAlt || title} width={1280} height={800} sizes="(min-width: 1024px) 560px, 100vw" className="h-auto w-full rounded-2xl border border-border" />
                  ) : (
                    <Mock />
                  )}
                </Reveal>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
