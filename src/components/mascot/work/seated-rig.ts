import * as THREE from "three";
import { taperedCapsule } from "../geometry";
import type { MascotAssets } from "../mascot-assets";
import { SHOULDER } from "../mascot-assets";
import { pointChildLimb, pointLimb, solveTwoBone } from "./ik";
import type { Laptop } from "./laptop";
import type { Params } from "./states";

/** What the rig needs to know about the Claude orb. */
export interface OrbTarget {
  position: THREE.Vector3;
  radius: number;
}
import { applyHand, buildUpperBody, type Nodes } from "./upper-body";

export const PELVIS = new THREE.Vector3(0, 0.48, -0.05);
const THIGH = 0.58;
const SHIN = 0.4;
const ARM1 = 0.34;
const ARM2 = 0.31;
const FOOT_Z = 0.8;
const TORSO_RISE = 0.31; // torso centre above the hip pivot

const damp = THREE.MathUtils.damp;
const lerp = THREE.MathUtils.lerp;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const Y = new THREE.Vector3(0, 1, 0);

/** Finger poses: [thumb, index, middle, ring, pinky, spread]. */
const HAND = {
  relaxed: [0.55, 0.3, 0.36, 0.42, 0.5, 0.1],
  typing: [0.6, 0.5, 0.55, 0.62, 0.68, 0.08],
  thumbsUp: [0, 1, 1, 1, 1, 0],
  chin: [0.5, 0.55, 0.6, 0.66, 0.72, 0.1],
  point: [0.3, 0, 1, 1, 1, 0.12], // index out, the rest curled
};

interface Typist {
  next: number[];
  pulse: number[];
  curl: number[];
  gate: number;
}
const typist = (): Typist => ({ next: [0.1, 0.25, 0.4, 0.55], pulse: [0, 0, 0, 0], curl: [...HAND.relaxed], gate: 0 });

/**
 * The seated Papr mascot: the same torso, arms, hands and head as the standing character, plus bent legs
 * with planted feet. Arms and legs are solved with two-bone IK so hands meet the keyboard and shoes stay on
 * the floor however the body leans or the bean bag settles.
 */
