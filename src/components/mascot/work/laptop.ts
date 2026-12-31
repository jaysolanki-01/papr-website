import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { planeMark } from "../geometry";
import { SCREEN_H, SCREEN_W, drawDashboard } from "./dashboard";
import type { WorkState } from "./states";

/** Key layout: columns per row. Space bar is separate. */
const ROWS = [14, 14, 14, 13, 12];
const PITCH = 0.047;
const KEY = 0.041;

export const LAPTOP = { w: 0.86, d: 0.58, t: 0.035, lidH: 0.5 };

export function createLaptop() {
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const g = <T extends THREE.BufferGeometry>(x: T) => (geos.push(x), x);
  const m = <T extends THREE.Material>(x: T) => (mats.push(x), x);

  const alu = m(new THREE.MeshPhysicalMaterial({ color: "#5a5d68", metalness: 0.9, roughness: 0.34, clearcoat: 0.2, clearcoatRoughness: 0.4, envMapIntensity: 1.1 }));
  const keyMat = m(new THREE.MeshPhysicalMaterial({ color: "#1a1b20", roughness: 0.55, envMapIntensity: 0.5 }));
  const trackMat = m(new THREE.MeshPhysicalMaterial({ color: "#6a6d79", metalness: 0.85, roughness: 0.3, envMapIntensity: 1 }));
  const dark = m(new THREE.MeshPhysicalMaterial({ color: "#0b0b0e", roughness: 0.4, envMapIntensity: 0.6 }));

  // Base and keyboard deck
  const base = new THREE.Mesh(g(new RoundedBoxGeometry(LAPTOP.w, LAPTOP.t, LAPTOP.d, 5, 0.014)), alu);
  base.castShadow = base.receiveShadow = true;
  group.add(base);
  const well = new THREE.Mesh(g(new RoundedBoxGeometry(0.74, 0.006, 0.31, 3, 0.003)), dark);
  well.position.set(0, LAPTOP.t / 2 - 0.001, 0.115);
  group.add(well);

  // Keys, instanced so the whole keyboard is one draw call
  const count = ROWS.reduce((a, b) => a + b, 0);
  const keys = new THREE.InstancedMesh(g(new RoundedBoxGeometry(KEY, 0.012, KEY, 2, 0.004)), keyMat, count);
  keys.castShadow = true;
  const keyPos: THREE.Vector3[] = [];
  const rowStart: number[] = [];
  let idx = 0;
  ROWS.forEach((cols, r) => {
    rowStart.push(idx);
    const z = 0.235 - r * PITCH;
    for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * PITCH;
      keyPos.push(new THREE.Vector3(x, LAPTOP.t / 2 + 0.006, z));
      idx++;
    }
  });
  const space = new THREE.Mesh(g(new RoundedBoxGeometry(0.28, 0.012, KEY, 2, 0.004)), keyMat);
  space.position.set(0, LAPTOP.t / 2 + 0.006, 0.235 - ROWS.length * PITCH);
  group.add(space);
  const depth = new Float32Array(count);
  const dummy = new THREE.Object3D();
  keyPos.forEach((p, i) => {
    dummy.position.copy(p);
    dummy.updateMatrix();
    keys.setMatrixAt(i, dummy.matrix);
  });
  group.add(keys);

  const track = new THREE.Mesh(g(new RoundedBoxGeometry(0.26, 0.004, 0.16, 3, 0.002)), trackMat);
  track.position.set(0, LAPTOP.t / 2 + 0.0005, -0.16);
  group.add(track);

  // Hinge and lid
  const hingeZ = LAPTOP.d / 2 + 0.006;
  const hinge = new THREE.Mesh(g(new THREE.CylinderGeometry(0.014, 0.014, 0.7, 20).rotateZ(Math.PI / 2)), dark);
  hinge.position.set(0, LAPTOP.t / 2, hingeZ - 0.012);
  group.add(hinge);

  const lid = new THREE.Group();
  lid.position.set(0, LAPTOP.t / 2, hingeZ);
  lid.rotation.x = 0.42; // open a little past upright
  group.add(lid);
  const shell = new THREE.Mesh(g(new RoundedBoxGeometry(LAPTOP.w, LAPTOP.lidH, 0.016, 4, 0.01)), alu);
  shell.position.set(0, LAPTOP.lidH / 2 + 0.004, 0);
  shell.castShadow = shell.receiveShadow = true;
  lid.add(shell);

  const bezel = new THREE.Mesh(g(new THREE.PlaneGeometry(LAPTOP.w - 0.03, LAPTOP.lidH - 0.03)), dark);
  bezel.position.set(0, LAPTOP.lidH / 2 + 0.004, -0.00855);
  bezel.rotation.y = Math.PI;
  lid.add(bezel);

  const canvas = document.createElement("canvas");
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const screenMat = m(new THREE.MeshBasicMaterial({ map: tex, toneMapped: true }));
  screenMat.color.setScalar(0.82); // keep the glow gentle, never blown out
  const sw = LAPTOP.w - 0.07;
  const screen = new THREE.Mesh(g(new THREE.PlaneGeometry(sw, sw * (SCREEN_H / SCREEN_W))), screenMat);
  screen.position.set(0, LAPTOP.lidH / 2 + 0.004, -0.0087);
  screen.rotation.y = Math.PI;
  lid.add(screen);

  // Papr mark on the back of the lid, in polished metal
  const mark = planeMark(0.03);
  geos.push(mark.red, mark.white);
  const chrome = m(new THREE.MeshPhysicalMaterial({ color: "#d7d9e0", metalness: 1, roughness: 0.18, envMapIntensity: 1.4 }));
  const markG = new THREE.Group();
  markG.position.set(0, LAPTOP.lidH / 2 + 0.004, 0.0085);
  markG.scale.setScalar(0.11);
  const a = new THREE.Mesh(mark.red, chrome);
  const b = new THREE.Mesh(mark.white, chrome);
  markG.add(a, b);
  lid.add(markG);

  const screenAnchor = new THREE.Object3D();
  screenAnchor.position.set(0, LAPTOP.lidH * 0.55, -0.12);
  lid.add(screenAnchor);

  // Rubber feet keep the base visibly seated
  const foot = g(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 14));
  const rubber = m(new THREE.MeshStandardMaterial({ color: "#16161a", roughness: 0.9 }));
  for (const [x, z] of [[-0.36, -0.24], [0.36, -0.24], [-0.36, 0.24], [0.36, 0.24]]) {
    const f = new THREE.Mesh(foot, rubber);
    f.position.set(x, -LAPTOP.t / 2 - 0.002, z);
    group.add(f);
  }

  let lastDraw = -1;
  const active = new Set<number>();

  return {
    object: group,
    /** World position of the screen's centre, for the soft glow it casts on the mascot. */
    screenAnchor,
    /** A point on the deck in laptop space (x across, z away from the user). */
    deckPoint(x: number, z: number, lift = 0, out = new THREE.Vector3()) {
      return group.localToWorld(out.set(x, LAPTOP.t / 2 + 0.012 + lift, z));
    },
    keyCount: count,
    keyAt(row: number, col: number) {
      const r = THREE.MathUtils.clamp(row, 0, ROWS.length - 1);
      return rowStart[r] + THREE.MathUtils.clamp(col, 0, ROWS[r] - 1);
    },
    press(i: number) {
      depth[i] = 1;
      active.add(i);
    },
    update(dt: number, time: number, mode: WorkState, modeT: number) {
      // Key travel
      if (active.size) {
        for (const i of active) {
          depth[i] = Math.max(0, depth[i] - dt * 9);
          dummy.position.copy(keyPos[i]);
          dummy.position.y -= depth[i] * 0.007;
          dummy.updateMatrix();
          keys.setMatrixAt(i, dummy.matrix);
          if (depth[i] === 0) active.delete(i);
        }
        keys.instanceMatrix.needsUpdate = true;
      }
      // The screen redraws a few times a second: enough for the caret, ellipsis and toast.
      if (time - lastDraw > 0.1) {
        lastDraw = time;
        drawDashboard(ctx, time, mode, modeT);
        tex.needsUpdate = true;
      }
    },
    dispose() {
      geos.forEach((x) => x.dispose());
      mats.forEach((x) => x.dispose());
      keys.dispose();
      tex.dispose();
    },
  };
}

export type Laptop = ReturnType<typeof createLaptop>;
