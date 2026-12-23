import Link from "next/link";
import { deletePost } from "@/lib/admin/actions-blog";
import { requireAdmin } from "@/lib/admin/auth";
import { SubmitButton } from "@/components/admin/ui";
import { formatDate } from "@/components/website/blog/post-card";

export const metadata = { title: "Blog" };

const label = (status: string, publishedAt: string | null) =>
  status === "draft" ? "Draft" : publishedAt && new Date(publishedAt) > new Date() ? "Scheduled" : "Published";

export default async function AdminBlog() {
  const { supabase } = await requireAdmin();
  const { data: posts } = await supabase
    .from("posts")
    .select("id,title,slug,status,published_at,updated_at,category:categories(name)")
    .order("updated_at", { ascending: false });

  return (
    <div className="max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Blog</h1>
        <Link href="/admin/blog/new" className="inline-flex min-h-10 items-center rounded-lg bg-accent-fill px-4 text-sm font-medium text-white hover:bg-[#C81F26]">New article</Link>
      </div>
      {!posts?.length ? (
        <p className="mt-8 rounded-xl border border-dashed border-border p-10 text-center text-muted">No articles yet. Create your first one.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
          {posts.map((p) => {
            const state = label(p.status, p.published_at);
            const cat = (p.category as unknown as { name: string } | null)?.name;
            return (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <Link href={`/admin/blog/${p.id}`} className="font-medium hover:underline">{p.title}</Link>
                  <p className="mt-0.5 text-xs text-muted">
                    <span className={state === "Published" ? "text-white" : ""}>{state}</span>
                    {p.published_at && <> · {formatDate(p.published_at)}</>}
                    {cat && <> · {cat}</>} · /blog/{p.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={`/admin/blog/${p.id}/preview`} target="_blank" className="rounded-lg px-3 py-2 text-sm text-muted hover:text-white">Preview</Link>
                  <Link href={`/admin/blog/${p.id}`} className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-white/5">Edit</Link>
                  <form action={deletePost}>
                    <input type="hidden" name="id" value={p.id} />
                    <ConfirmDelete title={p.title} />
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function ConfirmDelete({ title }: { title: string }) {
  return (
    <details className="relative">
      <summary className="cursor-pointer list-none rounded-lg px-3 py-2 text-sm text-accent hover:bg-accent/10">Delete</summary>
      <div className="absolute right-0 z-10 mt-1 w-64 rounded-xl border border-border bg-surface p-4 shadow-xl">
        <p className="mb-3 text-sm">Delete “{title}” permanently?</p>
        <SubmitButton variant="danger" pendingText="Deleting…">Yes, delete</SubmitButton>
      </div>
    </details>
  );
}
