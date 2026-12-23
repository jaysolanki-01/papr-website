import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

/** Throws a redirect unless the caller is a signed-in administrator. Call at the top of every admin page and action. */
export const requireAdmin = cache(async () => {
  if (!isSupabaseConfigured) redirect("/admin/login");
  const supabase = await createSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) redirect("/admin/login?error=forbidden");
  return { supabase, user: data.user };
});