export function createSeatedMascot(A: MascotAssets, ground: (x: number, z: number) => number) {
  const M = A.mats;
  const n: Nodes = {};
  const root = new THREE.Group();
  const pelvis = new THREE.Group();
  pelvis.position.copy(PELVIS);
  root.add(pelvis);
  const lean = new THREE.Group();
  pelvis.add(lean);
  const { torso, extra } = buildUpperBody(A, lean, n);
  torso.position.set(0, TORSO_RISE, 0);

  const thighGeo = taperedCapsule(0.136, 0.115, 0.6);
  const shinGeo = taperedCapsule(0.115, 0.1, 0.42);
  const kneeGeo = new THREE.SphereGeometry(1, 24, 18);
  const cuffGeo = new THREE.TorusGeometry(0.108, 0.03, 16, 32).rotateX(Math.PI / 2);
  extra.push(thighGeo, shinGeo, kneeGeo, cuffGeo);

  const mesh = (p: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos?: number[], scale?: number | number[]) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (typeof scale === "number") m.scale.setScalar(scale);
    else if (scale) m.scale.set(scale[0], scale[1], scale[2]);
    m.castShadow = m.receiveShadow = true;
    p.add(m);
    return m;
  };

  const ankles: Record<string, THREE.Vector3> = {};
  for (const s of [1, -1]) {
    const side = s === 1 ? "R" : "L";
    const hip = new THREE.Group();
    hip.position.set(s * 0.2, -0.02, 0);
    pelvis.add(hip);
    n[`hip${side}`] = hip;
    mesh(hip, thighGeo, M.trousers);
    const knee = new THREE.Group();
    knee.position.set(0, -THIGH, 0);
    hip.add(knee);
    n[`knee${side}`] = knee;
    mesh(knee, kneeGeo, M.trousers, undefined, 0.118);
    mesh(knee, shinGeo, M.trousers);
    mesh(knee, cuffGeo, M.trousers, [0, -0.33, 0]);
    const fx = s * 0.26;
    const fz = FOOT_Z;
    const fy = ground(fx, fz) - 0.02;
    ankles[side] = new THREE.Vector3(fx, fy + 0.2, fz - 0.04);

    // Shoes stand on the floor, toes turned out a touch, exactly as the standing mascot's do.
    const outer = new THREE.Group();
    outer.position.set(fx, fy, fz);
    outer.rotation.y = s * 0.16;
    root.add(outer);
    const foot = new THREE.Group();
    foot.scale.set(s, 1, 1);
    outer.add(foot);
    mesh(foot, A.sole, M.sole, [0, 0.04, 0.01]);
    mesh(foot, A.upper, M.upper, [0, 0.125, -0.01]);
    mesh(foot, A.toeCap, M.sole, [0, 0.088, 0.19]);
    A.laceY.forEach((l) => mesh(foot, A.lace, M.lace, [0, l.y + 0.125, l.z - 0.01]));
    mesh(foot, A.stripe, M.stripe, [A.stripeAt.pos.x, A.stripeAt.pos.y + 0.125, A.stripeAt.pos.z - 0.01]).quaternion.copy(A.stripeAt.quat);
  }

  // ---- animation state ----
  const eul = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const sims = { R: typist(), L: typist() };
  const gaze = { x: 0, y: 0, tx: 0, ty: 0, next: 1 };
  const blink = { next: 2.2, start: -10 };
  const drift = { x: 0, z: 0 };
  const ik = { elbow: new THREE.Vector3(), wrist: new THREE.Vector3() };
  const v = { key: new THREE.Vector3(), rest: new THREE.Vector3(), chin: new THREE.Vector3(), cheer: new THREE.Vector3(), tgt: new THREE.Vector3(), pole: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3() };
  const inv = new THREE.Matrix4();
  const twist = new THREE.Quaternion();
  const q1 = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const q3 = new THREE.Quaternion();
  const qId = new THREE.Quaternion();
  const orbT = new THREE.Vector3();
  const look = new THREE.Vector3();
  const w = { thumb: new THREE.Vector3(), point: new THREE.Vector3(), f: new THREE.Vector3(), t: new THREE.Vector3() };

  const turn = (o: THREE.Object3D, x: number, y: number, z: number, k: number) => {
    eul.set(x, y, z);
    quat.setFromEuler(eul);
    o.quaternion.slerp(quat, k);
  };

  function typeHand(side: "R" | "L", t: number, dt: number, activity: number, laptop: Laptop) {
    const s = sims[side];
    // Typing comes in bursts with natural pauses.
    const phase = side === "R" ? 0 : 1.7;
    const burst = clamp01(0.55 + 0.9 * Math.sin(t * 1.35 + phase) + 0.6 * Math.sin(t * 0.43 + phase * 2));
    s.gate = damp(s.gate, burst, 6, dt);
    const a = activity * s.gate;
    for (let i = 0; i < 4; i++) {
      s.pulse[i] = Math.max(0, s.pulse[i] - dt * 7);
      if (t > s.next[i]) {
        if (a > 0.2) {
          s.pulse[i] = 1;
          const row = 1 + Math.floor(Math.random() * 3);
          const col = (side === "R" ? [8, 9, 10, 11][i] : [5, 4, 3, 2][i]) + Math.floor(Math.random() * 3) - 1;
          laptop.press(laptop.keyAt(row, col));
        }
        s.next[i] = t + (0.12 + Math.random() * 0.3) / Math.max(a, 0.25);
      }
    }
    return a;
  }

  function update(t: number, dt0: number, p: Params, laptop: Laptop, pointer: { x: number; y: number }, modeT = 0, orb?: OrbTarget) {
    const dt = Math.min(dt0, 0.05);
    const breath = Math.sin(t * 1.7);

    // Slow posture drift: the small adjustments a person makes while sitting.
    drift.x = damp(drift.x, Math.sin(t * 0.21) * 0.014 + Math.sin(t * 0.53 + 1) * 0.008, 1.5, dt);
    drift.z = damp(drift.z, Math.sin(t * 0.17 + 2) * 0.018, 1.5, dt);

    pelvis.position.y = damp(pelvis.position.y, PELVIS.y - p.bag * 0.055, 6, dt);
    pelvis.position.z = damp(pelvis.position.z, PELVIS.z - p.bag * 0.04, 6, dt);
    lean.rotation.x = p.lean + breath * 0.007 + drift.x;
    lean.rotation.z = drift.z;
    lean.rotation.y = Math.sin(t * 0.3) * 0.02 + p.headYaw * 0.15;
    torso.scale.set(1 + breath * 0.004, 1 + breath * 0.007, 1 + breath * 0.004);

    // Gaze wanders across the screen in small, unhurried jumps.
    if (t > gaze.next) {
      gaze.tx = (Math.random() - 0.5) * 0.14;
      gaze.ty = (Math.random() - 0.5) * 0.09;
      gaze.next = t + 1.2 + Math.random() * 2.6;
    }
    gaze.x = damp(gaze.x, gaze.tx, 5, dt);
    gaze.y = damp(gaze.y, gaze.ty, 5, dt);
    const focus = 1 - Math.max(p.rCheer, p.rRest, p.lookOrb) * 0.5;
    // Two small nods, eased in by p.nod and timed from the start of the state.
    const nodBump = modeT > 0.35 && modeT < 1.75 ? 0.5 - 0.5 * Math.cos(((modeT - 0.35) / 0.7) * Math.PI * 2) : 0;
    const wantsOrb = orb !== undefined && (p.lookOrb > 0.001 || p.pointR > 0.001);
    let orbYaw = 0;
    let orbPitch = 0;
    if (wantsOrb) {
      // The orb in torso space (the torso has just been leaned and breathed this frame)
      lean.updateWorldMatrix(true, true);
      inv.copy(torso.matrixWorld).invert();
      orbT.copy(orb.position).applyMatrix4(inv);
      look.setFromMatrixPosition(n.head.matrixWorld).applyMatrix4(inv);
      look.subVectors(orbT, look);
      orbYaw = THREE.MathUtils.clamp(Math.atan2(look.x, look.z), -0.75, 0.75);
      orbPitch = THREE.MathUtils.clamp(-Math.atan2(look.y, Math.hypot(look.x, look.z)), -0.4, 0.3);
    }
    turn(
      n.head,
      p.headPitch + gaze.y * focus - pointer.y * 0.06 + p.lookOrb * orbPitch * 0.75 + p.nod * nodBump * 0.2,
      p.headYaw + gaze.x * focus + pointer.x * 0.1 + p.lookOrb * orbYaw * 0.8,
      p.headRoll + Math.sin(t * 0.5) * 0.02,
      1 - Math.exp(-dt * 7),
    );

    for (const side of ["R", "L"] as const) {
      const sh = n[`sh${side}`];
      sh.position.y = damp(sh.position.y, SHOULDER.y + p.shoulders + breath * 0.004 + Math.sin(t * 0.6 + (side === "R" ? 0 : 2)) * 0.003, 8, dt);
    }

    root.updateMatrixWorld(true);

    // Legs: knees solved from the moving hips to feet that never leave the floor.
    for (const side of ["R", "L"] as const) {
      const s = side === "R" ? 1 : -1;
      const hip = n[`hip${side}`];
      const knee = n[`knee${side}`];
      const ankle = v.a.copy(ankles[side]).sub(pelvis.position);
      v.pole.set(s * 0.15, 1, 0.3);
      solveTwoBone(hip.position, ankle, THIGH, SHIN, v.pole, ik.elbow, ik.wrist);
      pointLimb(hip.quaternion, hip.position, ik.elbow);
      pointChildLimb(knee.quaternion, hip.quaternion, ik.elbow, ik.wrist);
    }

    // Arms
    torso.updateWorldMatrix(true, false);
    inv.copy(torso.matrixWorld).invert();
    n.chin.updateWorldMatrix(true, false);
    for (const side of ["R", "L"] as const) {
      const s = side === "R" ? 1 : -1;
      const sim = sims[side];
      const typeAmt = side === "R" ? p.typeR : p.typeL;
      const a = typeHand(side, t, dt, typeAmt, laptop);
      const bob = (sim.pulse[0] + sim.pulse[1] + sim.pulse[2] + sim.pulse[3]) * 0.006;
      const sway = Math.sin(t * 2.3 + s) * 0.004 * a;
      const wRest = side === "R" ? p.rRest : p.lRest;
      const wChin = side === "R" ? p.rChin : 0;
      const wCheer = side === "R" ? p.rCheer : 0;

      laptop.deckPoint(s * 0.2 + sway, -0.2, 0.03 + bob + Math.max(0, 1 - typeAmt) * 0.025, v.key);
      v.key.applyMatrix4(inv);
      v.rest.set(s * 0.58, 0.56, 0.12).applyMatrix4(inv); // on the bean bag beside the hips
      v.chin.setFromMatrixPosition(n.chin.matrixWorld).applyMatrix4(inv);
      v.cheer.set(s * 0.74, 0.58 + Math.sin(t * 5) * 0.012, 0.5);

      const wPoint = side === "R" && wantsOrb ? p.pointR : 0;
      const wThumb = side === "R" ? p.thumbR : 0;
      w.thumb.set(0.6, 0.3, 0.4);
      if (wPoint > 0.001) {
        // Reach toward the orb, stopping short so the fingertip keeps a gap from it.
        const sh0 = n.shR.position;
        w.f.subVectors(orbT, sh0);
        const dist = w.f.length();
        w.f.divideScalar(dist || 1);
        w.point.copy(sh0).addScaledVector(w.f, THREE.MathUtils.clamp(dist - (orb?.radius ?? 0.16) - 0.1 - 0.4, 0.4, 0.6));
      } else w.point.copy(v.key);

      v.tgt.copy(v.key).lerp(v.rest, wRest).lerp(v.chin, wChin).lerp(v.cheer, wCheer).lerp(w.thumb, wThumb).lerp(w.point, wPoint);
      v.pole.set(s * 0.6, -1, -0.45).lerp(v.a.set(s * 0.9, -1, -0.15), wChin).lerp(v.b.set(s * 0.85, -0.55, -0.3), wCheer).lerp(v.c.set(s * 0.55, -1, -0.35), Math.max(wPoint, wThumb));

      const sh = n[`sh${side}`];
      solveTwoBone(sh.position, v.tgt, ARM1, ARM2, v.pole, ik.elbow, ik.wrist);
      pointLimb(n[`arm${side}`].quaternion, sh.position, ik.elbow);
      pointChildLimb(n[`elbow${side}`].quaternion, n[`arm${side}`].quaternion, ik.elbow, ik.wrist);
      // Palm turns down for typing and rests a little open otherwise.
      const pron = lerp(0.2, 0.95, Math.max(typeAmt, 0.0)) * (1 - wCheer) * (1 - wChin * 0.5) * (1 - wPoint * 0.5) * (1 - wThumb * 0.7);
      twist.setFromAxisAngle(Y, s * (Math.PI / 2) * pron);
      if (wPoint > 0.001) {
        // Turn the hand so the pointing finger lines up with the orb, not just with the forearm.
        q1.copy(n.armR.quaternion).multiply(n.elbowR.quaternion); // forearm frame in torso space
        w.f.subVectors(ik.wrist, ik.elbow).normalize();
        w.t.subVectors(orbT, ik.wrist).normalize();
        q2.setFromUnitVectors(w.f, w.t);
        q2.slerp(qId, 1 - wPoint * 0.9);
        q3.copy(q1).invert();
        q2.premultiply(q3).multiply(q1); // into the forearm's own frame
        twist.premultiply(q2);
      }
      n[`wrist${side}`].quaternion.slerp(twist, 1 - Math.exp(-dt * 8));

      // Fingers: hover over the keys while typing, curl into a thumbs-up to celebrate, tuck under the chin.
      const target = sim.curl;
      for (let i = 0; i < 6; i++) {
        let base = lerp(HAND.relaxed[i], HAND.typing[i], clamp01(typeAmt));
        base = lerp(base, HAND.thumbsUp[i], Math.max(wCheer, wThumb));
        base = lerp(base, HAND.chin[i], wChin);
        base = lerp(base, HAND.point[i], wPoint);
        if (i >= 1 && i <= 4) base += sim.pulse[i - 1] * 0.32 * clamp01(a * 2);
        target[i] = damp(target[i], base, 16, dt);
      }
      applyHand(n, side, target);
    }

    // Blink, with the occasional double blink; the happy squint narrows the eyes.
    let open = 1;
    if (t > blink.next) {
      blink.start = t;
      blink.next = t + 2.2 + Math.random() * 3.6;
    }
    const k = (t - blink.start) / 0.16;
    if (k >= 0 && k < 1) open = 1 - Math.sin(k * Math.PI) * 0.92;
    n.eyes.scale.y = damp(n.eyes.scale.y, Math.min(open, 1 - p.squint * 0.55), 22, dt);

  }

  return {
    object: root,
    nodes: n,
    update,
    dispose() {
      extra.forEach((g) => g.dispose());
    },
  };
}
