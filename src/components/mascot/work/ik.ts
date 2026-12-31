import * as THREE from "three";

const u = new THREE.Vector3();
const w = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);

/**
 * Two-bone IK. Finds the middle joint (elbow or knee) for a chain of lengths l1 and l2 that reaches
 * toward `target` from `root`, bending toward `pole`. `outTarget` receives the reachable end point.
 */
export function solveTwoBone(root: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3, outMid: THREE.Vector3, outTarget: THREE.Vector3) {
  u.subVectors(target, root);
  let d = u.length();
  const max = (l1 + l2) * 0.996;
  const min = Math.abs(l1 - l2) + 0.03;
  d = THREE.MathUtils.clamp(d, min, max);
  u.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(l1 * l1 - a * a, 0));
  w.copy(pole).addScaledVector(u, -pole.dot(u));
  if (w.lengthSq() < 1e-6) w.set(0, 1, 0).addScaledVector(u, -u.y);
  w.normalize();
  outMid.copy(root).addScaledVector(u, a).addScaledVector(w, h);
  outTarget.copy(root).addScaledVector(u, d);
}

const qA = new THREE.Quaternion();
const dir = new THREE.Vector3();

/** Orients a joint whose limb hangs along -y so that it points from `from` to `to` (parent space). */
export function pointLimb(out: THREE.Quaternion, from: THREE.Vector3, to: THREE.Vector3) {
  dir.subVectors(to, from).normalize();
  return out.setFromUnitVectors(DOWN, dir);
}

/** Orients a child joint (elbow, knee) so its limb points along `to - from`, given the parent's orientation. */
export function pointChildLimb(out: THREE.Quaternion, parentQ: THREE.Quaternion, from: THREE.Vector3, to: THREE.Vector3) {
  pointLimb(qA, from, to);
  return out.copy(parentQ).invert().multiply(qA);
}
