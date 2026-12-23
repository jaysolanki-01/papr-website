import { getPublicSupabase } from "@/lib/supabase/public";
import type { Category, Post, PostSummary } from "@/types/content";

type PostRow = {
  id?: string;
  slug: string;
  title: string;
  excerpt: string | null;
  featured_image_url: string | null;
  featured_image_alt: string | null;
  published_at: string;
  updated_at?: string;
  reading_time_minutes: number | null;
  content_html?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  canonical_url?: string | null;
  og_title?: string | null;
  og_description?: string | null;
  og_image_url?: string | null;
  noindex?: boolean | null;
  category: { name: string; slug: string } | null;
  author: { name: string; avatar_url: string | null } | null;
  post_tags?: { tags: { name: string; slug: string } | null }[];
};

const SUMMARY_COLS =
  "slug,title,excerpt,featured_image_url,featured_image_alt,published_at,reading_time_minutes,category:categories(name,slug),author:authors(name,avatar_url)";
export const POST_DETAIL_COLS = `id,${SUMMARY_COLS},updated_at,content_html,meta_title,meta_description,canonical_url,og_title,og_description,og_image_url,noindex,post_tags(tags(name,slug))`;
const LIVE = ["published", "scheduled"]; // scheduled posts go live once published_at has passed

function toSummary(r: PostRow): PostSummary {
  return {
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt ?? "",
    featuredImageUrl: r.featured_image_url,
    featuredImageAlt: r.featured_image_alt ?? "",
    publishedAt: r.published_at ?? new Date().toISOString(), // drafts have no date yet (admin preview)
    readingTimeMinutes: r.reading_time_minutes ?? 1,
    category: r.category,
    author: r.author ? { name: r.author.name, avatarUrl: r.author.avatar_url } : null,
  };
}

export async function getPosts(opts: { category?: string; limit?: number } = {}): Promise<PostSummary[]> {
  const db = getPublicSupabase();
  if (!db) return [];
  const cols = opts.category ? SUMMARY_COLS.replace("category:categories(", "category:categories!inner(") : SUMMARY_COLS;
  let q = db
    .from("posts")
    .select(cols)
    .in("status", LIVE)
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false });
  if (opts.category) q = q.eq("category.slug", opts.category);
  if (opts.limit) q = q.limit(opts.limit);
  const { data, error } = await q;
  return error || !data ? [] : (data as unknown as PostRow[]).map(toSummary);
}

export async function getCategories(): Promise<Category[]> {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data, error } = await db.from("categories").select("name,slug").order("sort_order");
  return error || !data ? [] : (data as Category[]);
}

export async function getPostSlugs(): Promise<{ slug: string; updatedAt: string; noindex: boolean }[]> {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data } = await db
    .from("posts")
    .select("slug,updated_at,noindex")
    .in("status", LIVE)
    .lte("published_at", new Date().toISOString());
  return (data ?? []).map((r) => ({ slug: r.slug, updatedAt: r.updated_at, noindex: !!r.noindex }));
}

type PostDetailRow = PostRow & { id: string };

export function toPost(row: unknown): Post & { id: string } {
  const r = row as PostDetailRow;
  return {
    ...toSummary(r),
    id: r.id,
    contentHtml: r.content_html ?? "",
    updatedAt: r.updated_at ?? r.published_at,
    tags: (r.post_tags ?? []).flatMap((t) => (t.tags ? [t.tags] : [])),
    seo: {
      metaTitle: r.meta_title ?? null,
      metaDescription: r.meta_description ?? null,
      canonicalUrl: r.canonical_url ?? null,
      ogTitle: r.og_title ?? null,
      ogDescription: r.og_description ?? null,
      ogImage: r.og_image_url ?? null,
      noindex: r.noindex ?? false,
    },
  };
}

export async function getPost(slug: string): Promise<(Post & { id: string }) | null> {
  const db = getPublicSupabase();
  if (!db) return null;
  const { data, error } = await db
    .from("posts")
    .select(POST_DETAIL_COLS)
    .eq("slug", slug)
    .in("status", LIVE)
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  if (error || !data) return null;
  return toPost(data);
}

/** Editor-chosen related posts first, topped up with the latest from the same category. */
export async function getRelatedPosts(post: Post & { id: string }, limit = 3): Promise<PostSummary[]> {
  const db = getPublicSupabase();
  if (!db) return [];
  const out: PostSummary[] = [];
  const { data: rel } = await db.from("post_related").select("related_post_id").eq("post_id", post.id);
  const ids = (rel ?? []).map((r) => r.related_post_id as string);
  if (ids.length) {
    const { data } = await db
      .from("posts")
      .select(SUMMARY_COLS)
      .in("id", ids)
      .in("status", LIVE)
      .lte("published_at", new Date().toISOString());
    out.push(...((data ?? []) as unknown as PostRow[]).map(toSummary));
  }
  if (out.length < limit) {
    const more = await getPosts({ category: post.category?.slug, limit: limit + 1 });
    for (const p of more) if (p.slug !== post.slug && !out.some((o) => o.slug === p.slug)) out.push(p);
  }
  return out.slice(0, limit);
}
