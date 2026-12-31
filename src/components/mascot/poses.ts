/** Pose and camera presets for the Papr mascot. Angles are in radians. */

export type MascotPose = "relaxed" | "wave" | "celebrate" | "thumbsUp" | "shrug" | "point";

export type MascotAngle = "front" | "threeQuarter" | "threeQuarterLeft" | "side" | "back" | "low" | "high";

export interface PoseConfig {
  /** Shoulder rotation [x, z] for each arm. Positive x swings the arm forward. */
  armL: [number, number];
  armR: [number, number];
  /** Head tilt on z and turn on y. */
  head: [number, number];
  /** Body lift (jumping) and lean. */
  lift: number;
  lean: number;
  /** Eye shape: 0 open, 1 happy squint. */
  squint: number;
  /** Clip name to play when a rigged .glb is supplied. */
  clip: string;
}

export const POSES: Record<MascotPose, PoseConfig> = {
  relaxed: { armL: [0.1, 0.15], armR: [0.1, -0.15], head: [0.05, 0], lift: 0, lean: 0, squint: 0, clip: "idle_stand" },
  wave: { armL: [0.1, 0.15], armR: [0, -2.5], head: [0.1, -0.15], lift: 0, lean: 0, squint: 0.6, clip: "wave" },
  celebrate: { armL: [0, 2.7], armR: [0, -2.7], head: [-0.08, 0], lift: 0.12, lean: -0.05, squint: 1, clip: "celebrate" },
  thumbsUp: { armL: [0.1, 0.15], armR: [-1.2, -0.4], head: [0.05, 0.1], lift: 0, lean: 0, squint: 0.7, clip: "thumbs_up" },
  shrug: { armL: [0, 1.1], armR: [0, -1.1], head: [0.2, 0], lift: 0, lean: 0, squint: 0, clip: "shrug" },
  point: { armL: [0.1, 0.15], armR: [-1.5, -0.9], head: [0, -0.3], lift: 0, lean: 0.03, squint: 0.2, clip: "point_right" },
};

/** Camera positions around a character about 1.8 units tall, looking at its middle. */
export const ANGLES: Record<MascotAngle, [number, number, number]> = {
  front: [0, 0.9, 5.2],
  threeQuarter: [3.2, 1.1, 4.2],
  threeQuarterLeft: [-3.2, 1.1, 4.2],
  side: [5.2, 0.9, 0],
  back: [0, 1, -5.2],
  low: [1.6, -0.1, 4.6],
  high: [2, 3.4, 4.2],
};
