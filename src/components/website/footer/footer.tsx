import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { siteConfig } from "@/config/site";
import { getFooter } from "@/lib/content";

export async function Footer() {
  const f = await getFooter();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">Invoices, proposals and business documents, with Claude.</p>
        </div>
        {f.columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-3 text-sm font-medium">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-muted transition-colors hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>{f.copyright}</p>
          <p>
            Papr by Sarvopaya · Built by{" "}
            <a href={siteConfig.builder.url} className="text-white underline-offset-4 hover:underline" rel="noopener">
              {siteConfig.builder.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
