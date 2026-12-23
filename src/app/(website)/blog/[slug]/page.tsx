import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/website/blog/article-view";
import { getPost, getRelatedPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";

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
  return <ArticleView post={post} related={related} />;
}
