"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

export type LoginState = { error?: string };

const schema = z.object({ email: z.email("Enter a valid email address"), password: z.string().min(1, "Enter your password") });

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  if (!isSupabaseConfigured) return { error: "Supabase is not configured for this deployment." };
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Incorrect email or password." };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    await supabase.auth.signOut();
    return { error: "This account does not have administrator access." };
  }
  redirect("/admin");
}

export async function logout() {
  if (isSupabaseConfigured) await (await createSupabaseServer()).auth.signOut();
  redirect("/admin/login");
}
