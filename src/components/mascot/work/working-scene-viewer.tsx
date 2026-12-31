"use client";

import dynamic from "next/dynamic";

const WorkingScene = dynamic(() => import("./working-scene"), {
  ssr: false,
  loading: () => <div className="aspect-[16/10] w-full animate-pulse rounded-3xl bg-white/[0.03]" />,
});

export function WorkingSceneViewer({ className }: { className?: string }) {
  return <WorkingScene className={className} />;
}
