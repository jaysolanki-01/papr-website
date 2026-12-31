"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MascotViewer } from "./mascot-viewer";
import { ANGLES, POSES, type MascotAngle, type MascotPose } from "./poses";

const POSE_LABEL: Record<MascotPose, string> = {
  relaxed: "Relaxed",
  wave: "Wave",
  celebrate: "Celebrate",
  thumbsUp: "Thumbs up",
  shrug: "Shrug",
  point: "Point",
};
const ANGLE_LABEL: Record<MascotAngle, string> = {
  front: "Front",
  threeQuarter: "3/4 right",
  threeQuarterLeft: "3/4 left",
  side: "Side",
  back: "Back",
  low: "Low",
  high: "High",
};

const PLACEMENTS: { title: string; note: string; pose: MascotPose; angle: MascotAngle }[] = [
  { title: "Hero", note: "Relaxed, draggable, follows the cursor", pose: "relaxed", angle: "threeQuarter" },
  { title: "Invoices", note: "Pointing at the feature", pose: "point", angle: "threeQuarterLeft" },
  { title: "Payments", note: "Celebrating, low angle", pose: "celebrate", angle: "low" },
  { title: "Empty state", note: "Shrugging, front", pose: "shrug", angle: "front" },
  { title: "Pricing", note: "Thumbs up", pose: "thumbsUp", angle: "front" },
  { title: "Footer", note: "Waving goodbye, side", pose: "wave", angle: "side" },
];

const surface =
  "relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[radial-gradient(ellipse_at_50%_28%,#1f2233_0%,#13141a_52%,#0b0b0e_100%)] shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)]";

function Segment<T extends string>({ label, options, labels, value, onChange }: { label: string; options: T[]; labels: Record<T, string>; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(o)}
            aria-pressed={o === value}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-[13px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              o === value
                ? "border-accent/60 bg-accent-soft text-foreground shadow-[0_0_0_1px_rgb(237_40_48/0.25)]"
                : "border-white/10 text-muted hover:border-white/25 hover:text-foreground",
            )}
          >
            {labels[o]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Internal preview: try every pose and angle live, and see each planned placement. */
export function MascotPlayground() {
  const [pose, setPose] = useState<MascotPose>("relaxed");
  const [angle, setAngle] = useState<MascotAngle>("threeQuarter");

  return (
    <div className="mx-auto max-w-6xl overflow-x-clip px-4 py-24 sm:px-6">
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent-text">Papr mascot</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">3D viewer preview</h1>
      <p className="mt-3 max-w-2xl text-pretty text-muted">
        One real-time character, reused for every placement. Drag to turn it all the way round, pick a pose and a camera angle, and it moves
        between them smoothly.
      </p>

      <section className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
        <div className={surface}>
          <MascotViewer pose={pose} angle={angle} className="mx-auto max-h-[78vh] max-w-[820px]" />
          <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-xs text-white/40">Drag to rotate</p>
          <Link href="/mascot-preview/work" className="absolute right-4 top-3.5 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-muted backdrop-blur transition-colors hover:border-white/25 hover:text-foreground">
            Working scene →
          </Link>
        </div>
        <div className="space-y-7 lg:pt-2">
          <Segment label="Pose" options={Object.keys(POSES) as MascotPose[]} labels={POSE_LABEL} value={pose} onChange={setPose} />
          <Segment label="Camera" options={Object.keys(ANGLES) as MascotAngle[]} labels={ANGLE_LABEL} value={angle} onChange={setAngle} />
        </div>
      </section>

      <h2 className="mt-20 text-xl font-semibold tracking-tight">Planned placements</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PLACEMENTS.map((p) => (
          <figure key={p.title} className={cn(surface, "p-3")}>
            <MascotViewer pose={p.pose} angle={p.angle} interactive={p.title === "Hero"} followPointer={p.title === "Hero"} />
            <figcaption className="px-2 pb-2 pt-1 text-sm">
              <span className="font-medium">{p.title}</span> <span className="text-muted">· {p.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
