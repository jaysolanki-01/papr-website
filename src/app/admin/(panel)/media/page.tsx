import { MediaLibrary } from "@/components/admin/media-library";
import { requireAdmin } from "@/lib/admin/auth";
import type { MediaItem } from "@/lib/admin/media";

export const metadata = { title: "Media library" };

export default async function MediaPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.storage.from("media").list("", { limit: 200, sortBy: { column: "created_at", order: "desc" } });
  const items: MediaItem[] = (data ?? [])
    .filter((o) => o.id)
    .map((o) => ({
      name: o.name,
      url: supabase.storage.from("media").getPublicUrl(o.name).data.publicUrl,
      size: (o.metadata as { size?: number } | null)?.size ?? 0,
      createdAt: o.created_at ?? "",
    }));
  return (
    <div className="max-w-6xl">
      <h1 className="mb-6 text-2xl font-semibold">Media library</h1>
      <MediaLibrary items={items} />
    </div>
  );
}
