"use client";

import { useState } from "react";
import { ClaudeDemo, type DemoPhase } from "./claude-demo";
import { DuoMascot } from "./duo-mascot";

/** The Claude demo, with Papr and its Claude companion reacting to it in a band underneath. */
export function ClaudeStage() {
  const [phase, setPhase] = useState<DemoPhase>("idle");
  return (
    <>
      <ClaudeDemo onPhase={setPhase} />
      <DuoMascot
        // Before the demo starts, the scene runs its own timed loop.
        step={phase === "idle" ? null : phase}
        className="relative mx-auto mt-6 h-[340px] w-full max-w-[560px] sm:h-[420px] sm:max-w-[760px] lg:mt-8 lg:h-[500px] lg:max-w-[980px]"
      />
    </>
  );
}
