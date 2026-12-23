"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { slugify } from "@/lib/cms/blog";

export type SimpleResult = { error?: string; ok?: boolean };

const nameSchema = z.string().trim().min(1, "Enter a name").max(80);

export async function addAuthor(_: SimpleResult, fd: FormData): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const name = nameSchema.safeParse(fd.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };
  const bio = String(fd.get("bio") ?? "").trim() || null;
  const { error } = await supabase.from("authors").insert({ name: name.data, bio });
  if (error) return { error: error.message };
  revalidatePath("/admin/taxonomy");
  return { ok: true };
}

export async function addCategory(_: SimpleResult, fd: FormData): Promise<SimpleResult> {
  const { supabase } = await requireAdmin();
  const name = nameSchema.safeParse(fd.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };
  const slug = slugify(name.data);
  if (!slug) return { error: "Use letters or numbers in the name" };
  const { data: last } = await supabase.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const { error } = await supabase.from("categories").insert({ name: name.data, slug, sort_order: (last?.[0]?.sort_order ?? 0) + 1 });
  if (error) return { error: error.code === "23505" ? "That category already exists" : error.message };
  revalidatePath("/admin/taxonomy");
  revalidatePath("/blog");
  return { ok: true };
}

export async function deleteTaxonomy(fd: FormData) {
  const { supabase } = await requireAdmin();
  const table = String(fd.get("table"));
  const id = String(fd.get("id") ?? "");
  if (table !== "authors" && table !== "categories") return;
  await supabase.from(table).delete().eq("id", id);
  revalidatePath("/admin/taxonomy");
  revalidatePath("/blog");
}

export async function deleteMedia(fd: FormData) {
  const { supabase } = await requireAdmin();
  const name = String(fd.get("name") ?? "");
  if (!name || name.includes("/")) return;
  await supabase.storage.from("media").remove([name]);
  revalidatePath("/admin/media");
}

export async function setEnquiryStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const status = String(fd.get("status"));
  if (!["new", "contacted", "closed"].includes(status)) return;
  await supabase.from("registration_enquiries").update({ status }).eq("id", String(fd.get("id")));
  revalidatePath("/admin/enquiries");
}
