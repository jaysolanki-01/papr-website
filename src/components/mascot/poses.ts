/** Pose, animation and camera presets for the Papr mascot. Angles are in radians. */

export type MascotPose = "relaxed" | "wave" | "celebrate" | "thumbsUp" | "shrug" | "point";
export type MascotAngle = "front" | "threeQuarter" | "threeQuarterLeft" | "side" | "back" | "low" | "high";

export type V3 = [number, number, number];

/** Finger curls: 0 is straight, 1 is fully curled. Thumb 0 is stuck out, 1 is tucked in. */
export interface HandT {
  thumb: number;
  index: number;
  middle: number;
  ring: number;
  pinky: number;
  spread: number;
}

export interface ArmT {
  shoulder: number; // shoulder lift, in units
  arm: V3; // [forward-back, twist, out-in]
  elbow: V3;
  wrist: V3;
  hand: HandT;
}

export interface Targets {
  R: ArmT;
  L: ArmT;
  head: V3; // [nod, turn, tilt]
  torso: V3;
  lift: number; // whole body, for jumps
  squint: number; // 0 open eyes, 1 happy squint
}

const hand = (thumb: number, index: number, middle: number, ring: number, pinky: number, spread = 0.1): HandT => ({ thumb, index, middle, ring, pinky, spread });
const arm = (shoulder: number, a: V3, e: V3, w: V3, h: HandT): ArmT => ({ shoulder, arm: a, elbow: e, wrist: w, hand: h });

/** The left arm is the right arm mirrored across the body. */
const mirrorArm = (a: ArmT): ArmT => ({
  shoulder: a.shoulder,
  arm: [a.arm[0], -a.arm[1], -a.arm[2]],
  elbow: [a.elbow[0], -a.elbow[1], -a.elbow[2]],
  wrist: [a.wrist[0], -a.wrist[1], -a.wrist[2]],
  hand: { ...a.hand },
});

const both = (R: ArmT, head: V3, torso: V3, squint: number, lift = 0, L: ArmT = mirrorArm(R)): Targets => ({ R, L, head, torso, lift, squint });

const REST_ARM = arm(0, [0.04, 0, 0.16], [-0.22, 0, 0], [0, 0, 0], hand(0.55, 0.3, 0.36, 0.42, 0.5));

export const REST: Targets = both(REST_ARM, [0.02, 0, 0], [0, 0, 0], 0.08);

export function makeTargets(): Targets {
  return structuredClone(REST);
}

function copyArm(d: ArmT, s: ArmT) {
  d.shoulder = s.shoulder;
  for (let i = 0; i < 3; i++) {
    d.arm[i] = s.arm[i];
    d.elbow[i] = s.elbow[i];
    d.wrist[i] = s.wrist[i];
  }
  Object.assign(d.hand, s.hand);
}

export function copyTargets(d: Targets, s: Targets) {
  copyArm(d.R, s.R);
  copyArm(d.L, s.L);
  for (let i = 0; i < 3; i++) {
    d.head[i] = s.head[i];
    d.torso[i] = s.torso[i];
  }
  d.lift = s.lift;
  d.squint = s.squint;
}

const lerp = (a: number, b: number, w: number) => a + (b - a) * w;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const k = clamp01(x);
  return k * k * (3 - 2 * k);
};
/** 0 before `a`, rises to 1 by `b`, holds, then falls to 0 between `c` and `d`. */
const envelope = (u: number, a: number, b: number, c: number, d: number) => smooth((u - a) / (b - a)) * (1 - smooth((u - c) / (d - c)));

/** Blends an arm from `a` to `b` by w (mutates out). */
function blendArm(out: ArmT, a: ArmT, b: ArmT, w: number) {
  out.shoulder = lerp(a.shoulder, b.shoulder, w);
  for (let i = 0; i < 3; i++) {
    out.arm[i] = lerp(a.arm[i], b.arm[i], w);
    out.elbow[i] = lerp(a.elbow[i], b.elbow[i], w);
    out.wrist[i] = lerp(a.wrist[i], b.wrist[i], w);
  }
  (Object.keys(out.hand) as (keyof HandT)[]).forEach((k) => (out.hand[k] = lerp(a.hand[k], b.hand[k], w)));
}

/** Gentle always-on life: breathing, weight shift, small head drift, lagging arms. */
export function applyIdle(t: number, o: Targets) {
  const breath = Math.sin(t * 1.7);
  o.torso[0] += breath * 0.012;
  o.torso[2] += Math.sin(t * 0.45) * 0.018;
  o.torso[1] += Math.sin(t * 0.3) * 0.03;
  o.head[2] += Math.sin(t * 0.55) * 0.025;
  o.head[1] += Math.sin(t * 0.33 + 1) * 0.05;
  o.head[0] += Math.sin(t * 0.7) * 0.015;
  for (const a of [o.R, o.L]) {
    a.shoulder += breath * 0.004;
    a.arm[0] += Math.sin(t * 1.7 - 0.7) * 0.016; // arms trail the breath a little later
    a.arm[2] += Math.sin(t * 0.9 + 0.5) * 0.01;
  }
}

interface PoseDef {
  base: Targets;
  /** Time-based motion on top of the base pose. `rest` is the idle arm pose to blend back to. */
  overlay?: (t: number, out: Targets) => void;
  clip: string;
}

