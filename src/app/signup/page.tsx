import type { Metadata } from "next";
import { Logo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Start your free trial", robots: { index: false } };

export default function SignupPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-md text-center">
        <Logo className="mb-8" />
        <h1 className="text-3xl font-bold tracking-tight">Registration is opening soon</h1>
        <p className="mt-3 text-muted">
          Account creation is not connected yet, so we can’t register you here. The 7-day free trial starts after you
          verify your email, with no credit card required.
        </p>
        <Button href="/" variant="glass" className="mt-8">Back to home</Button>
      </div>
    </main>
  );
}
