import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/auth/forgot-form";
import { AuthCard } from "@/components/auth/ui";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPage() {
  return (
    <AuthCard title="Reset your password" subtitle={<>Enter your email and we’ll send a link to choose a new password. <Link href="/login" className="text-white underline underline-offset-4">Back to sign in</Link>.</>}>
      <ForgotForm configured={isSupabaseConfigured} />
    </AuthCard>
  );
}
