import { getContent } from "@/lib/content";

const cells = (line: string) => line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

/**
 * Renders plain-text legal copy from the CMS.
 * Blank line = new block. "## " = heading. Lines starting with "• " (or "- ") = bullet list.
 * Lines starting with "|" = table (first row is the header, cells separated by "|").
 */
function Block({ text }: { text: string }) {
  if (text.startsWith("## ")) return <h2>{text.slice(3)}</h2>;
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.every((l) => l.startsWith("|"))) {
    const [head, ...rows] = lines.map(cells);
    return (
      <div className="my-6 overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
          <thead>
            <tr>{head.map((h, i) => <th key={i} className="border-b border-border bg-surface px-4 py-3 font-medium text-white">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="align-top">{r.map((c, j) => <td key={j} className={`border-b border-border px-4 py-3 last:[&]:border-b-0 ${j === 0 ? "font-medium text-white" : "text-muted"}`}>{c}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (lines.every((l) => /^(•|-)\s/.test(l))) {
    return <ul className="list-disc space-y-1.5 pl-5">{lines.map((l, i) => <li key={i}>{l.replace(/^(•|-)\s+/, "")}</li>)}</ul>;
  }
  return <p className="whitespace-pre-line">{text}</p>;
}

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
          {blocks.map((b, i) => <Block key={i} text={b} />)}
        </div>
      )}
    </div>
  );
}
