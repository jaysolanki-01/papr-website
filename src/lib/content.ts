import { cache } from "react";
import { siteConfig } from "@/config/site";
import { getPublicSupabase } from "@/lib/supabase/public";
import { specs, type ContentOf, type SpecKey } from "@/lib/cms/specs";
import type { Faq, PricingData } from "@/types/content";

export type NavLink = { label: string; href: string };

/** All CMS documents in one request per render. */
const loadAll = cache(async (): Promise<Record<string, unknown>> => {
  const db = getPublicSupabase();
  if (!db) return {};
  const { data, error } = await db.from("site_content").select("key,data");
  if (error || !data) return {};
  return Object.fromEntries(data.map((r) => [r.key as string, r.data]));
});

/**
 * Returns the stored document when it exists and validates, otherwise the built-in default.
 * A malformed row never breaks the public site.
 */
export async function getContent<K extends SpecKey>(key: K): Promise<ContentOf<K>> {
  const spec = specs[key];
  const stored = (await loadAll())[key];
  if (stored !== undefined) {
    const parsed = spec.schema.safeParse(stored);
    if (parsed.success) return parsed.data as ContentOf<K>;
  }
  return spec.defaults as ContentOf<K>;
}

export async function getNavigation(): Promise<NavLink[]> {
  return (await getContent("site.navigation")).links;
}

export async function getFooter() {
  const f = await getContent("site.footer");
  return {
    tagline: f.tagline,
    contactEmail: f.contactEmail.trim(),
    whatsapp: f.whatsapp.trim(),
    address: f.address.trim(),
    columns: f.columns,
    copyright: f.copyright || `© ${new Date().getFullYear()} ${siteConfig.name}. All rights reserved.`,
  };
}

export async function getPricing(): Promise<PricingData> {
  const p = await getContent("pricing.data");
  return {
    currency: "INR",
    annualDiscountPercent: p.annualDiscountPercent,
    gstPercent: p.gstPercent,
    plans: p.plans.map((pl) => ({ ...pl, annualPrice: pl.annualPrice ?? undefined })),
    comparison: p.comparison.map((r) => ({ ...r, group: r.group || undefined })),
  };
}

export async function getFaqs(): Promise<Faq[]> {
  return (await getContent("faqs")).items.map((f, i) => ({ id: `faq-${i}`, ...f }));
}

export async function getTestimonials() {
  return (await getContent("testimonials")).items;
}
