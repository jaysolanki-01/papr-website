"use client";

import { Accordion } from "@ark-ui/react/accordion";
import { Plus } from "lucide-react";
import type { Faq } from "@/types/content";

/** Accessible accordion on Ark UI; motion adapted from transitions.dev (see app/transitions.css). */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <Accordion.Root collapsible className="divide-y divide-border border-y border-border">
      {faqs.map((f) => (
        <Accordion.Item key={f.id} value={f.id}>
          <h3>
            <Accordion.ItemTrigger className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left text-lg font-medium data-[state=open]:[&_svg]:rotate-45 data-[state=open]:[&_svg]:text-accent">
              {f.question}
              <Plus size={20} aria-hidden className="shrink-0 text-muted transition-transform duration-300 motion-reduce:transition-none" />
            </Accordion.ItemTrigger>
          </h3>
          <Accordion.ItemContent className="t-acc-content">
            <p className="max-w-2xl pb-6 leading-relaxed text-muted">{f.answer}</p>
          </Accordion.ItemContent>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
