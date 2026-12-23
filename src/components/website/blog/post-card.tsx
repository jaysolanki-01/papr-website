import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { PostSummary } from "@/types/content";

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function PostCard({ post, priority = false, className }: { post: PostSummary; priority?: boolean; className?: string }) {
  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-surface">
        {post.featuredImageUrl ? (
          <Image
            src={post.featuredImageUrl}
            alt={post.featuredImageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid size-full place-items-center text-2xl font-bold text-[#333]" aria-hidden>Papr.</div>
        )}
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-muted">
        {post.category && <span className="text-accent">{post.category.name}</span>}
        {post.category && <span aria-hidden>·</span>}
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        <span aria-hidden>·</span>
        <span>{post.readingTimeMinutes} min read</span>
      </div>
      <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight">
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-muted">{post.excerpt}</p>
      {post.author && <p className="mt-3 text-sm">{post.author.name}</p>}
    </article>
  );
}
