"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { login, resendVerification } from "@/lib/auth/actions";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { SocialButtons } from "./social-buttons";
import { Field, FormError, NotConfigured, PasswordInput, Submit, TextInput } from "./ui";

export function LoginForm({ configured, next, linkError }: { configured: boolean; next?: string; linkError: boolean }) {
  const { register, handleSubmit, getValues, formState: { errors } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" }, mode: "onTouched" });
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(linkError ? "That email link is invalid or has expired. Sign in, or request a new one." : null);
  const [unverified, setUnverified] = useState(false);
  const [resent, setResent] = useState<string | null>(null);

  const onSubmit = handleSubmit((v) => {
    setError(null); setUnverified(false); setResent(null);
    start(async () => {
      const res = await login(v, next); // redirects on success
      if (res && !res.ok) { setError(res.error); setUnverified(res.field === "unverified"); }
    });
  });

  return (
    <>
    <SocialButtons configured={configured} next={next} />
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {!configured && <NotConfigured />}
      {error && <FormError>{error}</FormError>}
      {unverified && (
        <button type="button" className="text-sm underline underline-offset-4"
          onClick={() => start(async () => { const r = await resendVerification(getValues("email")); setResent(r.ok ? "Verification email sent. Check your inbox." : r.error); })}>
          Resend verification email
        </button>
      )}
      {resent && <p role="status" className="text-sm text-muted">{resent}</p>}
      <Field id="email" label="Email" error={errors.email?.message}>
        <TextInput id="email" type="email" autoComplete="username" invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="password" label="Password" error={errors.password?.message}>
        <PasswordInput id="password" autoComplete="current-password" invalid={!!errors.password} {...register("password")} />
      </Field>
      <div className="text-right text-sm"><Link href="/forgot-password" className="inline-block py-3 text-muted underline-offset-4 hover:text-white hover:underline">Forgot password?</Link></div>
      <Submit pending={pending}>Sign in</Submit>
    </form>
    </>
  );
}
