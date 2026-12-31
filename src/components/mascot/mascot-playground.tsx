"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { MascotViewer } from "./mascot-viewer";
import { ANGLES, POSES, type MascotAngle, type MascotPose } from "./poses";

const PLACEMENTS: { title: string; note: string; pose: MascotPose; angle: MascotAngle }[] = [
  { title: "Hero", note: "Draggable, follows the cursor", pose: "relaxed", angle: "threeQuarter" },
  { title: "Invoices", note: "Pointing at the feature", pose: "point", angle: "threeQuarterLeft" },
  { title: "Payments", note: "Celebrating, low angle", pose: "celebrate", angle: "low" },
  { title: "Empty state", note: "Shrugging, front", pose: "shrug", angle: "front" },
  { title: "Pricing", note: "Thumbs up", pose: "thumbsUp", angle: "front" },
  { title: "Footer", note: "Waving goodbye, side", pose: "wave", angle: "side" },
];

function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-14 text-xs text-muted">{label}</span>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          aria-pressed={o === value}
          className={cn(
            "rounded-full border px-3 py-1 text-xs transition-colors",
            o === value ? "border-accent bg-accent-soft text-foreground" : "border-border text-muted hover:text-foreground",
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/** Internal preview: try every pose and angle live, and see each planned placement. */
export function MascotPlayground() {
  const [pose, setPose] = useState<MascotPose>("relaxed");
  const [angle, setAngle] = useState<MascotAngle>("threeQuarter");

  return (
    <div className="mx-auto max-w-6xl px-6 py-24">
      <h1 className="text-3xl font-semibold">Mascot viewer preview</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Placeholder character built from primitives. Drag to rotate. It will be replaced by the rigged model once the 3D
        artist delivers it.
      </p>

      <section className="mt-10 grid gap-8 md:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-border bg-surface">
          <MascotViewer pose={pose} angle={angle} />
        </div>
        <div className="space-y-4">
          <Chips label="Pose" options={Object.keys(POSES) as MascotPose[]} value={pose} onChange={setPose} />
          <Chips label="Angle" options={Object.keys(ANGLES) as MascotAngle[]} value={angle} onChange={setAngle} />
        </div>
      </section>

      <h2 className="mt-16 text-xl font-semibold">Planned placements</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PLACEMENTS.map((p) => (
          <figure key={p.title} className="rounded-2xl border border-border bg-surface p-4">
            <MascotViewer pose={p.pose} angle={p.angle} interactive={p.title === "Hero"} followPointer={p.title === "Hero"} />
            <figcaption className="mt-2 text-sm">
              <span className="font-medium">{p.title}</span> <span className="text-muted">· {p.note}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
