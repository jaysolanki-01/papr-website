import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentForm } from "@/components/admin/content-form";
import { requireAdmin } from "@/lib/admin/auth";
import { toForm } from "@/lib/cms/codec";
import { specs, type SpecKey } from "@/lib/cms/specs";

export default async function ContentEditor({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!(key in specs)) notFound();
  const spec = specs[key as SpecKey];
  const { supabase } = await requireAdmin();

  const { data } = await supabase.from("site_content").select("data").eq("key", key).maybeSingle();
  const parsed = data ? spec.schema.safeParse(data.data) : null;
  const current = (parsed?.success ? parsed.data : spec.defaults) as Record<string, unknown>;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/content" className="text-sm text-muted hover:text-white">← Site content</Link>
      <h1 className="mt-2 text-2xl font-semibold">{spec.title}</h1>
      <p className="mt-1 text-muted">{spec.description}</p>
      {!data && <p className="mt-3 text-sm text-muted">Showing built-in defaults. Saving creates your own version.</p>}
      {data && !parsed?.success && <p className="mt-3 text-sm text-accent">The stored version is invalid, so the website is using the defaults. Review and save to fix it.</p>}
      <div className="mt-6">
        <ContentForm contentKey={key} fields={spec.fields} initial={toForm(spec.fields, current)} />
      </div>
    </div>
  );
}
