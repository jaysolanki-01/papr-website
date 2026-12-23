import { getContent } from "@/lib/content";

/** Renders plain-text legal copy from the CMS: blank line = new paragraph, "## " = heading. */
export async function LegalPage({ contentKey }: { contentKey: "legal.terms" | "legal.privacy" }) {
  const doc = await getContent(contentKey);
  const blocks = doc.body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
      <h1 className="text-[clamp(2rem,5.5vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.03em]">{doc.title}</h1>
      {blocks.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-8 text-muted">This document hasn’t been published yet.</p>
      ) : (
        <div className="prose-papr mt-10">
          {blocks.map((b, i) => (b.startsWith("## ") ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i} className="whitespace-pre-line">{b}</p>))}
        </div>
      )}
    </div>
  );
}
