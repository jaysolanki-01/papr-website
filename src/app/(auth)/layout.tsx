import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-12">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[760px] -translate-x-1/2 opacity-50"
        style={{ background: "radial-gradient(closest-side, rgb(237 40 48 / 0.14), transparent)" }} />
      <main className="relative w-full max-w-md">
        <div className="mb-8 text-center"><Logo /></div>
        {children}
        <p className="mt-8 text-center text-sm text-muted"><Link href="/" className="hover:text-white">← Back to website</Link></p>
      </main>
    </div>
  );
}
