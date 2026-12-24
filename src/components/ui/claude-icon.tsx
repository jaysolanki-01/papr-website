import Image from "next/image";
import { cn } from "@/lib/utils";

/** The Claude mark, shown before the word "Claude". Decorative: the text beside it carries the meaning. */
export function ClaudeIcon({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/claude-icon.png"
      alt=""
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      style={{ width: size, height: size }}
    />
  );
}
