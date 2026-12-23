import Link from "next/link";
import { cn } from "@/lib/utils";

/** Temporary typographic wordmark. Replace with the supplied logo asset when available. */
export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link
      href="/"
      aria-label="Papr home"
      className={cn(
        "inline-flex min-h-11 items-center text-[1.35rem] font-bold tracking-tight",
        tone === "dark" ? "text-white" : "text-black",
        className,
      )}
    >
      Papr<span className="text-accent">.</span>
    </Link>
  );
}
