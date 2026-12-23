"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, ImageUp } from "lucide-react";
import { deleteMedia } from "@/lib/admin/actions-misc";
import { uploadImage, type MediaItem } from "@/lib/admin/media";
import { SubmitButton } from "./ui";

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; ok?: string } | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMsg(null);
    try {
      for (const f of Array.from(files)) await uploadImage(f);
      setMsg({ ok: `Uploaded ${files.length} image${files.length > 1 ? "s" : ""}.` });
      router.refresh();
    } catch (e) {
      setMsg({ error: e instanceof Error ? e.message : "Upload failed." });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <input ref={fileRef} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} onChange={(e) => onFiles(e.target.files)} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-accent-fill px-4 text-sm font-medium text-white hover:bg-[#C81F26] disabled:opacity-60">
          <ImageUp size={16} /> {busy ? "Uploading…" : "Upload images"}
        </button>
        <span className="text-xs text-muted">JPG, PNG, WebP, GIF or AVIF. Up to 5 MB each.</span>
        {msg?.error && <span role="alert" className="text-sm text-accent">{msg.error}</span>}
        {msg?.ok && <span role="status" className="text-sm text-emerald-300">{msg.ok}</span>}
      </div>
      {items.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-border p-10 text-center text-muted">No images yet.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((m) => (
            <li key={m.name} className="overflow-hidden rounded-xl border border-border bg-surface">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="space-y-2 p-3">
                <p className="truncate text-xs text-muted" title={m.name}>{m.name}</p>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => navigator.clipboard.writeText(m.url)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-xs hover:bg-white/5"><Copy size={13} /> Copy URL</button>
                  <form action={deleteMedia}>
                    <input type="hidden" name="name" value={m.name} />
                    <SubmitButton variant="danger" pendingText="…">Delete</SubmitButton>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
