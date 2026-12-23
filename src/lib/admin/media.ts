import { createSupabaseBrowser } from "@/lib/supabase/browser";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

export type MediaItem = { name: string; url: string; size: number; createdAt: string };

const safeName = (n: string) => n.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(-60) || "image";

/** Uploads straight to Supabase Storage as the signed-in admin. Storage policies reject everyone else. */
export async function uploadImage(file: File): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error("Use a JPG, PNG, WebP, GIF or AVIF image.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be 5 MB or smaller.");
  const supabase = createSupabaseBrowser();
  const path = `${Date.now()}-${safeName(file.name)}`;
  const { error } = await supabase.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
}

export async function listMedia(): Promise<MediaItem[]> {
  const supabase = createSupabaseBrowser();
  const { data, error } = await supabase.storage.from("media").list("", { limit: 200, sortBy: { column: "created_at", order: "desc" } });
  if (error || !data) return [];
  return data
    .filter((o) => o.id)
    .map((o) => ({
      name: o.name,
      url: supabase.storage.from("media").getPublicUrl(o.name).data.publicUrl,
      size: (o.metadata as { size?: number } | null)?.size ?? 0,
      createdAt: o.created_at ?? "",
    }));
}
