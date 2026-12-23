import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const [all, drafts, enquiries] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase.from("posts").select("id", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("registration_enquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  const stats = [
    ["Articles", all.count ?? 0, "/admin/blog"],
    ["Drafts", drafts.count ?? 0, "/admin/blog"],
    ["New enquiries", enquiries.count ?? 0, "/admin/enquiries"],
  ] as const;
  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map(([k, v, href]) => (
          <li key={k}>
            <Link href={href} className="block rounded-xl border border-border bg-surface p-5 hover:border-accent/60">
              <p className="text-sm text-muted">{k}</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">{v}</p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-muted">Edit the words and links on the website under <Link href="/admin/content" className="text-white underline-offset-4 hover:underline">Site content</Link>.</p>
    </div>
  );
}
