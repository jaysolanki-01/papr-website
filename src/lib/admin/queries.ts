import type { SupabaseClient } from "@supabase/supabase-js";
import type { PostFormProps } from "@/components/admin/post-form";

export async function loadFormOptions(supabase: SupabaseClient, excludeId?: string) {
  const [cats, authors, posts] = await Promise.all([
    supabase.from("categories").select("id,name").order("sort_order"),
    supabase.from("authors").select("id,name").order("name"),
    supabase.from("posts").select("id,title").order("created_at", { ascending: false }).limit(200),
  ]);
  return {
    categories: (cats.data ?? []) as PostFormProps["categories"],
    authors: (authors.data ?? []) as PostFormProps["authors"],
    otherPosts: ((posts.data ?? []) as PostFormProps["otherPosts"]).filter((p) => p.id !== excludeId),
  };
}

export const blankPost: PostFormProps["initial"] = {
  title: "", slug: "", excerpt: "", contentHtml: "", featuredImageUrl: "", featuredImageAlt: "", categoryId: "", authorId: "", tags: "",
  status: "draft", scheduledAt: "", scheduledLocal: "", readingTimeOverride: "", relatedIds: [],
  metaTitle: "", metaDescription: "", canonicalUrl: "", ogTitle: "", ogDescription: "", ogImageUrl: "", noindex: false,
};
