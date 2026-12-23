import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/content";

export function CategoryFilter({ categories, active }: { categories: Category[]; active?: string }) {
  const item = "inline-flex min-h-10 items-center rounded-full border px-4 text-sm transition-colors";
  return (
    <nav aria-label="Article categories" className="flex flex-wrap gap-2">
      <Link href="/blog" aria-current={!active ? "page" : undefined} className={cn(item, !active ? "border-white bg-white text-black" : "border-border text-muted hover:text-white")}>All</Link>
      {categories.map((c) => (
        <Link key={c.slug} href={`/blog?category=${c.slug}`} aria-current={active === c.slug ? "page" : undefined}
          className={cn(item, active === c.slug ? "border-white bg-white text-black" : "border-border text-muted hover:text-white")}>
          {c.name}
        </Link>
      ))}
    </nav>
  );
}
