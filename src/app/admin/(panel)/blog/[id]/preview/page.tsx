import { notFound } from "next/navigation";
import { ArticleView } from "@/components/website/blog/article-view";
import { requireAdmin } from "@/lib/admin/auth";
import { POST_DETAIL_COLS, toPost } from "@/lib/blog";

export const metadata = { title: "Preview", robots: { index: false, follow: false } };

export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("posts").select(POST_DETAIL_COLS).eq("id", id).maybeSingle();
  if (!data) notFound();
  const post = toPost(data);
  return (
    <div className="-m-5 sm:-m-8">
      <p className="bg-accent-fill px-4 py-2 text-center text-sm font-medium text-white">Preview — visitors see this only once the article is published.</p>
      <ArticleView post={post} related={[]} preview />
    </div>
  );
}
