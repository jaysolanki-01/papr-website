import type { Metadata } from "next";
import Link from "next/link";
import { WorkingSceneViewer } from "@/components/mascot/work/working-scene-viewer";

export const metadata: Metadata = {
  title: "Mascot working scene",
  robots: { index: false, follow: false },
};

export default function MascotWorkPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 md:py-16">
      <Link href="/mascot-preview" className="text-[13px] text-muted hover:text-foreground">
        ← Mascot preview
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Papr at work</h1>
      <p className="mt-2 max-w-xl text-muted">Papr on a bean bag, typing up invoices. Pick a state, change the camera, or drag to look around.</p>
      <WorkingSceneViewer className="mt-8" />
    </main>
  );
}
