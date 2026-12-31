import { z } from "zod";
import { PRIVACY_POLICY_BODY } from "@/content/privacy-policy";
import { TERMS_BODY } from "@/content/terms";
import { siteConfig } from "@/config/site";
import { APP_HOST } from "@/config/app-url";
import { defaultPricing } from "@/config/pricing";
import type { FieldDef } from "./types";
import { APP_URL } from "@/config/app-url";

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

export const AUDIENCE_ICONS = [
  { value: "code", label: "Code" },
  { value: "palette", label: "Palette" },
  { value: "megaphone", label: "Megaphone" },
  { value: "building", label: "Building" },
  { value: "scale", label: "Scales" },
  { value: "calendar", label: "Calendar" },
  { value: "camera", label: "Camera" },
  { value: "briefcase", label: "Briefcase" },
] as const;
export const BENEFIT_ICONS = [
  { value: "handshake", label: "Handshake (deals)" },
  { value: "wallet", label: "Wallet (payments)" },
  { value: "repeat", label: "Repeat (recurring)" },
  { value: "users", label: "Users (clients)" },
  { value: "shield", label: "Shield (team)" },
  { value: "sparkles", label: "Sparkles (Claude)" },
  { value: "chart", label: "Chart (finance)" },
] as const;
const iconEnum = <T extends readonly { value: string }[]>(o: T) => z.enum(o.map((x) => x.value) as [string, ...string[]]);

const audience = z.object({
  eyebrow: z.string(),
  title: z.string().min(1),
  intro: z.string(),
  items: z.array(z.object({ icon: iconEnum(AUDIENCE_ICONS), title: z.string().min(1) })).min(1),
});
const benefits = z.object({
  eyebrow: z.string(),
  title: z.string().min(1),
  intro: z.string(),
  groups: z
    .array(z.object({ icon: iconEnum(BENEFIT_ICONS), title: z.string().min(1), summary: z.string(), points: z.array(z.string()) }))
    .min(1),
});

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
  items: z.array(z.object({ mockup: z.enum(FEATURE_MOCKUPS.map((m) => m.value) as [string, ...string[]]), title: z.string().min(1), body: z.string().min(1), image: z.string().default(""), imageAlt: z.string().default("") })),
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
  gstPercent: z.number().min(0).max(40).nullable().default(18),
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
  contactEmail: z.string().default("support@paprnow.in"),
  whatsapp: z.string().default(""),
  address: z.string().default(""),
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
  ["What is Papr?", "Papr is invoicing and proposals software for service-based businesses. You can send proposals, create GST-compliant invoices, collect payments, set up recurring invoices, manage clients and your team, and review reports. It works with Claude, so you can describe the work in plain language."],
  ["Who is Papr built for?", "Service businesses: IT and software teams, design agencies, marketing and advertising agencies, architects and interior designers, legal and CA firms, event managers, photographers and videographers, and consultants of any kind."],
  ["Can clients sign proposals and pay online?", "Yes. Clients sign proposals digitally, so nothing needs printing, and every invoice carries a Razorpay payment link so clients can pay online. An accepted proposal converts to an invoice automatically."],
  ["Does Papr chase overdue invoices?", "Yes. Automated reminders go out for overdue invoices on day 1, 7 and 14. Papr also tracks partial payments, which suits milestone-based projects."],
  ["Can I bill retainers automatically?", "Yes. Recurring invoices can be generated on a schedule (weekly, monthly, quarterly or yearly) for retainers, monthly maintenance and subscriptions."],
  ["How does Claude integration work?", "You connect Claude to your Papr workspace and describe what you need, for example an invoice for a client with applicable GST. Papr prepares a draft and presents it for your review and approval. The conversation shown on this website is an illustrative demonstration."],
  ["Can I create GST invoices?", "Yes. GST and non-GST invoicing is included on the Pro plan and above. When your state and the place of supply are the same, tax is split into CGST and SGST (or UTGST in a union territory without a legislature). When they differ, it is IGST. You set the GST rate on each line, and the place of supply starts as your client’s state but can be changed for services with special rules, such as property-related work or events. Please confirm the tax treatment of your own services with your CA."],
  ["Can I create proposals?", "Yes. Every plan includes proposals, with monthly limits that depend on the plan. You can prepare proposals, manage approvals and track their status."],
  ["What happens after my 7-day free trial?", "You choose a paid package. Until you do, paid functionality is restricted, but your customer data, invoices, proposals and documents are preserved. Nothing is deleted."],
  ["Do I need to provide payment details to start?", "No. You don’t need a credit card or any payment details to register. The 7-day trial starts after you verify your email and includes full access to all available features."],
  ["Can multiple employees use Papr?", "Yes. Solo includes 1 user, Pro includes 3 users and Business includes 10 users. Enterprise offers custom user limits. Access is role-based (owner, admin, employee and accountant), employees can raise invoices while only owners can approve or cancel, and every action is recorded in an audit trail."],
  ["Can I change my subscription plan?", "You select a package when your trial ends. Details of changing plans after that will be confirmed before paid subscriptions open."],
].map(([question, answer]) => ({ question, answer }));

