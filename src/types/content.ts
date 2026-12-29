export type PlanId = string;

export type Plan = {
  id: PlanId;
  name: string;
  description: string;
  /** Monthly price in INR. `null` means custom pricing. */
  monthlyPrice: number | null;
  /** Optional explicit yearly total in INR. Overrides the discount calculation. */
  annualPrice?: number | null;
  popular: boolean;
  cta: { label: string; href: string };
  highlights: string[];
};

export type ComparisonRow = {
  label: string;
  group?: string;
  values: Record<PlanId, string | boolean>;
};

export type PricingData = {
  currency: "INR";
  /** Percentage off when billed yearly. `null` = no discount is advertised. */
  annualDiscountPercent: number | null;
  /** GST added on top of the listed prices, in percent. `null` = show no GST amounts. */
  gstPercent?: number | null;
  plans: Plan[];
  comparison: ComparisonRow[];
};

export type Faq = { id: string; question: string; answer: string };

export type PostSeo = {
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  noindex: boolean;
};

export type PostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  featuredImageUrl: string | null;
  featuredImageAlt: string;
  publishedAt: string;
  readingTimeMinutes: number;
  category: { name: string; slug: string } | null;
  author: { name: string; avatarUrl: string | null } | null;
};

export type Post = PostSummary & {
  contentHtml: string;
  updatedAt: string;
  tags: { name: string; slug: string }[];
  seo: PostSeo;
};

export type Category = { name: string; slug: string };
