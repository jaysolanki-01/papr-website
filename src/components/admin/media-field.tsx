"use client";

import { useRef, useState } from "react";
import { ImageUp, Images, X } from "lucide-react";
import { listMedia, uploadImage, type MediaItem } from "@/lib/admin/media";
import { inputCls } from "./ui";

/** Image URL input with upload and "choose from library". */
export function MediaField({ id, value, onChange }: { id?: string; value: string; onChange: (v: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<MediaItem[] | null>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function openLibrary() {
    dialogRef.current?.showModal();
    setItems(await listMedia());
  }

  const btn = "inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm hover:bg-white/5 disabled:opacity-50";
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input id={id} className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://…" />
        {value && <button type="button" aria-label="Clear image" onClick={() => onChange("")} className={btn}><X size={15} /></button>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className={btn}><ImageUp size={15} /> {busy ? "Uploading…" : "Upload"}</button>
        <button type="button" onClick={openLibrary} className={btn}><Images size={15} /> Library</button>
        {error && <span role="alert" className="text-sm text-accent">{error}</span>}
      </div>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="Selected image preview" className="mt-1 max-h-40 rounded-lg border border-border object-cover" />
      )}
      <dialog ref={dialogRef} className="m-auto w-[min(48rem,92vw)] rounded-2xl border border-border bg-surface p-5 text-white backdrop:bg-black/70" aria-label="Media library">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-medium">Media library</p>
          <button type="button" aria-label="Close" onClick={() => dialogRef.current?.close()} className={btn}><X size={15} /></button>
        </div>
        {items === null ? <p className="text-sm text-muted">Loading…</p> : items.length === 0 ? <p className="text-sm text-muted">No images yet. Upload one first.</p> : (
          <ul className="grid max-h-[60vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3">
            {items.map((m) => (
              <li key={m.name}>
                <button type="button" onClick={() => { onChange(m.url); dialogRef.current?.close(); }} className="block w-full overflow-hidden rounded-lg border border-border hover:border-accent">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.url} alt={m.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </dialog>
    </div>
  );
}
