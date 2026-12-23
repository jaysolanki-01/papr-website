import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/auth/signup-form";
import { AuthCard } from "@/components/auth/ui";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Start your free trial" };

export default function SignupPage() {
  return (
    <AuthCard
      title={`Start your ${siteConfig.trial.days}-day free trial`}
      subtitle={<>Full access to every available feature. No credit card required. Already registered? <Link href="/login" className="text-white underline underline-offset-4">Sign in</Link>.</>}
    >
      <SignupForm configured={isSupabaseConfigured} trialDays={siteConfig.trial.days} />
    </AuthCard>
  );
}
