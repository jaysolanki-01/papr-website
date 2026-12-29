import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Mail } from "lucide-react";
import { ResendButton } from "@/components/auth/resend-button";
import { AuthCard } from "@/components/auth/ui";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMeta({ title: "Check your email", description: "We have sent you a link to verify your email and start your Papr trial.", path: "/signup/verify", noindex: true });

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return (
    <AuthCard title="Check your email" subtitle={email ? <>We’ve sent a verification link to <strong className="font-medium text-white">{email}</strong>.</> : "We’ve sent you a verification link."}>
      <div className="space-y-5 text-sm leading-relaxed text-muted">
        <Mail size={28} className="text-accent" aria-hidden />
        <p>Open the link to verify your address. Your {siteConfig.trial.days}-day free trial starts as soon as you do. If you don’t see the email, check your spam folder.</p>
        {email && <ResendButton email={email} />}
      </div>
    </AuthCard>
  );
}
