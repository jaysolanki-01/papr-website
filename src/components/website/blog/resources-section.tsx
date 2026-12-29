import Link from "next/link";
import { Reveal } from "@/components/animations/reveal";
import { getPosts } from "@/lib/blog";
import { PostCard } from "./post-card";

/** Homepage resources strip. Renders nothing until there are published articles. */
export async function ResourcesSection() {
  const posts = await getPosts({ limit: 3 });
  if (!posts.length) return null;
  return (
    <section id="resources" className="py-14 sm:py-20" aria-labelledby="resources-title">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 id="resources-title" className="text-[clamp(2rem,5vw,3.5rem)] font-bold tracking-[-0.03em]">Resources</h2>
            <Link href="/blog" className="text-sm text-muted hover:text-white">All articles</Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {posts.map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      </div>
    </section>
  );
}
