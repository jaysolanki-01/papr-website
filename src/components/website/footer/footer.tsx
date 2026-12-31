import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { siteConfig } from "@/config/site";
import { getFooter } from "@/lib/content";
import { CookieSettingsButton } from "@/components/website/consent/cookie-consent";

export async function Footer() {
  const f = await getFooter();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,1fr)] lg:gap-x-10">
        <div className="col-span-2 md:col-span-4 lg:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">{f.tagline}</p>
          {(f.contactEmail || f.whatsapp || f.address) && (
            <address className="mt-4 space-y-1 text-sm not-italic text-muted">
              {f.contactEmail && <p><a href={`mailto:${f.contactEmail}`} className="inline-flex min-h-8 items-center text-white underline underline-offset-4">{f.contactEmail}</a></p>}
              {f.whatsapp && (
                <p>
                  WhatsApp:{" "}
                  <a href={`https://wa.me/${f.whatsapp.replace(/\D/g, "")}`} className="inline-flex min-h-8 items-center text-white underline underline-offset-4" rel="noopener">{f.whatsapp}</a>
                </p>
              )}
              {f.address && <p className="max-w-xs whitespace-pre-line">{f.address}</p>}
            </address>
          )}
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
          <p>{f.copyright} · <CookieSettingsButton className="inline-flex min-h-8 items-center text-white underline underline-offset-4" /></p>
          <p>
            Papr by Sarvopaya · Built by{" "}
            <a href={siteConfig.builder.url} className="text-white underline underline-offset-4" rel="nofollow noopener noreferrer">
              {siteConfig.builder.name}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
