/** Animation states for the working scene, and the machine that blends between them. */

export type WorkState = "working" | "thinking" | "success" | "relaxed" | "returning";

/** Everything a state asks of the body. All values are blended smoothly, never switched. */
export interface Params {
  lean: number; // torso pitch from the hips, radians (positive leans forward)
  headPitch: number; // positive looks down
  headYaw: number;
  headRoll: number;
  typeR: number; // 0..1 typing activity per hand
  typeL: number;
  rChin: number; // right hand to chin
  rCheer: number; // right hand raised in a small celebration
  rRest: number; // hands resting on the bean bag
  lRest: number;
  squint: number; // 0 focused eyes .. 1 happy squint
  bag: number; // how far the bean bag is compressed
  shoulders: number; // shoulder lift
}

export const STATE_PARAMS: Record<WorkState, Params> = {
  working: { lean: 0.22, headPitch: 0.2, headYaw: 0, headRoll: 0, typeR: 1, typeL: 1, rChin: 0, rCheer: 0, rRest: 0, lRest: 0, squint: 0.12, bag: 0.25, shoulders: 0 },
  thinking: { lean: 0.15, headPitch: 0.04, headYaw: -0.2, headRoll: 0.17, typeR: 0, typeL: 0.12, rChin: 1, rCheer: 0, rRest: 0, lRest: 0, squint: 0.3, bag: 0.3, shoulders: 0.01 },
  success: { lean: 0.13, headPitch: 0.1, headYaw: 0.05, headRoll: -0.06, typeR: 0, typeL: 0, rChin: 0, rCheer: 1, rRest: 0, lRest: 0, squint: 0.95, bag: 0.4, shoulders: 0.02 },
  relaxed: { lean: -0.12, headPitch: -0.02, headYaw: 0.12, headRoll: 0.08, typeR: 0, typeL: 0, rChin: 0, rCheer: 0, rRest: 1, lRest: 1, squint: 0.65, bag: 1, shoulders: -0.015 },
  returning: { lean: 0.22, headPitch: 0.26, headYaw: 0, headRoll: 0, typeR: 0.7, typeL: 0.7, rChin: 0, rCheer: 0, rRest: 0, lRest: 0, squint: 0.15, bag: 0.3, shoulders: 0 },
};

/** The default loop: a stretch of work, a thought, a success, a rest, and back to it. */
export const SEQUENCE: { state: WorkState; dur: number }[] = [
  { state: "working", dur: 8 },
  { state: "thinking", dur: 4.5 },
  { state: "working", dur: 4 },
  { state: "success", dur: 3.8 },
  { state: "relaxed", dur: 4.6 },
  { state: "returning", dur: 1.8 },
];

/** How quickly each value follows its target (per second). Posture is slow and weighty, hands are quicker. */
const RATE: Record<keyof Params, number> = {
  lean: 2.6,
  headPitch: 3.2,
  headYaw: 3,
  headRoll: 3,
  typeR: 3.5,
  typeL: 3.5,
  rChin: 3,
  rCheer: 3.4,
  rRest: 2.4,
  lRest: 2.4,
  squint: 3.5,
  bag: 1.5,
  shoulders: 3,
};

export class StateMachine {
  state: WorkState = "working";
  /** Seconds spent in the current state. */
  time = 0;
  auto = true;
  readonly params: Params = { ...STATE_PARAMS.working };
  private step = 0;
  private listeners = new Set<(s: WorkState) => void>();

  onChange(fn: (s: WorkState) => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  set(next: WorkState) {
    if (next === this.state) return;
    this.state = next;
    this.time = 0;
    // Keep the loop's position in step with a manual choice, so auto resumes from here.
    const i = SEQUENCE.findIndex((s) => s.state === next);
    if (i >= 0) this.step = i;
    this.listeners.forEach((f) => f(next));
  }

  setAuto(on: boolean) {
    this.auto = on;
  }

  update(dt: number) {
    this.time += dt;
    if (this.auto) {
      if (this.time >= SEQUENCE[this.step].dur) {
        this.step = (this.step + 1) % SEQUENCE.length;
        this.state = SEQUENCE[this.step].state;
        this.time = 0;
        this.listeners.forEach((f) => f(this.state));
      }
    } else if (this.state === "returning" && this.time > 1.8) {
      this.set("working"); // the transition state hands back to work on its own
    }
    const target = STATE_PARAMS[this.state];
    const p = this.params;
    for (const k of Object.keys(RATE) as (keyof Params)[]) p[k] += (target[k] - p[k]) * (1 - Math.exp(-dt * RATE[k]));
  }
}
