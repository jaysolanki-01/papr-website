import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The Papr logo (mark + wordmark, built for dark backgrounds). Source files live in /public/brand. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Papr home"
      className={cn("inline-flex min-h-11 items-center", className)}
    >
      <Image
        src="/brand/papr-logo-dark.png"
        alt=""
        width={480}
        height={142}
        priority
        className="h-10 w-auto"
      />
    </Link>
  );
}
