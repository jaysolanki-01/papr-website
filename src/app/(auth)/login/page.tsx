import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { AuthCard } from "@/components/auth/ui";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = pageMeta({ title: "Sign in", description: "Sign in to your Papr account.", path: "/login", noindex: true });

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <AuthCard title="Sign in to Papr" subtitle={<>New here? <Link href="/signup" className="text-white underline underline-offset-4">Start your free trial</Link>.</>}>
      <LoginForm configured={isSupabaseConfigured} next={next} linkError={error === "link"} />
    </AuthCard>
  );
}
