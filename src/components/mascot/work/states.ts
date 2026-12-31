/** Animation states for the working scene, and the machine that blends between them. */

export type DuoState = "duo_idle" | "duo_handoff" | "duo_working" | "duo_done";
export type WorkState = "working" | "thinking" | "success" | "relaxed" | "returning" | DuoState;
/** The four steps the Claude section's demo can drive. */
export type DuoStep = "idle" | "handoff" | "working" | "done";
export const DUO_STEP_STATE: Record<DuoStep, DuoState> = { idle: "duo_idle", handoff: "duo_handoff", working: "duo_working", done: "duo_done" };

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
  // Duo scene (all zero in the original states)
  pointR: number; // right arm points at the Claude orb
  thumbR: number; // right hand makes a small thumbs-up
  nod: number; // gates the two head nods
  lookOrb: number; // head follows the orb
  orbEnergy: number; // orb brightness, ring and orbit
  orbOut: number; // orb slides out so Papr can point without touching it
}

const Z = { pointR: 0, thumbR: 0, nod: 0, lookOrb: 0, orbEnergy: 0, orbOut: 0 };

export const STATE_PARAMS: Record<WorkState, Params> = {
  working: { lean: 0.22, headPitch: 0.2, headYaw: 0, headRoll: 0, typeR: 1, typeL: 1, rChin: 0, rCheer: 0, rRest: 0, lRest: 0, squint: 0.12, bag: 0.25, shoulders: 0, ...Z },
  thinking: { lean: 0.15, headPitch: 0.04, headYaw: -0.2, headRoll: 0.17, typeR: 0, typeL: 0.12, rChin: 1, rCheer: 0, rRest: 0, lRest: 0, squint: 0.3, bag: 0.3, shoulders: 0.01, ...Z },
  success: { lean: 0.13, headPitch: 0.1, headYaw: 0.05, headRoll: -0.06, typeR: 0, typeL: 0, rChin: 0, rCheer: 1, rRest: 0, lRest: 0, squint: 0.95, bag: 0.4, shoulders: 0.02, ...Z },
  relaxed: { lean: -0.12, headPitch: -0.02, headYaw: 0.12, headRoll: 0.08, typeR: 0, typeL: 0, rChin: 0, rCheer: 0, rRest: 1, lRest: 1, squint: 0.65, bag: 1, shoulders: -0.015, ...Z },
  duo_idle: { lean: 0.22, headPitch: 0.2, headYaw: 0, headRoll: 0, typeR: 0.6, typeL: 0.6, rChin: 0, rCheer: 0, rRest: 0, lRest: 0, squint: 0.12, bag: 0.25, shoulders: 0, ...Z, lookOrb: 0.12, orbEnergy: 0.12 },
  duo_handoff: { lean: 0.1, headPitch: 0.02, headYaw: 0, headRoll: 0, typeR: 0, typeL: 0.1, rChin: 0, rCheer: 0, rRest: 0, lRest: 0, squint: 0.2, bag: 0.3, shoulders: 0.01, ...Z, pointR: 1, lookOrb: 1, orbEnergy: 0.85, orbOut: 1 },
  duo_working: { lean: -0.03, headPitch: 0.05, headYaw: 0, headRoll: 0.1, typeR: 0, typeL: 0, rChin: 0, rCheer: 0, rRest: 1, lRest: 1, squint: 0.35, bag: 0.6, shoulders: -0.01, ...Z, lookOrb: 0.9, orbEnergy: 0.6, orbOut: 0.25 },
  duo_done: { lean: 0.1, headPitch: 0.08, headYaw: 0, headRoll: -0.04, typeR: 0, typeL: 0, rChin: 0, rCheer: 0, rRest: 0, lRest: 0, squint: 0.95, bag: 0.4, shoulders: 0.02, ...Z, thumbR: 1, nod: 1, lookOrb: 0.55, orbEnergy: 1 },
  returning: { lean: 0.22, headPitch: 0.26, headYaw: 0, headRoll: 0, typeR: 0.7, typeL: 0.7, rChin: 0, rCheer: 0, rRest: 0, lRest: 0, squint: 0.15, bag: 0.3, shoulders: 0, ...Z },
};

