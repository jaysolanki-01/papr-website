"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { postSchema, readingTime, sanitizeArticle, slugify, type PostInput } from "@/lib/cms/blog";

export type SavePostResult = { ok: true; id: string } | { ok: false; error: string };

const nullIfEmpty = (v: string) => (v.trim() === "" ? null : v.trim());

function revalidatePublic(slug: string) {
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/sitemap.xml");
}

export async function savePost(id: string | null, input: PostInput): Promise<SavePostResult> {
  const { supabase } = await requireAdmin();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const v = parsed.data;

  const { data: existing } = id ? await supabase.from("posts").select("slug,status,published_at").eq("id", id).maybeSingle() : { data: null };
  if (id && !existing) return { ok: false, error: "This article no longer exists." };

  // Publication time
  let publishedAt: string | null = null;
  if (v.status === "scheduled") {
    const when = new Date(v.scheduledAt);
    if (Number.isNaN(when.getTime())) return { ok: false, error: "Choose a valid date and time to schedule publication." };
    publishedAt = when.toISOString();
  } else if (v.status === "published") {
    const prev = existing?.published_at ? new Date(existing.published_at) : null;
    // keep the original date when re-saving something already live; otherwise publish now
    publishedAt = existing?.status !== "draft" && prev && prev <= new Date() ? prev.toISOString() : new Date().toISOString();
  } else {
    publishedAt = existing?.published_at ?? null;
  }

  const html = sanitizeArticle(v.contentHtml);
  const override = Number.parseInt(v.readingTimeOverride, 10);
  const row = {
    slug: v.slug,
    title: v.title,
    excerpt: nullIfEmpty(v.excerpt),
    content_html: html,
    featured_image_url: nullIfEmpty(v.featuredImageUrl),
    featured_image_alt: nullIfEmpty(v.featuredImageAlt),
    status: v.status,
    published_at: v.status === "draft" ? null : publishedAt,
    reading_time_minutes: Number.isFinite(override) && override > 0 ? override : readingTime(html),
    category_id: nullIfEmpty(v.categoryId),
    author_id: nullIfEmpty(v.authorId),
    meta_title: nullIfEmpty(v.metaTitle),
    meta_description: nullIfEmpty(v.metaDescription),
    canonical_url: nullIfEmpty(v.canonicalUrl),
    og_title: nullIfEmpty(v.ogTitle),
    og_description: nullIfEmpty(v.ogDescription),
    og_image_url: nullIfEmpty(v.ogImageUrl),
    noindex: v.noindex,
  };

  const res = id
    ? await supabase.from("posts").update(row).eq("id", id).select("id").single()
    : await supabase.from("posts").insert(row).select("id").single();
  if (res.error) {
    return { ok: false, error: res.error.code === "23505" ? "Another article already uses this slug. Choose a different one." : `Could not save: ${res.error.message}` };
  }
  const postId = res.data.id as string;

  // Tags: upsert by slug, then replace the post's tag links.
  // De-duplicate by slug ("GST" and "gst" are one tag); a repeated key would make the upsert fail.
  const tagsBySlug = new Map<string, string>();
  for (const name of v.tags.split(",").map((t) => t.trim()).filter(Boolean)) {
    const slug = slugify(name);
    if (slug && !tagsBySlug.has(slug)) tagsBySlug.set(slug, name);
  }
  const tagRows = [...tagsBySlug].slice(0, 12).map(([slug, name]) => ({ name, slug }));
  await supabase.from("post_tags").delete().eq("post_id", postId);
  if (tagRows.length) {
    const { data: tags } = await supabase.from("tags").upsert(tagRows, { onConflict: "slug" }).select("id");
    if (tags?.length) await supabase.from("post_tags").insert(tags.map((t) => ({ post_id: postId, tag_id: t.id })));
  }

  // Related articles
  await supabase.from("post_related").delete().eq("post_id", postId);
  const related = v.relatedIds.filter((r) => r !== postId);
  if (related.length) await supabase.from("post_related").insert(related.map((r) => ({ post_id: postId, related_post_id: r })));

  revalidatePublic(v.slug);
  if (existing?.slug && existing.slug !== v.slug) revalidatePath(`/blog/${existing.slug}`);
  return { ok: true, id: postId };
}

export async function deletePost(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const { data } = await supabase.from("posts").select("slug").eq("id", id).maybeSingle();
  await supabase.from("posts").delete().eq("id", id);
  if (data?.slug) revalidatePublic(data.slug);
  revalidatePath("/admin/blog");
}
