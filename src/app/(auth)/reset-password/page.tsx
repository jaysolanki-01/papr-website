import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ResetForm } from "@/components/auth/reset-form";
import { AuthCard } from "@/components/auth/ui";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = pageMeta({ title: "Choose a new password", description: "Choose a new password for your Papr account.", path: "/reset-password", noindex: true });
export const dynamic = "force-dynamic";

export default async function ResetPage() {
  const user = isSupabaseConfigured ? (await (await createSupabaseServer()).auth.getUser()).data.user : null;
  if (!user)
    return (
      <AuthCard title="This link has expired" subtitle="Password reset links can only be used once and expire after a short time.">
        <Link href="/forgot-password" className="text-sm text-white underline underline-offset-4">Request a new link</Link>
      </AuthCard>
    );
  return (
    <AuthCard title="Choose a new password">
      <ResetForm />
    </AuthCard>
  );
}
