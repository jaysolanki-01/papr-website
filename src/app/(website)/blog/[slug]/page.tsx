import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard, formatDate } from "@/components/website/blog/post-card";
import { Button } from "@/components/ui/button";
import { getPost, getRelatedPosts } from "@/lib/blog";
import { absoluteUrl, articleJsonLd } from "@/lib/seo";

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return { title: "Article not found", robots: { index: false } };
  const { seo } = post;
  const title = seo.metaTitle ?? post.title;
  const fullTitle = seo.metaTitle ? { absolute: seo.metaTitle } : post.title; // an editor-set meta title is used verbatim
  const description = seo.metaDescription ?? post.excerpt;
  const image = seo.ogImage ?? post.featuredImageUrl ?? undefined;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: seo.canonicalUrl ?? absoluteUrl(`/blog/${post.slug}`) },
    robots: seo.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title: seo.ogTitle ?? title,
      description: seo.ogDescription ?? description,
      images: image ? [image] : undefined,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: post.author ? [post.author.name] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const related = await getRelatedPosts(post);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd(post)).replace(/</g, "\\u003c") }} />
      <article className="mx-auto max-w-3xl px-5 pb-20 pt-32 sm:px-8 sm:pt-40">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
          <Link href="/blog" className="hover:text-white">Resources</Link>
          {post.category && <> <span aria-hidden>/</span> <Link href={`/blog?category=${post.category.slug}`} className="hover:text-white">{post.category.name}</Link></>}
        </nav>
        <h1 className="text-[clamp(2rem,5.5vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em]">{post.title}</h1>
        {post.excerpt && <p className="mt-5 text-xl leading-relaxed text-muted">{post.excerpt}</p>}
        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          {post.author && <span className="text-white">{post.author.name}</span>}
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          <span>{post.readingTimeMinutes} min read</span>
        </p>
        {post.featuredImageUrl && (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl border border-border">
            <Image src={post.featuredImageUrl} alt={post.featuredImageAlt} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          </div>
        )}
        {/* contentHtml is sanitised by the CMS on save (Phase 3); only admins can write it. */}
        <div className="prose-papr mt-10" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
        {post.tags.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
            {post.tags.map((t) => <li key={t.slug} className="rounded-full border border-border px-3 py-1 text-xs text-muted">{t.name}</li>)}
          </ul>
        )}
        <aside className="glass mt-14 rounded-2xl p-6 sm:p-8">
          <p className="text-xl font-semibold tracking-tight">Try Papr free for 7 days</p>
          <p className="mt-1 text-muted">Full access. No credit card required.</p>
          <Button href="/signup" className="mt-5">Start free trial</Button>
        </aside>
      </article>
      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8" aria-labelledby="related-title">
          <h2 id="related-title" className="mb-8 text-2xl font-semibold tracking-tight">Related articles</h2>
          <div className="grid gap-8 md:grid-cols-3">{related.map((p) => <PostCard key={p.slug} post={p} />)}</div>
        </section>
      )}
    </>
  );
}
