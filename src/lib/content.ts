import { siteConfig } from "@/config/site";
import { defaultPricing } from "@/config/pricing";
import { getPublicSupabase } from "@/lib/supabase/public";
import type { Faq, PricingData } from "@/types/content";

/**
 * Content access layer. In Phase 1 this returns typed defaults.
 * From Phase 3 these getters read from Supabase, so components never
 * need to change when content moves into the CMS.
 */
export type NavLink = { label: string; href: string };

export async function getNavigation(): Promise<NavLink[]> {
  // Pricing and Resources are added in Phase 2, when those sections exist.
  return [
    { label: "Product", href: "/#product" },
    { label: "Features", href: "/#features" },
    { label: "Claude Integration", href: "/#claude" },
    { label: "Pricing", href: "/pricing" },
    { label: "Resources", href: "/blog" },
  ];
}

export async function getFooter() {
  return {
    columns: [
      {
        title: "Product",
        links: [
          { label: "Product preview", href: "/#product" },
          { label: "Features", href: "/#features" },
          { label: "Claude integration", href: "/#claude" },
          { label: "How it works", href: "/#how-it-works" },
          { label: "Pricing", href: "/pricing" },
        ],
      },
      { title: "Resources", links: [{ label: "Blog", href: "/blog" }] },
      {
        title: "Get started",
        links: [{ label: "Start free trial", href: "/signup" }],
      },
    ],
    copyright: `© ${new Date().getFullYear()} ${siteConfig.name}. All rights reserved.`,
  };
}

export async function getPricing(): Promise<PricingData> {
  // Phase 3: read plans and pricing_settings from Supabase, falling back to these defaults.
  return defaultPricing;
}

const defaultFaqs: Faq[] = [
  {
    id: "what",
    question: "What is Papr?",
    answer:
      "Papr is a business document platform for creating and managing invoices and proposals, keeping client records, tracking payments and expenses, and reviewing reports. It is designed to work with Claude, so you can describe the document you need in plain language.",
  },
  {
    id: "claude",
    question: "How does Claude integration work?",
    answer:
      "You connect Claude to your Papr workspace and describe what you need, for example an invoice for a client with applicable GST. Papr prepares a draft and presents it for your review and approval. The conversation shown on this website is an illustrative demonstration.",
  },
  {
    id: "gst",
    question: "Can I create GST invoices?",
    answer: "Yes. GST and non-GST invoicing is included on the Pro plan and above. See the plan comparison for details.",
  },
  {
    id: "proposals",
    question: "Can I create proposals?",
    answer:
      "Yes. Every plan includes proposals, with monthly limits that depend on the plan. You can prepare proposals, manage approvals and track their status.",
  },
  {
    id: "after-trial",
    question: "What happens after my 7-day free trial?",
    answer:
      "You choose a paid package. Until you do, paid functionality is restricted, but your customer data, invoices, proposals and documents are preserved. Nothing is deleted.",
  },
  {
    id: "payment-details",
    question: "Do I need to provide payment details to start?",
    answer:
      "No. You don’t need a credit card or any payment details to register. The 7-day trial starts after you verify your email and includes full access to all available features.",
  },
  {
    id: "multi-user",
    question: "Can multiple employees use Papr?",
    answer: "Yes. Solo includes 1 user, Pro includes 3 users and Business includes 10 users. Enterprise offers custom user limits.",
  },
  {
    id: "change-plan",
    question: "Can I change my subscription plan?",
    answer: "You select a package when your trial ends. Details of changing plans after that will be confirmed before paid subscriptions open.",
  },
];

export async function getFaqs(): Promise<Faq[]> {
  const db = getPublicSupabase();
  if (db) {
    const { data, error } = await db.from("faqs").select("id,question,answer").eq("published", true).order("sort_order");
    if (!error && data && data.length) return data as Faq[];
  }
  return defaultFaqs;
}
