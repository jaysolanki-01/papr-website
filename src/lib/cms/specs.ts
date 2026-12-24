import { z } from "zod";
import { defaultPricing } from "@/config/pricing";
import type { FieldDef } from "./types";

const href = z.string().regex(/^(\/|#|https:\/\/|http:\/\/|mailto:)/, "Links must start with /, #, https:// or mailto:");
const link = z.object({ label: z.string().min(1), href });
const linkFields: FieldDef[] = [
  { name: "label", label: "Label", type: "text" },
  { name: "href", label: "Link", type: "text", help: "A page path like /pricing or a full https:// URL. Only link to pages that exist." },
];

export const FEATURE_MOCKUPS = [
  { value: "invoice", label: "Invoice generator" },
  { value: "proposals", label: "Proposal pipeline" },
  { value: "clients", label: "Client record" },
  { value: "payments", label: "Payment ledger" },
  { value: "expenses", label: "Expense list" },
  { value: "reports", label: "Business report" },
] as const;

const hero = z.object({
  eyebrow: z.string(),
  headline: z.string().min(1),
  body: z.string().min(1),
  primaryCta: z.string().min(1),
  secondaryCta: z.string().min(1),
  reassurance: z.string(),
  badge: z.string().default("Connect Papr to Claude"),
});
const claude = z.object({ eyebrow: z.string(), title: z.string().min(1), intro: z.string() });
const features = z.object({
  title: z.string().min(1),
  items: z.array(z.object({ mockup: z.enum(FEATURE_MOCKUPS.map((m) => m.value) as [string, ...string[]]), title: z.string().min(1), body: z.string().min(1) })),
});
const how = z.object({ title: z.string().min(1), steps: z.array(z.object({ title: z.string().min(1), body: z.string().min(1) })) });
const connect = z.object({
  eyebrow: z.string(),
  title: z.string().min(1),
  intro: z.string(),
  steps: z.array(z.object({ title: z.string().min(1), body: z.string(), details: z.string() })),
  connectorUrl: z.string().min(1),
  successTitle: z.string(),
  prompts: z.array(z.string()),
});
const flow = z.object({
  eyebrow: z.string(),
  title: z.string().min(1),
  intro: z.string(),
  steps: z.array(z.object({ title: z.string().min(1), body: z.string() })).min(2),
});
const cta = z.object({ title: z.string().min(1), body: z.string(), button: z.string().min(1) });
const pricingIntro = z.object({ eyebrow: z.string(), title: z.string().min(1), intro: z.string() });
const pricingData = z.object({
  annualDiscountPercent: z.number().min(0).max(100).nullable(),
  plans: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
        name: z.string().min(1),
        description: z.string(),
        monthlyPrice: z.number().min(0).nullable(),
        annualPrice: z.number().min(0).nullable(),
        popular: z.boolean(),
        cta: z.object({ label: z.string().min(1), href }),
        highlights: z.array(z.string()),
      }),
    )
    .min(1),
  comparison: z.array(
    z.object({ group: z.string(), label: z.string().min(1), values: z.record(z.string(), z.union([z.string(), z.boolean()])) }),
  ),
});
const navigation = z.object({ links: z.array(link) });
const footer = z.object({
  tagline: z.string(),
  columns: z.array(z.object({ title: z.string().min(1), links: z.array(link) })),
  copyright: z.string(),
});
const faqs = z.object({ items: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })) });
const testimonials = z.object({
  items: z.array(z.object({ quote: z.string().min(1), name: z.string().min(1), role: z.string(), company: z.string() })),
});
const legal = z.object({ title: z.string().min(1), body: z.string() });
const seo = z.object({
  defaultTitle: z.string(),
  description: z.string().max(300),
  ogImage: z.string(),
  pricingTitle: z.string(),
  pricingDescription: z.string(),
  blogTitle: z.string(),
  blogDescription: z.string(),
});

