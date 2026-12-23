import sanitizeHtml from "sanitize-html";
import { z } from "zod";

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export const stripHtml = (html: string) => sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();

/** ~200 words per minute, never less than one minute. */
export const readingTime = (html: string) => Math.max(1, Math.ceil(stripHtml(html).split(" ").filter(Boolean).length / 200));

/** Article HTML is written by admins but is still sanitised on save, so public pages only ever render a safe subset. */
export function sanitizeArticle(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "h2", "h3", "h4", "ul", "ol", "li", "blockquote", "strong", "em", "u", "s", "a", "img", "br", "hr", "pre", "code", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height"] },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: { img: ["http", "https"] },
    transformTags: {
      a: (tag, attribs) => ({ tagName: "a", attribs: { ...attribs, rel: "noopener noreferrer" } }),
    },
  });
}

const optUrl = z.string().trim().refine((v) => v === "" || /^https?:\/\//.test(v), "Must start with http:// or https://");

export const postSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(160),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug can only use lowercase letters, numbers and dashes").max(80),
  excerpt: z.string().trim().max(400, "Keep the short description under 400 characters"),
  contentHtml: z.string(),
  featuredImageUrl: optUrl,
  featuredImageAlt: z.string().trim().max(200),
  categoryId: z.string(),
  authorId: z.string(),
  tags: z.string(),
  status: z.enum(["draft", "published", "scheduled"]),
  scheduledAt: z.string(), // ISO string, only used when status = scheduled
  readingTimeOverride: z.string(),
  relatedIds: z.array(z.string()),
  metaTitle: z.string().trim().max(70, "Meta title: 70 characters max"),
  metaDescription: z.string().trim().max(170, "Meta description: 170 characters max"),
  canonicalUrl: optUrl,
  ogTitle: z.string().trim().max(95),
  ogDescription: z.string().trim().max(200),
  ogImageUrl: optUrl,
  noindex: z.boolean(),
});
export type PostInput = z.infer<typeof postSchema>;
