"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { fromForm } from "@/lib/cms/codec";
import { specs, type SpecKey } from "@/lib/cms/specs";

export type SaveResult = { ok: boolean; error?: string };

export async function saveContent(key: string, values: Record<string, unknown>): Promise<SaveResult> {
  const { supabase, user } = await requireAdmin();
  if (!(key in specs)) return { ok: false, error: "Unknown content section." };
  const spec = specs[key as SpecKey];

  const parsed = spec.schema.safeParse(fromForm(spec.fields, values));
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return { ok: false, error: `${i.path.join(" › ") || "Content"}: ${i.message}` };
  }

  const { error } = await supabase
    .from("site_content")
    .upsert({ key, data: parsed.data, updated_at: new Date().toISOString(), updated_by: user.id });
  if (error) return { ok: false, error: "Could not save. " + error.message };

  revalidatePath("/", "layout");
  return { ok: true };
}
