import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { siteConfig } from "@/config/site";
import { getFooter } from "@/lib/content";

export async function Footer() {
  const f = await getFooter();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_repeat(auto-fit,minmax(8rem,1fr))]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">{f.tagline}</p>
        </div>
        {f.columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <p className="mb-3 text-sm font-medium">{c.title}</p>
            <ul className="space-y-2">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="inline-flex min-h-11 items-center text-sm text-muted transition-colors hover:text-white lg:min-h-8">{l.label}</Link>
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
            <a href={siteConfig.builder.url} className="text-white underline underline-offset-4" rel="noopener">
              {siteConfig.builder.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
