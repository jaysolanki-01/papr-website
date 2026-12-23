import { Reveal } from "@/components/animations/reveal";
import { cn } from "@/lib/utils";
import { ClientMock, ExpensesMock, InvoiceMock, PaymentsMock, ProposalMock, ReportsMock } from "./mockups";

const features = [
  { title: "Smart Invoice Generator", body: "Create professional GST and non-GST invoices.", Mock: InvoiceMock },
  { title: "Proposal Management", body: "Prepare proposals, manage approvals and track their status.", Mock: ProposalMock },
  { title: "Client Management", body: "Keep customer details and document history organised.", Mock: ClientMock },
  { title: "Payment Tracking", body: "Track received payments, outstanding balances and payment history.", Mock: PaymentsMock },
  { title: "Expense Management", body: "Organise expenses and financial records.", Mock: ExpensesMock },
  { title: "Business Reports", body: "Understand invoicing, collections and expenses.", Mock: ReportsMock },
];

export function Features() {
  return (
    <section id="features" className="py-24 sm:py-32" aria-labelledby="features-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 id="features-title" className="max-w-2xl text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em]">
            Everything your documents need. Nothing they don’t.
          </h2>
        </Reveal>
        <div className="mt-16 space-y-20 sm:mt-24 sm:space-y-32">
          {features.map(({ title, body, Mock }, i) => (
            <div key={title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <Reveal className={cn(i % 2 === 1 && "lg:order-2")}>
                <p className="mb-3 text-sm tabular-nums text-muted">0{i + 1}</p>
                <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed text-muted">{body}</p>
              </Reveal>
              <Reveal delay={0.08} className={cn(i % 2 === 1 && "lg:order-1")}>
                <Mock />
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
