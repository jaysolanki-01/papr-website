import * as THREE from "three";
import type { MascotAssets } from "../mascot-assets";
import { FINGERS, HEAD_CENTER_Y, HEAD_PIVOT_Y, SHOULDER } from "../mascot-assets";
import { REST } from "../poses";

export type Nodes = Record<string, THREE.Object3D>;

interface Opt {
  pos?: ArrayLike<number>;
  quat?: THREE.Quaternion;
  scale?: number | [number, number, number];
}

/**
 * Builds the mascot's torso, arms, hands and head from the shared assets: the same parts the standing
 * mascot uses, so the identity is identical. Returns the torso group (origin at the torso's centre).
 */
export function buildUpperBody(A: MascotAssets, parent: THREE.Object3D, n: Nodes) {
  const M = A.mats;
  const add = (p: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, o: Opt = {}) => {
    const m = new THREE.Mesh(geo, mat);
    if (o.pos) m.position.set(o.pos[0], o.pos[1], o.pos[2]);
    if (o.quat) m.quaternion.copy(o.quat);
    if (o.scale !== undefined) if (typeof o.scale === "number") m.scale.setScalar(o.scale);
      else m.scale.set(...o.scale);
    m.castShadow = true;
    m.receiveShadow = true;
    p.add(m);
    return m;
  };
  const grp = (p: THREE.Object3D, name: string | null, pos?: ArrayLike<number>, scale?: number | [number, number, number]) => {
    const g = new THREE.Group();
    if (pos) g.position.set(pos[0], pos[1], pos[2]);
    if (scale !== undefined) if (typeof scale === "number") g.scale.setScalar(scale);
      else g.scale.set(...scale);
    if (name) n[name] = g;
    p.add(g);
    return g;
  };

  const extra: THREE.BufferGeometry[] = [];
  const torso = grp(parent, "torso");
  add(torso, A.torso, M.hoodie);
  add(torso, A.pocket, M.hoodie, { pos: A.pocketAt.position, quat: A.pocketAt.quaternion });
  add(torso, A.collar, M.hoodie, { pos: [0, 0.41, -0.02], scale: [1, 1, 0.9] });
  add(torso, A.hoodBack, M.hoodie, { pos: [0, 0.4, -0.18] });
  add(torso, A.neck, M.skin, { pos: [0, 0.5, 0] });

  const chest = grp(torso, null, A.chest.position);
  chest.quaternion.copy(A.chest.quaternion);
  const logo = grp(chest, null, [-0.02, 0, 0], 0.25);
  logo.rotation.z = -0.05;
  add(logo, A.mark.red, M.red);
  add(logo, A.mark.white, M.white);

  const capsule = new THREE.CapsuleGeometry(0.012, 0.13, 6, 12);
  const aglet = new THREE.CylinderGeometry(0.017, 0.017, 0.04, 14);
  extra.push(capsule, aglet);
  for (const d of [A.stringL, A.stringR]) {
    const g = grp(torso, null, d.position);
    g.quaternion.copy(d.quaternion);
    add(g, capsule, M.lace, { pos: [0, -0.07, 0] });
    add(g, aglet, M.white, { pos: [0, -0.16, 0] });
  }

  for (const side of ["R", "L"] as const) {
    const s = side === "R" ? 1 : -1;
    const sh = grp(torso, `sh${side}`, [s * SHOULDER.x, SHOULDER.y + REST[side].shoulder, 0]);
    add(sh, A.joint, M.hoodie, { scale: 0.121 });
    const arm = grp(sh, `arm${side}`);
    add(arm, A.upperArm, M.hoodie);
    const elbow = grp(arm, `elbow${side}`, [0, -0.34, 0]);
    add(elbow, A.joint, M.hoodie, { scale: 0.108 });
    add(elbow, A.foreArm, M.hoodie);
    add(elbow, A.cuff, M.hoodie, { pos: [0, -0.285, 0] });
    const wrist = grp(elbow, `wrist${side}`, [0, -0.31, 0]);
    const hand = grp(wrist, `hand${side}`, undefined, 1.5);
    add(hand, A.palm, M.skin, { pos: [0, -0.05, 0] });
    const th = grp(hand, `th${side}`, [side === "R" ? -0.03 : 0.03, -0.02, 0.05]);
    add(th, A.thumbA, M.skin);
    add(grp(th, `thb${side}`, [0, -0.052, 0]), A.thumbB, M.skin);
    FINGERS.forEach((f, i) => {
      const fg = grp(hand, `f${side}${i}`, [0, -0.105, f.z]);
      add(fg, A.fingerSeg[i].a, M.skin);
      add(grp(fg, `fb${side}${i}`, [0, -(f.a - 0.008), 0]), A.fingerSeg[i].b, M.skin);
    });
  }

  const head = grp(torso, "head", [0, HEAD_PIVOT_Y, 0]);
  const hc = grp(head, "headCenter", [0, HEAD_CENTER_Y, 0]);
  add(hc, A.head, M.skin);
  const eyes = grp(hc, "eyes");
  for (const e of [A.eyeL, A.eyeR]) add(eyes, A.eyeGeo, M.eye, { pos: e.position, quat: e.quaternion, scale: [0.063, 0.092, 0.034] });
  add(hc, A.band, M.shell, { scale: [1, 1, 1.75] });
  add(hc, A.bandPad, M.cushion, { scale: [1, 1, 1.5] });
  for (const s of [1, -1]) {
    const cup = grp(hc, null, undefined, [s, 1, 1]);
    add(cup, A.cushion, M.cushion, { pos: [0.535, -0.03, 0], scale: [0.85, 1, 1] });
    add(cup, A.shell, M.shell, { pos: [0.64, -0.03, 0] });
    add(cup, A.plate, M.hinge, { pos: [0.71, -0.03, 0] });
    const mark = grp(cup, null, [0.727, -0.03, 0], 0.1);
    mark.rotation.y = Math.PI / 2;
    add(mark, A.mark.red, M.red);
    add(mark, A.mark.white, M.white);
    add(cup, A.hinge, M.hinge, { pos: [0.64, 0.19, 0], scale: [1, 1.1, 1.45] });
  }
  // Where the right hand rests when the mascot is thinking: just below and in front of the chin.
  grp(hc, "chin", [0.16, -0.5, 0.34]);

  return { torso, extra };
}

/** Finger and thumb curl for one hand. c = [thumb, index, middle, ring, pinky, spread]. */
export function applyHand(n: Nodes, side: "R" | "L", c: ArrayLike<number>) {
  const s = side === "R" ? 1 : -1;
  n[`th${side}`].rotation.set(THREE.MathUtils.lerp(-1.4, -0.3, c[0]), 0, -s * c[0] * 0.5);
  n[`thb${side}`].rotation.set(0, 0, -s * c[0] * 0.9);
  for (let i = 0; i < 4; i++) {
    n[`f${side}${i}`].rotation.set((1.5 - i) * c[5] * 0.22, 0, -s * c[i + 1] * 1.35);
    n[`fb${side}${i}`].rotation.set(0, 0, -s * c[i + 1] * 1.45);
  }
}
