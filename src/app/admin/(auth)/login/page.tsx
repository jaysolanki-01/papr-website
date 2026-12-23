"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { login, type LoginState } from "@/lib/admin/actions-auth";
import { Logo } from "@/components/ui/logo";
import { Label, Notice, SubmitButton, inputCls } from "@/components/admin/ui";

function Forbidden() {
  return useSearchParams().get("error") === "forbidden" ? (
    <Notice tone="error">This account is signed in but does not have administrator access.</Notice>
  ) : null;
}

export default function AdminLogin() {
  const [state, action] = useActionState<LoginState, FormData>(login, {});
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <form action={action} className="w-full max-w-sm space-y-5 rounded-2xl border border-border bg-surface p-7">
        <div>
          <Logo />
          <h1 className="mt-5 text-xl font-semibold">Admin sign in</h1>
          <p className="mt-1 text-sm text-muted">Administrators only.</p>
        </div>
        <Suspense fallback={null}><Forbidden /></Suspense>
        {state.error && <Notice tone="error">{state.error}</Notice>}
        <div>
          <Label htmlFor="email">Email</Label>
          <input id="email" name="email" type="email" autoComplete="username" required className={inputCls} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className={inputCls} />
        </div>
        <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>
      </form>
    </main>
  );
}
