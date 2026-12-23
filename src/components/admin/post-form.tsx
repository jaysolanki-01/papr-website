"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { savePost } from "@/lib/admin/actions-blog";
import { slugify, type PostInput } from "@/lib/cms/blog";
import { Card, Label, Notice, inputCls } from "./ui";
import { MediaField } from "./media-field";
import { RichTextEditor } from "./rich-text-editor";

export type PostFormProps = {
  id: string | null;
  initial: PostInput & { scheduledLocal: string };
  categories: { id: string; name: string }[];
  authors: { id: string; name: string }[];
  otherPosts: { id: string; title: string }[];
};

type FormValues = PostInput & { scheduledLocal: string };

const counter = (n: number, max: number) => <span className={n > max ? "text-accent" : "text-muted"}>{n}/{max}</span>;

export function PostForm({ id, initial, categories, authors, otherPosts }: PostFormProps) {
  const router = useRouter();
  const form = useForm<FormValues>({ defaultValues: initial });
  const { register, control, setValue, handleSubmit, formState } = form;
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; error?: string; id?: string } | null>(null);
  const status = useWatch({ control, name: "status" });
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const metaTitle = useWatch({ control, name: "metaTitle" }) ?? "";
  const metaDescription = useWatch({ control, name: "metaDescription" }) ?? "";
  const postId = id ?? result?.id ?? null;

  // The server sends the schedule as an ISO instant; show it in the editor's own timezone.
  useEffect(() => {
    if (!initial.scheduledLocal) return;
    const d = new Date(initial.scheduledLocal);
    setValue("scheduledLocal", new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  }, [initial.scheduledLocal, setValue]);

  const submit = handleSubmit((v) => {
    setResult(null);
    const { scheduledLocal, ...rest } = v;
    const scheduledAt = scheduledLocal ? new Date(scheduledLocal).toISOString() : "";
    start(async () => {
      const res = await savePost(id, { ...rest, scheduledAt });
      if (res.ok) {
        setResult({ ok: true, id: res.id });
        if (!id) router.replace(`/admin/blog/${res.id}`);
        else router.refresh();
      } else setResult({ ok: false, error: res.error });
    });
  });

  const saveLabel = status === "published" ? "Save and publish" : status === "scheduled" ? "Schedule" : "Save draft";

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        <Card className="space-y-5">
          <div>
            <Label htmlFor="title">Title</Label>
            <input id="title" className={inputCls} {...register("title", {
              required: true,
              onChange: (e) => { if (!slugTouched) setValue("slug", slugify(e.target.value)); },
            })} />
          </div>
          <div>
            <Label htmlFor="slug" help="The article address: /blog/your-slug">Slug</Label>
            <input id="slug" className={inputCls} {...register("slug", { required: true, onChange: () => setSlugTouched(true) })} />
          </div>
          <div>
            <Label htmlFor="excerpt" help="Shown on article cards and under the title.">Short description</Label>
            <textarea id="excerpt" rows={3} className={inputCls} {...register("excerpt")} />
          </div>
          <div>
            <Label>Article</Label>
            <Controller control={control} name="contentHtml" render={({ field }) => <RichTextEditor value={field.value} onChange={field.onChange} />} />
          </div>
        </Card>

        <Card className="space-y-5">
          <h2 className="font-medium">SEO</h2>
          <div>
            <Label htmlFor="metaTitle" help="Defaults to the title.">Meta title {counter(metaTitle.length, 70)}</Label>
            <input id="metaTitle" className={inputCls} {...register("metaTitle")} />
          </div>
          <div>
            <Label htmlFor="metaDescription">Meta description {counter(metaDescription.length, 170)}</Label>
            <textarea id="metaDescription" rows={3} className={inputCls} {...register("metaDescription")} />
          </div>
          <div>
            <Label htmlFor="canonicalUrl" help="Only set this if the article was published elsewhere first.">Canonical URL</Label>
            <input id="canonicalUrl" className={inputCls} placeholder="https://…" {...register("canonicalUrl")} />
          </div>
          <div>
            <Label htmlFor="ogTitle">Open Graph title</Label>
            <input id="ogTitle" className={inputCls} {...register("ogTitle")} />
          </div>
          <div>
            <Label htmlFor="ogDescription">Open Graph description</Label>
            <textarea id="ogDescription" rows={2} className={inputCls} {...register("ogDescription")} />
          </div>
          <div>
            <Label htmlFor="ogImageUrl" help="Falls back to the featured image.">Open Graph image</Label>
            <Controller control={control} name="ogImageUrl" render={({ field }) => <MediaField id="ogImageUrl" value={field.value} onChange={field.onChange} />} />
          </div>
          <div className="flex items-center gap-3">
            <input id="noindex" type="checkbox" className="size-5 accent-[#ED2830]" {...register("noindex")} />
            <Label htmlFor="noindex" help="Asks search engines not to list this article and removes it from the sitemap.">Hide from search engines (noindex)</Label>
          </div>
        </Card>
      </div>

      <aside className="space-y-6">
        <Card className="space-y-4 xl:sticky xl:top-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Publication</legend>
            {([["draft", "Draft"], ["published", "Publish immediately"], ["scheduled", "Schedule"]] as const).map(([v, l]) => (
              <label key={v} className="flex min-h-9 items-center gap-2 text-sm">
                <input type="radio" value={v} className="accent-[#ED2830]" {...register("status")} /> {l}
              </label>
            ))}
          </fieldset>
          {status === "scheduled" && (
            <div>
              <Label htmlFor="scheduledLocal" help="In your local time. The article goes live automatically after this time.">Publish at</Label>
              <input id="scheduledLocal" type="datetime-local" required className={inputCls} {...register("scheduledLocal")} />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center rounded-lg bg-accent-fill px-5 text-sm font-medium text-white hover:bg-[#C81F26] disabled:opacity-60">
              {pending ? "Saving…" : saveLabel}
            </button>
            {postId && <Link href={`/admin/blog/${postId}/preview`} target="_blank" className="text-sm text-muted underline-offset-4 hover:text-white hover:underline">Preview ↗</Link>}
          </div>
          {result?.ok && <Notice tone="success">Saved.</Notice>}
          {result && !result.ok && <Notice tone="error">{result.error}</Notice>}
          {Object.keys(formState.errors).length > 0 && <Notice tone="error">Please complete the required fields.</Notice>}
        </Card>

        <Card className="space-y-4">
          <div>
            <Label>Featured image</Label>
            <Controller control={control} name="featuredImageUrl" render={({ field }) => <MediaField value={field.value} onChange={field.onChange} />} />
          </div>
          <div>
            <Label htmlFor="featuredImageAlt" help="Describe the image for screen readers.">Image description</Label>
            <input id="featuredImageAlt" className={inputCls} {...register("featuredImageAlt")} />
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <Label htmlFor="categoryId">Category</Label>
            <select id="categoryId" className={inputCls} {...register("categoryId")}>
              <option value="">None</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="authorId" help="Add authors under Authors & categories.">Author</Label>
            <select id="authorId" className={inputCls} {...register("authorId")}>
              <option value="">None</option>
              {authors.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
          <div>
            <Label htmlFor="tags" help="Comma separated.">Tags</Label>
            <input id="tags" className={inputCls} {...register("tags")} />
          </div>
          <div>
            <Label htmlFor="readingTimeOverride" help="Leave empty to calculate from the article.">Reading time (minutes)</Label>
            <input id="readingTimeOverride" type="number" min={1} className={inputCls} {...register("readingTimeOverride")} />
          </div>
        </Card>

        <Card>
          <p className="mb-2 text-sm font-medium">Related articles</p>
          {otherPosts.length === 0 ? <p className="text-sm text-muted">No other articles yet.</p> : (
            <ul className="max-h-56 space-y-1 overflow-y-auto">
              {otherPosts.map((p) => (
                <li key={p.id}>
                  <label className="flex min-h-9 items-start gap-2 text-sm">
                    <input type="checkbox" value={p.id} className="mt-1 accent-[#ED2830]" {...register("relatedIds")} /> {p.title}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </aside>
    </form>
  );
}
