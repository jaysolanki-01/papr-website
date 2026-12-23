import Link from "next/link";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/admin/auth";
import { loadFormOptions } from "@/lib/admin/queries";

export const metadata = { title: "Edit article" };

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: p } = await supabase
    .from("posts")
    .select("*, post_tags(tags(name)), post_related!post_related_post_id_fkey(related_post_id)")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();
  const opts = await loadFormOptions(supabase, id);

  const tags = ((p.post_tags ?? []) as { tags: { name: string } | null }[]).flatMap((t) => (t.tags ? [t.tags.name] : [])).join(", ");
  const relatedIds = ((p.post_related ?? []) as { related_post_id: string }[]).map((r) => r.related_post_id);
  const isScheduled = p.status === "scheduled" || (p.status === "published" && new Date(p.published_at) > new Date());

  return (
    <div>
      <Link href="/admin/blog" className="text-sm text-muted hover:text-white">← Blog</Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold">Edit article</h1>
      <PostForm
        id={id}
        {...opts}
        initial={{
          title: p.title, slug: p.slug, excerpt: p.excerpt ?? "", contentHtml: p.content_html ?? "",
          featuredImageUrl: p.featured_image_url ?? "", featuredImageAlt: p.featured_image_alt ?? "",
          categoryId: p.category_id ?? "", authorId: p.author_id ?? "", tags,
          status: p.status, scheduledAt: "", scheduledLocal: isScheduled ? p.published_at ?? "" : "",
          readingTimeOverride: "", relatedIds,
          metaTitle: p.meta_title ?? "", metaDescription: p.meta_description ?? "", canonicalUrl: p.canonical_url ?? "",
          ogTitle: p.og_title ?? "", ogDescription: p.og_description ?? "", ogImageUrl: p.og_image_url ?? "", noindex: p.noindex,
        }}
      />
    </div>
  );
}