const defaultFaqItems = [
  ["What is Papr?", "Papr is a business document platform for creating and managing invoices and proposals, keeping client records, tracking payments and expenses, and reviewing reports. It is designed to work with Claude, so you can describe the document you need in plain language."],
  ["How does Claude integration work?", "You connect Claude to your Papr workspace and describe what you need, for example an invoice for a client with applicable GST. Papr prepares a draft and presents it for your review and approval. The conversation shown on this website is an illustrative demonstration."],
  ["Can I create GST invoices?", "Yes. GST and non-GST invoicing is included on the Pro plan and above. See the plan comparison for details."],
  ["Can I create proposals?", "Yes. Every plan includes proposals, with monthly limits that depend on the plan. You can prepare proposals, manage approvals and track their status."],
  ["What happens after my 7-day free trial?", "You choose a paid package. Until you do, paid functionality is restricted, but your customer data, invoices, proposals and documents are preserved. Nothing is deleted."],
  ["Do I need to provide payment details to start?", "No. You don’t need a credit card or any payment details to register. The 7-day trial starts after you verify your email and includes full access to all available features."],
  ["Can multiple employees use Papr?", "Yes. Solo includes 1 user, Pro includes 3 users and Business includes 10 users. Enterprise offers custom user limits."],
  ["Can I change my subscription plan?", "You select a package when your trial ends. Details of changing plans after that will be confirmed before paid subscriptions open."],
].map(([question, answer]) => ({ question, answer }));

