import Link from "next/link";
import { specKeys, specs } from "@/lib/cms/specs";

export const metadata = { title: "Site content" };

export default function ContentIndex() {
  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Site content</h1>
      <p className="mt-1 text-muted">Edit the words, links, FAQs, pricing and SEO that appear on the public website.</p>
      <ul className="mt-6 divide-y divide-border rounded-xl border border-border">
        {specKeys.map((k) => (
          <li key={k}>
            <Link href={`/admin/content/${k}`} className="block px-5 py-4 hover:bg-white/5">
              <span className="font-medium">{specs[k].title}</span>
              <span className="block text-sm text-muted">{specs[k].description}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
