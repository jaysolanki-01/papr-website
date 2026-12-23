"use client";

import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-lg border border-border bg-black px-3 py-2.5 text-sm text-white placeholder:text-[#666] focus:border-accent focus:outline-none";

export function Label({ children, htmlFor, help }: { children: React.ReactNode; htmlFor?: string; help?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
      {children}
      {help && <span className="mt-0.5 block text-xs font-normal text-muted">{help}</span>}
    </label>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-border bg-surface p-5", className)}>{children}</div>;
}

export function SubmitButton({ children, pendingText = "Saving…", variant = "primary", name, value }: {
  children: React.ReactNode; pendingText?: string; variant?: "primary" | "danger" | "plain"; name?: string; value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      className={cn(
        "inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-opacity disabled:opacity-60",
        variant === "primary" && "bg-accent-fill text-white hover:bg-[#C81F26]",
        variant === "danger" && "border border-accent/50 text-accent hover:bg-accent/10",
        variant === "plain" && "border border-border text-white hover:bg-white/5",
      )}
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function Notice({ tone, children }: { tone: "error" | "success"; children: React.ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={cn("rounded-lg border px-3 py-2 text-sm", tone === "error" ? "border-accent/50 bg-accent/10 text-white" : "border-[#2c5] /40 border-emerald-500/40 bg-emerald-500/10 text-emerald-200")}>
      {children}
    </p>
  );
}