export const specs = {
  "home.hero": {
    title: "Homepage: hero",
    description: "The first thing visitors see.",
    schema: hero,
    defaults: {
      eyebrow: "Your business workflow, reimagined",
      headline: "From conversation\nto invoice.",
      body: "Create invoices, manage proposals and organise your business documents with the power of Claude and Papr.",
      primaryCta: "Start 7-day free trial",
      secondaryCta: "Explore the product",
      reassurance: "No credit card required.",
      badge: "Connect Papr to Claude",
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "headline", label: "Headline", type: "textarea", help: "A line break splits the headline over two lines." },
      { name: "body", label: "Supporting text", type: "textarea" },
      { name: "primaryCta", label: "Primary button", type: "text" },
      { name: "secondaryCta", label: "Secondary button", type: "text" },
      { name: "reassurance", label: "Small reassurance line", type: "text" },
      { name: "badge", label: "Claude badge above the headline", type: "text", help: "The glowing pill that links to the Claude section. Leave empty to hide it." },
    ] satisfies FieldDef[],
  },
  "home.claude": {
    title: "Homepage: Claude integration",
    description: "Heading above the animated demo. The demo itself is illustrative and fixed.",
    schema: claude,
    defaults: {
      eyebrow: "Claude integration",
      title: "Your AI assistant. Your business documents. One workflow.",
      intro: "Describe what you need in plain language. Papr prepares the document, applies the tax and hands it back for your approval. Nothing is sent without you.",
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "textarea" },
      { name: "intro", label: "Intro", type: "textarea" },
    ] satisfies FieldDef[],
  },
  "home.features": {
    title: "Features",
    description: "Feature sections. The interface mockup is chosen per feature.",
    schema: features,
    defaults: {
      title: "Everything your documents need. Nothing they don’t.",
      items: [
        { mockup: "invoice", title: "Smart Invoice Generator", body: "Create professional GST and non-GST invoices." },
        { mockup: "proposals", title: "Proposal Management", body: "Prepare proposals, manage approvals and track their status." },
        { mockup: "clients", title: "Client Management", body: "Keep customer details and document history organised." },
        { mockup: "payments", title: "Payment Tracking", body: "Track received payments, outstanding balances and payment history." },
        { mockup: "expenses", title: "Expense Management", body: "Organise expenses and financial records." },
        { mockup: "reports", title: "Business Reports", body: "Understand invoicing, collections and expenses." },
      ],
    },
    fields: [
      { name: "title", label: "Section heading", type: "textarea" },
      {
        name: "items", label: "Features", type: "list", itemLabel: "Feature",
        fields: [
          { name: "title", label: "Title", type: "text" },
          { name: "body", label: "Description", type: "textarea" },
          { name: "mockup", label: "Interface mockup", type: "select", options: [...FEATURE_MOCKUPS] },
        ],
      },
    ] satisfies FieldDef[],
  },
  "home.how": {
    title: "Homepage: how it works",
    description: "Numbered steps, in order.",
    schema: how,
    defaults: {
      title: "How Papr works",
      steps: [
        { title: "Connect", body: "Connect Claude with your Papr workspace." },
        { title: "Create", body: "Use natural-language instructions to prepare documents." },
        { title: "Manage", body: "Review, approve and track your business documents." },
      ],
    },
    fields: [
      { name: "title", label: "Section heading", type: "text" },
      { name: "steps", label: "Steps", type: "list", itemLabel: "Step", fields: [
        { name: "title", label: "Title", type: "text" },
        { name: "body", label: "Description", type: "textarea" },
      ] },
    ] satisfies FieldDef[],
  },
  "home.connect": {
    title: "Homepage: connect to Claude",
    description: "The animated walkthrough. Edit the wording, URL and example questions here. The small interface pictures beside each step are illustrative and fixed (they follow the step order).",
    schema: connect,
    defaults: {
      eyebrow: "Setup",
      title: "How to connect Papr to Claude AI",
      intro: "Five short steps, and Claude can answer questions about your business.",
      steps: [
        { title: "Get your access token from Papr", body: "Create a token in your Papr settings.", details: "Log in to papr.sarvopaya.com\nGo to Settings → Claude AI\nClick “Generate Token”\nCopy the token shown" },
        { title: "Open Claude.ai settings", body: "Go to claude.ai → profile icon → Settings → Connectors.", details: "" },
        { title: "Add a custom connector", body: "Click “Add custom connector” and enter the Papr address below.", details: "" },
        { title: "Enter your token", body: "When prompted for an API key or access token, paste the token you copied from Papr settings.", details: "" },
        { title: "You’re connected!", body: "Ask Claude anything about your business.", details: "" },
      ],
      connectorUrl: "https://papr.sarvopaya.com/api/mcp",
      successTitle: "Try asking",
      prompts: ["What are my pending invoices?", "Show me overdue payments", "Summarise my finances this month", "List my open proposals"],
    },
    fields: [
      { name: "eyebrow", label: "Small label above the heading", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Intro", type: "textarea" },
      { name: "steps", label: "Steps (keep the order: token, Claude settings, connector, paste token, connected)", type: "list", itemLabel: "Step", fields: [
        { name: "title", label: "Title", type: "text" },
        { name: "body", label: "Description", type: "textarea" },
        { name: "details", label: "Sub-steps (one per line, optional)", type: "textarea" },
      ] },
      { name: "connectorUrl", label: "Connector address people paste into Claude", type: "text" },
      { name: "successTitle", label: "Heading above example questions", type: "text" },
      { name: "prompts", label: "Example questions (one per line)", type: "lines" },
    ] satisfies FieldDef[],
  },
  "home.flow": {
    title: "Homepage: process diagram",
    description: "The interactive diagram of how a request becomes a document. One box per step, in order. Keep it to what Papr really does.",
    schema: flow,
    defaults: {
      eyebrow: "The process",
      title: "From a sentence to a finished document",
      intro: "Follow a request through Papr, from your first message to a document you have approved.",
      steps: [
        { title: "You ask in Claude", body: "Describe what you need in plain language, for example an invoice for a client with applicable GST." },
        { title: "Claude reaches Papr", body: "Through the connector you set up, using your own access token." },
        { title: "Papr prepares a draft", body: "The document is assembled from your instruction: client, items and taxes." },
        { title: "You review and approve", body: "Nothing is final until you have checked and approved it." },
        { title: "Track and manage", body: "Keep your documents, clients and payments organised in one place." },
      ],
    },
    fields: [
      { name: "eyebrow", label: "Small label above the heading", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Intro", type: "textarea" },
      { name: "steps", label: "Steps (2 or more, in order)", type: "list", itemLabel: "Step", fields: [
        { name: "title", label: "Title", type: "text" },
        { name: "body", label: "Description", type: "textarea" },
      ] },
    ] satisfies FieldDef[],
  },
  "home.cta": {
    title: "Homepage: trial call to action",
    description: "The bold section near the bottom of the homepage.",
    schema: cta,
    defaults: {
      title: "Experience a smarter way to manage your business.",
      body: "Try every Papr feature free for 7 days. No credit card. No commitments.",
      button: "Start your free trial",
    },
    fields: [
      { name: "title", label: "Heading", type: "textarea" },
      { name: "body", label: "Supporting text", type: "textarea" },
      { name: "button", label: "Button", type: "text" },
    ] satisfies FieldDef[],
  },
  "pricing.intro": {
    title: "Pricing: descriptions",
    description: "Heading and intro shown above the plans.",
    schema: pricingIntro,
    defaults: {
      eyebrow: "Pricing",
      title: "Simple plans. Try everything first.",
      intro: "Every plan starts with a 7-day free trial with full access. No credit card required. You choose a paid package after the trial.",
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Intro", type: "textarea" },
    ] satisfies FieldDef[],
  },
  "pricing.data": {
    title: "Pricing: plans and comparison",
    description: "Plans, prices, limits and the comparison table.",
    schema: pricingData,
    defaults: {
      annualDiscountPercent: defaultPricing.annualDiscountPercent,
      plans: defaultPricing.plans.map((p) => ({
        id: p.id, name: p.name, description: p.description, monthlyPrice: p.monthlyPrice,
        annualPrice: p.annualPrice ?? null, popular: p.popular, cta: p.cta, highlights: p.highlights,
      })),
      comparison: defaultPricing.comparison.map((r) => ({ group: r.group ?? "", label: r.label, values: r.values })),
    },
    fields: [
      { name: "annualDiscountPercent", label: "Annual discount (%)", type: "number", help: "Leave empty to advertise no annual discount." },
      {
        name: "plans", label: "Plans", type: "list", itemLabel: "Plan",
        fields: [
          { name: "id", label: "Plan ID", type: "text", help: "Lowercase, no spaces. Used by the comparison table below." },
          { name: "name", label: "Name", type: "text" },
          { name: "description", label: "Short description", type: "text" },
          { name: "monthlyPrice", label: "Monthly price (₹)", type: "number", help: "Leave empty for custom pricing." },
          { name: "annualPrice", label: "Yearly total (₹), optional", type: "number", help: "Overrides the discount calculation." },
          { name: "popular", label: "Highlight as most popular", type: "boolean" },
          { name: "cta", label: "Button", type: "group", fields: [
            { name: "label", label: "Label", type: "text" },
            { name: "href", label: "Link", type: "text" },
          ] },
          { name: "highlights", label: "Feature bullets", type: "lines", help: "One per line." },
        ],
      },
      {
        name: "comparison", label: "Comparison rows", type: "list", itemLabel: "Row",
        fields: [
          { name: "group", label: "Group", type: "text" },
          { name: "label", label: "Feature", type: "text" },
          { name: "values", label: "Values per plan", type: "record", help: "One per line as planId=value. Use yes or no for ticks, e.g. solo=yes" },
        ],
      },
    ] satisfies FieldDef[],
  },
  "site.navigation": {
    title: "Navigation links",
    description: "Header menu. Only link to pages that exist.",
    schema: navigation,
    defaults: {
      links: [
        { label: "Product", href: "/#product" },
        { label: "Features", href: "/#features" },
        { label: "Claude Integration", href: "/#claude" },
        { label: "Pricing", href: "/pricing" },
        { label: "Resources", href: "/blog" },
      ],
    },
    fields: [{ name: "links", label: "Links", type: "list", itemLabel: "Link", fields: linkFields }] satisfies FieldDef[],
  },
  "site.footer": {
    title: "Footer",
    description: "Footer text and link columns.",
    schema: footer,
    defaults: {
      tagline: "Invoices, proposals and business documents, with Claude.",
      columns: [
        { title: "Product", links: [
          { label: "Product preview", href: "/#product" },
          { label: "Features", href: "/#features" },
          { label: "Claude integration", href: "/#claude" },
          { label: "How it works", href: "/#how-it-works" },
          { label: "Pricing", href: "/pricing" },
        ] },
        { title: "Resources", links: [{ label: "Blog", href: "/blog" }] },
        { title: "Get started", links: [{ label: "Start free trial", href: "/signup" }, { label: "Sign in", href: "/login" }] },
        { title: "Legal", links: [{ label: "Privacy Policy", href: "/privacy" }, { label: "Terms and Conditions", href: "/terms" }] },
      ],
      copyright: "",
    },
    fields: [
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "columns", label: "Columns", type: "list", itemLabel: "Column", fields: [
        { name: "title", label: "Column title", type: "text" },
        { name: "links", label: "Links", type: "list", itemLabel: "Link", fields: linkFields },
      ] },
      { name: "copyright", label: "Copyright line", type: "text", help: "Leave empty to use “© year Papr. All rights reserved.”" },
    ] satisfies FieldDef[],
  },
  faqs: {
    title: "FAQs",
    description: "Shown on the homepage and pricing page.",
    schema: faqs,
    defaults: { items: defaultFaqItems },
    fields: [{ name: "items", label: "Questions", type: "list", itemLabel: "Question", fields: [
      { name: "question", label: "Question", type: "text" },
      { name: "answer", label: "Answer", type: "textarea" },
    ] }] satisfies FieldDef[],
  },
  testimonials: {
    title: "Testimonials",
    description: "Only add real testimonials you have permission to publish. The section stays hidden while this list is empty.",
    schema: testimonials,
    defaults: { items: [] as { quote: string; name: string; role: string; company: string }[] },
    fields: [{ name: "items", label: "Testimonials", type: "list", itemLabel: "Testimonial", fields: [
      { name: "quote", label: "Quote", type: "textarea" },
      { name: "name", label: "Name", type: "text" },
      { name: "role", label: "Role", type: "text" },
      { name: "company", label: "Company", type: "text" },
    ] }] satisfies FieldDef[],
  },
  "legal.terms": {
    title: "Terms and Conditions",
    description: "Shown at /terms and linked from sign-up. Supply your own reviewed legal text. Leave a blank line between paragraphs; start a line with ## for a heading.",
    schema: legal,
    defaults: { title: "Terms and Conditions", body: "" },
    fields: [
      { name: "title", label: "Page title", type: "text" },
      { name: "body", label: "Text", type: "textarea" },
    ] satisfies FieldDef[],
  },
  "legal.privacy": {
    title: "Privacy Policy",
    description: "Shown at /privacy and linked from sign-up. Supply your own reviewed legal text. Leave a blank line between paragraphs; start a line with ## for a heading.",
    schema: legal,
    defaults: { title: "Privacy Policy", body: "" },
    fields: [
      { name: "title", label: "Page title", type: "text" },
      { name: "body", label: "Text", type: "textarea" },
    ] satisfies FieldDef[],
  },
  "site.seo": {
    title: "SEO settings",
    description: "Site-wide defaults and titles for key pages.",
    schema: seo,
    defaults: {
      defaultTitle: "Papr — From conversation to invoice.",
      description: "Create invoices, manage proposals and organise your business documents with Papr. Bring the power of Claude into your everyday business workflow.",
      ogImage: "",
      pricingTitle: "Pricing",
      pricingDescription: "Compare Papr plans. Every plan starts with a 7-day free trial and no credit card.",
      blogTitle: "Resources",
      blogDescription: "Articles on invoicing, proposals, GST and running your business with Claude and Papr.",
    },
    fields: [
      { name: "defaultTitle", label: "Default title", type: "text" },
      { name: "description", label: "Default meta description", type: "textarea" },
      { name: "ogImage", label: "Default social image URL", type: "url", help: "Pick from the media library." },
      { name: "pricingTitle", label: "Pricing page title", type: "text" },
      { name: "pricingDescription", label: "Pricing page description", type: "textarea" },
      { name: "blogTitle", label: "Blog page title", type: "text" },
      { name: "blogDescription", label: "Blog page description", type: "textarea" },
    ] satisfies FieldDef[],
  },
};

export type SpecKey = keyof typeof specs;
export type ContentOf<K extends SpecKey> = z.infer<(typeof specs)[K]["schema"]>;
export const specKeys = Object.keys(specs) as SpecKey[];
