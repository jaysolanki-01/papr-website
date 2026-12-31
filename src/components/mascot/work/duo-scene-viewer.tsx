"use client";

import dynamic from "next/dynamic";

const DuoScene = dynamic(() => import("./duo-scene"), {
  ssr: false,
  loading: () => <div className="aspect-[16/10] w-full animate-pulse rounded-3xl bg-white/[0.03]" />,
});

export function DuoSceneViewer({ className }: { className?: string }) {
  return <DuoScene className={className} />;
}