/** The default loop: a stretch of work, a thought, a success, a rest, and back to it. */
export type Sequence = { state: WorkState; dur: number }[];

export const SEQUENCE: Sequence = [
  { state: "working", dur: 8 },
  { state: "thinking", dur: 4.5 },
  { state: "working", dur: 4 },
  { state: "success", dur: 3.8 },
  { state: "relaxed", dur: 4.6 },
  { state: "returning", dur: 1.8 },
];

/** Default duo timings in seconds (a full cycle is about 17 s). Override any of them per scene. */
export const DUO_TIMINGS: Record<DuoStep, number> = { idle: 4.5, handoff: 3.2, working: 5.6, done: 3.7 };

export function duoSequence(timings: Partial<Record<DuoStep, number>> = {}): Sequence {
  const t = { ...DUO_TIMINGS, ...timings };
  return [
    { state: "duo_idle", dur: t.idle },
    { state: "duo_handoff", dur: t.handoff },
    { state: "duo_working", dur: t.working },
    { state: "duo_done", dur: t.done },
  ];
}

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
  pointR: 3.2,
  thumbR: 3.4,
  nod: 6,
  lookOrb: 3,
  orbEnergy: 2.4,
  orbOut: 2.2,
};

export class StateMachine {
  state: WorkState = "working";
  /** Seconds spent in the current state. */
  time = 0;
  auto = true;
  readonly params: Params = { ...STATE_PARAMS.working };
  private step = 0;
  sequence: Sequence = SEQUENCE;
  /** While driven from outside, how long an idle duo state waits before the timed loop resumes. */
  idleResume = 6;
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
    const i = this.sequence.findIndex((s) => s.state === next);
    if (i >= 0) this.step = i;
    this.listeners.forEach((f) => f(next));
  }

  /** Restarts the current state's clock (used to replay the celebration). */
  restart() {
    this.time = 0;
    this.listeners.forEach((f) => f(this.state));
  }

  setAuto(on: boolean) {
    this.auto = on;
  }

  /** Switches the timed loop (for example to the duo sequence) and starts it from its first state. */
  useSequence(seq: Sequence) {
    this.sequence = seq;
    this.step = 0;
    this.state = seq[0].state;
    this.time = 0;
    Object.assign(this.params, STATE_PARAMS[this.state]);
  }

  private durOf(state: WorkState) {
    return this.sequence.find((s) => s.state === state)?.dur ?? 3;
  }

  update(dt: number) {
    this.time += dt;
    if (this.auto) {
      if (this.time >= this.sequence[this.step].dur) {
        this.step = (this.step + 1) % this.sequence.length;
        this.state = this.sequence[this.step].state;
        this.time = 0;
        this.listeners.forEach((f) => f(this.state));
      }
    } else if (this.state === "returning" && this.time > 1.8) {
      this.set("working"); // the transition state hands back to work on its own
    } else if (this.state === "duo_done" && this.time > this.durOf("duo_done")) {
      this.set("duo_idle"); // driven from outside: the celebration settles back to calm
    } else if (this.state === "duo_idle" && this.time > this.idleResume && this.sequence.some((s) => s.state === "duo_idle")) {
      this.auto = true; // nothing drove it for a while, so go back to the timed loop
      this.time = 0;
    } else if (this.state === "duo_handoff" && this.time > 10) {
      this.set("duo_working"); // never stay stuck if the driver goes quiet
    } else if (this.state === "duo_working" && this.time > 16) {
      this.set("duo_done");
    }
    const target = STATE_PARAMS[this.state];
    const p = this.params;
    for (const k of Object.keys(RATE) as (keyof Params)[]) p[k] += (target[k] - p[k]) * (1 - Math.exp(-dt * RATE[k]));
  }
}
