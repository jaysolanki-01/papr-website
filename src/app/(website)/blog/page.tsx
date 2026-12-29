import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { CategoryFilter } from "@/components/website/blog/category-filter";
import { PostCard } from "@/components/website/blog/post-card";
import { getCategories, getPosts } from "@/lib/blog";

export const revalidate = 300;
export async function generateMetadata(): Promise<Metadata> {
  const seo = await getContent("site.seo");
  return {
    title: seo.blogTitle,
    description: seo.blogDescription,
    alternates: { canonical: "/blog" },
    openGraph: { title: `${seo.blogTitle} | Papr`, description: seo.blogDescription },
  };
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [categories, posts] = await Promise.all([getCategories(), getPosts({ category })]);
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <h1 className="text-[clamp(2.25rem,6vw,4rem)] font-bold leading-[1.05] tracking-[-0.03em]">Resources</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">Guides and ideas on invoicing, proposals, GST and working with Claude.</p>
      {categories.length > 0 && <div className="mt-8"><CategoryFilter categories={categories} active={category} /></div>}
      {posts.length ? (
        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p, i) => <PostCard key={p.slug} post={p} priority={i < 3} />)}
        </div>
      ) : (
        <p className="mt-16 rounded-2xl border border-dashed border-border p-10 text-center text-muted">
          {category ? "No articles in this category yet." : "No articles published yet. Check back soon."}
        </p>
      )}
    </div>
  );
}
