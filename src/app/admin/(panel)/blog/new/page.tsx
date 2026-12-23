import Link from "next/link";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/admin/auth";
import { blankPost, loadFormOptions } from "@/lib/admin/queries";

export const metadata = { title: "New article" };

export default async function NewPost() {
  const { supabase } = await requireAdmin();
  const opts = await loadFormOptions(supabase);
  return (
    <div>
      <Link href="/admin/blog" className="text-sm text-muted hover:text-white">← Blog</Link>
      <h1 className="mb-6 mt-2 text-2xl font-semibold">New article</h1>
      <PostForm id={null} initial={blankPost} {...opts} />
    </div>
  );
}