export const specs = {
  "home.hero": {
    title: "Homepage: hero",
    description: "The first thing visitors see.",
    schema: hero,
    defaults: {
      eyebrow: "Your business workflow, reimagined",
      headline: "GST invoices and proposals that get you paid faster.",
      body: "Send proposals, collect payments and track what every client owes. Connect Claude to do it by just describing the work.",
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
  "home.audience": {
    title: "Homepage: who Papr is for",
    description: "The row of business types under the hero.",
    schema: audience,
    defaults: {
      eyebrow: "Built for service businesses",
      title: "If you sell your time and expertise, Papr is for you.",
      intro: "From proposal to payment, Papr covers the paperwork of businesses that work on projects, retainers and clients.",
      items: [
        { icon: "code", title: "IT and software development" },
        { icon: "palette", title: "Design agencies: logo, web, branding" },
        { icon: "megaphone", title: "Marketing and advertising agencies" },
        { icon: "building", title: "Architecture and interior design" },
        { icon: "scale", title: "Legal and CA firms" },
        { icon: "calendar", title: "Event management" },
        { icon: "camera", title: "Photographers and videographers" },
        { icon: "briefcase", title: "Consultants of any kind" },
      ],
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "textarea" },
      { name: "intro", label: "Intro", type: "textarea" },
      {
        name: "items", label: "Business types", type: "list", itemLabel: "Business type",
        fields: [
          { name: "title", label: "Name", type: "text" },
          { name: "icon", label: "Icon", type: "select", options: [...AUDIENCE_ICONS] },
        ],
      },
    ] satisfies FieldDef[],
  },
  "home.benefits": {
    title: "Homepage: benefits for service businesses",
    description: "The tabbed section. One tab per benefit group; each has a short summary and bullet points.",
    schema: benefits,
    defaults: {
      eyebrow: "What Papr does for you",
      title: "Win the work. Get paid. Know where you stand.",
      intro: "Everything a service business needs between “here is my quote” and “thank you for the payment”.",
      groups: [
        {
          icon: "handshake",
          title: "Proposals and closing deals",
          summary: "Turn a conversation into a signed deal, then into an invoice, without re-typing anything.",
          points: [
            "Send professional proposals with itemised services and pricing",
            "Client signs the proposal with a digital signature: no printing",
            "Real-time status: draft → sent → accepted or rejected",
            "An accepted proposal converts to an invoice automatically",
          ],
        },
        {
          icon: "wallet",
          title: "Getting paid faster",
          summary: "Shorten the time between sending an invoice and seeing the money.",
          points: [
            "GST invoices in seconds: the rate is set per line, and CGST + SGST, UTGST or IGST follow the place of supply",
            "A Razorpay payment link on every invoice, so clients can pay online instantly",
            "Automated reminders for overdue invoices on day 1, 7 and 14",
            "Partial payment tracking for milestone-based projects",
          ],
        },
        {
          icon: "repeat",
          title: "Recurring revenue",
          summary: "Retainers and subscriptions that invoice themselves.",
          points: [
            "Recurring invoices for retainers, monthly maintenance and subscriptions",
            "Generated automatically on a schedule: weekly, monthly, quarterly or yearly",
            "No manual work for repeat clients",
          ],
        },
        {
          icon: "users",
          title: "Client management",
          summary: "Every client’s story in one place.",
          points: [
            "Full client history: proposals, invoices and payments together",
            "Outstanding balance per client at a glance",
            "Multi-client view with a revenue summary",
          ],
        },
        {
          icon: "shield",
          title: "Team and permissions",
          summary: "Let your team work without handing over the keys.",
          points: [
            "Role-based access: owner, admin, employee and accountant",
            "Employees can raise invoices; only owners can approve or cancel",
            "An audit trail on every action",
          ],
        },
        {
          icon: "sparkles",
          title: "Business intelligence via Claude AI",
          summary: "Ask your business questions in plain language, and let Claude do the paperwork.",
          points: [
            "Ask Claude “Who owes me money this month?” and get an instant answer",
            "Create invoices and proposals through Claude by just describing the work",
            "Papr notifies you when Claude creates something on your behalf",
          ],
        },
        {
          icon: "chart",
          title: "Financial clarity",
          summary: "See how the business is doing without building a spreadsheet.",
          points: [
            "Dashboard with revenue, outstanding and overdue at a glance",
            "Expense tracking against revenue",
            "Reports: monthly income, top clients and payment trends",
          ],
        },
      ],
    },
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text" },
      { name: "title", label: "Heading", type: "textarea" },
      { name: "intro", label: "Intro", type: "textarea" },
      {
        name: "groups", label: "Benefit groups (tabs)", type: "list", itemLabel: "Group",
        fields: [
          { name: "title", label: "Tab title", type: "text" },
          { name: "icon", label: "Icon", type: "select", options: [...BENEFIT_ICONS] },
          { name: "summary", label: "One-line summary", type: "textarea" },
          { name: "points", label: "Points (one per line)", type: "lines" },
        ],
      },
    ] satisfies FieldDef[],
  },
  "home.claude": {
    title: "Homepage: Claude integration",
    description: "Heading above the animated demo. The demo itself is illustrative and fixed.",
    schema: claude,
    defaults: {
      eyebrow: "Claude integration",
      title: "Your AI assistant. Your business documents. One workflow.",
      intro: "Describe the work in plain language, or ask “Who owes me money this month?”. Papr prepares the document, applies the tax and hands it back for your approval, and tells you whenever Claude creates something on your behalf.",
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
      title: "One workspace for the whole client journey.",
      items: [
        { mockup: "invoice", title: "GST-compliant invoices in seconds", body: "Set the GST rate on each line. Papr applies CGST and SGST, UTGST or IGST from the place of supply, and puts a Razorpay payment link on every invoice." },
        { mockup: "proposals", title: "Proposals that close deals", body: "Send itemised proposals, let clients sign digitally, follow the status from draft to accepted, and convert to an invoice automatically." },
        { mockup: "clients", title: "Every client, in one place", body: "Proposals, invoices and payments per client, with the outstanding balance visible at a glance." },
        { mockup: "payments", title: "Payments and reminders", body: "Track partial payments for milestone projects and let automated reminders chase overdue invoices on day 1, 7 and 14." },
        { mockup: "expenses", title: "Expenses against revenue", body: "Record expenses and see them next to what you have earned." },
        { mockup: "reports", title: "Reports that answer questions", body: "Monthly income, top clients and payment trends, without building a spreadsheet." },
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
          { name: "image", label: "Real product screenshot (optional)", type: "text", help: "Upload in Media, then paste the image address here. When set, it replaces the illustrative mockup." },
          { name: "imageAlt", label: "Screenshot description (for screen readers)", type: "text" },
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
        { title: "Create", body: "Describe the work in plain language and Papr prepares the proposal or invoice." },
        { title: "Manage", body: "Review and approve, then track proposals, payments and what each client owes." },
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
        { title: "Get your access token from Papr", body: "Create a token in your Papr settings.", details: `Log in to ${APP_HOST}\nGo to Settings → Claude AI\nClick “Generate Token”\nCopy the token shown` },
        { title: "Open Claude’s connector settings", body: "In Claude, open Customize → Connectors (claude.ai/customize/connectors).", details: "" },
        { title: "Add a custom connector", body: "Click the + button, choose “Add custom connector”, name it Papr and paste the connector address below.", details: "" },
        { title: "Add your token as a request header", body: "Open “Advanced settings” → “Request headers” and add a header named Authorization with the value Bearer followed by a space and your token. Then click Add.", details: "" },
        { title: "You’re connected!", body: "Ask Claude anything about your business.", details: "" },
      ],
      connectorUrl: `${siteConfig.appUrl}/api/mcp`,
      successTitle: "Try asking",
      prompts: ["Who owes me money this month?", "What are my pending invoices?", "Show me overdue payments", "Summarise my finances this month", "List my open proposals"],
    },
    fields: [
      { name: "eyebrow", label: "Small label above the heading", type: "text" },
      { name: "title", label: "Heading", type: "text" },
      { name: "intro", label: "Intro", type: "textarea" },
      { name: "steps", label: "Steps (keep the order: token, Claude settings, connector, token header, connected)", type: "list", itemLabel: "Step", fields: [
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
      gstPercent: defaultPricing.gstPercent ?? null,
      annualDiscountPercent: defaultPricing.annualDiscountPercent,
      plans: defaultPricing.plans.map((p) => ({
        id: p.id, name: p.name, description: p.description, monthlyPrice: p.monthlyPrice,
        annualPrice: p.annualPrice ?? null, popular: p.popular, cta: p.cta, highlights: p.highlights,
      })),
      comparison: defaultPricing.comparison.map((r) => ({ group: r.group ?? "", label: r.label, values: r.values })),
    },
    fields: [
      { name: "gstPercent", label: "GST added to the listed prices (%)", type: "number", help: "Prices are shown as “₹399 + GST”, with the GST amount worked out at this rate. Leave empty to show “+ GST” without an amount." },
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
        { label: "Who it’s for", href: "/#built-for" },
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
      tagline: "GST invoices and proposals that get you paid faster.",
      columns: [
        { title: "Product", links: [
          { label: "Product preview", href: "/#product" },
          { label: "Features", href: "/#features" },
          { label: "Claude integration", href: "/#claude" },
          { label: "How it works", href: "/#how-it-works" },
          { label: "Pricing", href: "/pricing" },
        ] },
        { title: "Resources", links: [{ label: "Blog", href: "/blog" }] },
        { title: "Get started", links: [{ label: "Start free trial", href: `${APP_URL}/signup` }, { label: "Sign in", href: "https://app.paprnow.in/login" }] },
        { title: "Legal", links: [{ label: "Privacy Policy", href: "/privacy" }, { label: "Terms and Conditions", href: "/terms" }] },
      ],
      contactEmail: "support@paprnow.in",
      whatsapp: "",
      address: "",
      copyright: "",
    },
    fields: [
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "contactEmail", label: "Contact email", type: "text", help: "Shown in the footer only when filled in." },
      { name: "whatsapp", label: "WhatsApp number", type: "text", help: "With country code, e.g. +91 98765 43210. Shown in the footer only when filled in." },
      { name: "address", label: "Company address", type: "textarea", help: "Shown in the footer only when filled in." },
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
    description: "Shown at /terms and linked from sign-up. Leave a blank line between paragraphs; start a line with ## for a heading, with • for a bullet, and put table rows on lines starting with | (first row is the header).",
    schema: legal,
    defaults: { title: "Terms and Conditions", body: TERMS_BODY },
    fields: [
      { name: "title", label: "Page title", type: "text" },
      { name: "body", label: "Text", type: "textarea" },
    ] satisfies FieldDef[],
  },
  "legal.privacy": {
    title: "Privacy Policy",
    description: "Shown at /privacy and linked from sign-up. Leave a blank line between paragraphs; start a line with ## for a heading, with • for a bullet, and put table rows on lines starting with | (first row is the header).",
    schema: legal,
    defaults: { title: "Privacy Policy", body: PRIVACY_POLICY_BODY },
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
      defaultTitle: "Papr: GST invoices and proposals that get you paid faster",
      description: "Send proposals, collect payments and track what every client owes. GST invoices for Indian service businesses, with Claude to do it by just describing the work.",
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
