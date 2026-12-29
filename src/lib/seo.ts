import { siteConfig } from "@/config/site";
import type { Metadata } from "next";
import type { Post } from "@/types/content";

export const absoluteUrl = (path = "/") => new URL(path, siteConfig.url).toString();

export function articleJsonLd(post: Post) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seo.metaTitle ?? post.title,
    description: post.seo.metaDescription ?? post.excerpt,
    image: post.seo.ogImage ?? post.featuredImageUrl ?? undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: post.author ? { "@type": "Person", name: post.author.name } : undefined,
    publisher: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
    mainEntityOfPage: post.seo.canonicalUrl ?? absoluteUrl(`/blog/${post.slug}`),
  };
}

export const DEFAULT_OG_IMAGE = "/og.png";

/**
 * Per-page metadata. Next.js replaces (does not merge) openGraph when a page sets its own, so every page built
 * with this helper repeats the share image, giving each page its own title, description and canonical address.
 */
export function pageMeta(o: { title: string; description: string; path: string; ogImage?: string; noindex?: boolean; absoluteTitle?: boolean }): Metadata {
  const image = o.ogImage || DEFAULT_OG_IMAGE;
  const fullTitle = o.absoluteTitle ? o.title : `${o.title} | ${siteConfig.name}`;
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title,
    description: o.description,
    alternates: { canonical: o.path },
    robots: o.noindex ? { index: false, follow: false } : undefined,
    openGraph: { type: "website", siteName: siteConfig.name, title: fullTitle, description: o.description, url: o.path, images: [{ url: image, width: 1200, height: 630, alt: "Papr: Create, Send, Grow" }] },
    twitter: { card: "summary_large_image", title: fullTitle, description: o.description, images: [image] },
  };
}
