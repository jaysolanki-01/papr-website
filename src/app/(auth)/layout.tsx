import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-12">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 opacity-50"
        style={{ background: "radial-gradient(closest-side, rgb(237 40 48 / 0.14), transparent)" }} />
      <main className="relative w-full max-w-md">
        <div className="mb-8 text-center"><a href={siteConfig.url} aria-label="Papr home" className="inline-flex min-h-11 items-center">
            {/* Plain <img> with an absolute address: these pages are also served from app.paprnow.in, where /brand and /_next/image do not exist */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${siteConfig.url}/brand/papr-logo-dark.png`} alt="Papr" width={140} height={44} className="h-9 w-auto" />
          </a></div>
        {children}
        <p className="mt-8 text-center text-sm text-muted"><a href={siteConfig.url} className="hover:text-white">← Back to website</a></p>
      </main>
    </div>
  );
}