const WAVE_ARM = arm(0.02, [0, 0, 2.0], [0, 0, 0.95], [0, 0, 0], hand(0.1, 0.05, 0.05, 0.08, 0.1, 0.35));
const CELEBRATE_ARM = arm(0.03, [-0.18, 0, 2.62], [0, 0, 0.22], [0, 0, 0], hand(0.1, 0.08, 0.08, 0.1, 0.12, 0.3));
const THUMBS_ARM = arm(0, [-0.85, 0, 0.3], [-1.3, 0, 0], [0, 0, 0], hand(0, 1, 1, 1, 1, 0));
const POINT_ARM = arm(0, [-1.4, 0, 0.5], [-0.18, 0, 0], [0, 0, 0], hand(0.7, 0, 1, 1, 1, 0));
const SHRUG_ARM = arm(0.075, [-0.15, 0, 0.62], [-1.05, 0, 0], [0, 0, 0], hand(0.1, 0.1, 0.1, 0.12, 0.14, 0.3));

export const POSES: Record<MascotPose, PoseDef> = {
  relaxed: {
    base: both(arm(0, [0.04, 0, 0.2], [-0.3, 0, 0], [0, 0, 0], hand(0.55, 0.3, 0.36, 0.42, 0.5)), [-0.02, 0.04, 0], [0, 0.08, 0], 0.08),
    clip: "idle_stand",
  },
  wave: {
    base: both(WAVE_ARM, [0.02, -0.12, 0.06], [0, -0.06, 0], 0.55, 0, mirrorArm(REST_ARM)),
    clip: "wave",
    overlay(t, o) {
      const u = t % 7;
      const raise = envelope(u, 0, 0.95, 4.8, 5.8);
      const swing = envelope(u, 0.7, 1.3, 4.4, 4.9);
      blendArm(o.R, REST.R, WAVE_ARM, raise);
      o.R.wrist[2] += Math.sin(u * 7.2) * 0.5 * swing;
      o.R.elbow[2] += Math.sin(u * 7.2 + 0.6) * 0.08 * swing;
      o.head[1] = lerp(0.02, -0.14, raise);
      o.head[2] = lerp(0, 0.06, raise);
      o.squint = lerp(0.08, 0.55, raise);
    },
  },
  celebrate: {
    base: both(CELEBRATE_ARM, [-0.1, 0, 0], [-0.05, 0, 0], 1, 0),
    clip: "celebrate",
    overlay(t, o) {
      const u = t % 6.5;
      const up = envelope(u, 0, 0.7, 4.2, 5.2);
      const burst = envelope(u, 0.35, 0.8, 3.6, 4.4);
      blendArm(o.R, REST.R, CELEBRATE_ARM, up);
      blendArm(o.L, REST.L, mirrorArm(CELEBRATE_ARM), up);
      const hop = Math.abs(Math.sin(u * 5.2));
      o.lift = 0.1 * hop * burst;
      o.R.arm[2] += Math.sin(u * 10.4) * 0.1 * burst;
      o.L.arm[2] -= Math.sin(u * 10.4) * 0.1 * burst;
      o.torso[0] = lerp(0, -0.06, up) + hop * 0.04 * burst;
      o.head[0] = lerp(0.02, -0.12, up);
      o.squint = lerp(0.08, 1, up);
    },
  },
  thumbsUp: {
    base: both(THUMBS_ARM, [-0.02, 0.12, 0.04], [0, -0.1, 0], 0.8, 0, mirrorArm(REST_ARM)),
    clip: "thumbs_up",
    overlay(t, o) {
      o.R.wrist[0] += Math.sin(t * 1.4) * 0.05;
      o.R.arm[0] += Math.sin(t * 1.4) * 0.03;
    },
  },
  shrug: {
    base: both(SHRUG_ARM, [0.05, 0, 0.14], [0, 0, 0], 0.1),
    clip: "shrug",
    overlay(t, o) {
      const u = t % 6;
      const e = envelope(u, 0, 0.6, 2.7, 3.5);
      blendArm(o.R, REST.R, SHRUG_ARM, e);
      blendArm(o.L, REST.L, mirrorArm(SHRUG_ARM), e);
      o.head[2] = lerp(0, 0.14, e);
      o.head[0] = lerp(0.02, 0.07, e);
      o.torso[0] = lerp(0, 0.03, e);
    },
  },
  point: {
    base: both(POINT_ARM, [0, -0.2, 0], [0, 0.14, 0], 0.25, 0, mirrorArm(REST_ARM)),
    clip: "point_right",
    overlay(t, o) {
      o.R.hand.index += Math.sin(t * 2.2) * 0.04;
      o.R.arm[0] += Math.sin(t * 1.1) * 0.025;
    },
  },
};

/** Camera placements: azimuth and elevation in radians, distance in units. The character is about 2.5 tall. */
export interface AngleDef {
  az: number;
  el: number;
  dist: number;
}

export const ANGLES: Record<MascotAngle, AngleDef> = {
  front: { az: 0, el: 0.06, dist: 5.7 },
  threeQuarter: { az: 0.62, el: 0.1, dist: 5.7 },
  threeQuarterLeft: { az: -0.62, el: 0.1, dist: 5.7 },
  side: { az: Math.PI / 2, el: 0.06, dist: 5.7 },
  back: { az: Math.PI, el: 0.1, dist: 5.7 },
  low: { az: 0.32, el: -0.2, dist: 5.5 },
  high: { az: 0.4, el: 0.5, dist: 5.9 },
};
