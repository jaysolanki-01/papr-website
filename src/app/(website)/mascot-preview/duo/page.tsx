import type { Metadata } from "next";
import Link from "next/link";
import { DuoSceneViewer } from "@/components/mascot/work/duo-scene-viewer";

export const metadata: Metadata = {
  title: "Papr + Claude duo",
  robots: { index: false, follow: false },
};

export default function MascotDuoPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 md:py-16">
      <Link href="/mascot-preview/work" className="text-[13px] text-muted hover:text-foreground">
        ← Working scene
      </Link>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Papr + Claude</h1>
      <p className="mt-2 max-w-xl text-muted">Papr hands a task to its Claude companion, watches it work, and celebrates when it is done. Pick a state, change the camera, or drag to look around.</p>
      <DuoSceneViewer className="mt-8" />
    </main>
  );
}
