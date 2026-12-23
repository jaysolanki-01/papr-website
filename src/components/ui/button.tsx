import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-[0.95rem] font-medium transition-[transform,background-color,border-color,box-shadow] duration-300 active:scale-[0.98]";

const variants = {
  primary:
    "bg-accent-fill text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_8px_24px_-8px_rgb(237_40_48/0.6)] hover:bg-[#C81F26]",
  glass: "glass text-white hover:bg-white/10",
  ghost: "text-muted hover:text-white",
  light: "bg-white text-black hover:bg-white/90",
} as const;

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: keyof typeof variants }) {
  return <Link className={cn(base, variants[variant], className)} {...props} />;
}
