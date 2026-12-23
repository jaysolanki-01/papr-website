import { siteConfig } from "@/config/site";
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
