import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addMicroBump } from "../materials";

/**
 * A procedural bean bag: a plump, slightly lopsided body with a sunken seat, a raised back, a low front
 * lip, radial folds around the seat, and piped seams with stitching. A second set of vertex positions
 * (a morph target) holds the "settled" shape, so the bag visibly compresses under the mascot's weight.
 */

const EQ = 0.34; // height of the widest part
const TOP = 0.74; // dome height before the seat is pressed in

const sstep = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const sp = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

/** Maps a direction on the unit sphere to a point on the bag. `s` is 0 at rest and 1 fully settled. */
function shape(d: THREE.Vector3, s: number, out: THREE.Vector3) {
  const { x: dx, y: dy, z: dz } = d;
  const az = Math.atan2(dz, dx);
  // Plan shape: squarish and a little lopsided, never a perfect circle.
  const rx = 1.42 * (1 + 0.05 * Math.sin(az * 2 + 0.7) + 0.035 * Math.sin(az * 3 - 1.1));
  const rz = 1.3 * (1 + 0.05 * Math.cos(az * 2 - 0.4) + 0.025 * Math.sin(az * 4 + 0.3));
  const bulge = 1 + 0.07 * (1 - dy * dy);
  let x = rx * sp(dx, 0.84) * bulge * (1 + 0.04 * s * (1 - Math.abs(dy)));
  let z = rz * sp(dz, 0.84) * bulge * (1 + 0.04 * s * (1 - Math.abs(dy)));
  let y: number;
  const top = dy >= 0 ? 1 : 0;

  if (dy >= 0) {
    const back = 1 + 0.55 * sstep(-0.12, -0.7, dz); // raised backrest
    const front = 1 - 0.86 * sstep(0.1, 0.55, dz); // low front lip
    y = EQ + dy * (TOP * back * front - EQ);
    y = Math.max(y, EQ * 0.5 + dy * 0.1);
  } else {
    y = EQ + dy * EQ;
    const wide = 1 + 0.05 * dy * dy;
    x *= wide;
    z *= wide;
  }

  // Seat pressed in by the mascot's weight, with a plump rim around it.
  const wTop = top * Math.min(1, dy * 5);
  const sx = 0.62 + 0.14 * s;
  const sz = 0.7 + 0.12 * s;
  const r2 = (x / sx) ** 2 + ((z + 0.12) / sz) ** 2;
  y -= (0.4 + 0.06 * s) * Math.exp(-r2 * 1.05) * wTop;
  const r = Math.sqrt(r2);
  y += (0.05 + 0.04 * s) * Math.exp(-((r - 1.4) ** 2) / 0.32) * wTop;

  // Radial folds around the seat, and soft creases down the sides.
  const fold = (0.02 + 0.016 * s) * Math.sin(az * 9 + r * 4.3 + 1.7 * Math.sin(az * 3)) * sstep(0.55, 1.1, r) * (1 - sstep(1.9, 2.6, r)) * wTop;
  const side = 0.013 * Math.sin(az * 5 + dy * 8 + 2 * Math.sin(az * 2)) * (1 - Math.abs(dy)) * (0.6 + 0.4 * s);
  const push = fold + side;
  out.set(x + dx * push, y + dy * push, z + dz * push - 0.14);
  return out;
}

export function createBeanBag(quality: "high" | "low" = "high") {
  const seg = quality === "high" ? [128, 88] : [88, 60];
  const base = new THREE.SphereGeometry(1, seg[0], seg[1]);
  base.deleteAttribute("normal");
  base.deleteAttribute("uv");
  const geo = mergeVertices(base, 1e-5);
  base.dispose();

  const src = geo.attributes.position as THREE.BufferAttribute;
  const n = src.count;
  const dirs = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(src, i).normalize();
    dirs.set([v.x, v.y, v.z], i * 3);
  }

  const build = (s: number) => {
    const out = new Float32Array(n * 3);
    const d = new THREE.Vector3();
    const p = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      d.set(dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]);
      shape(d, s, p);
      p.y = Math.max(p.y, 0);
      out.set([p.x, p.y, p.z], i * 3);
    }
    return out;
  };
  const rest = build(0);
  const settled = build(1);

  const normalsOf = (positions: Float32Array) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setIndex(geo.index!.clone());
    g.computeVertexNormals();
    const nrm = (g.attributes.normal as THREE.BufferAttribute).array as Float32Array;
    g.dispose();
    return nrm;
  };
  geo.setAttribute("position", new THREE.BufferAttribute(rest, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normalsOf(rest), 3));
  geo.morphAttributes.position = [new THREE.BufferAttribute(settled, 3)];
  geo.morphAttributes.normal = [new THREE.BufferAttribute(normalsOf(settled), 3)];
  geo.morphTargetsRelative = false;

  // Baked ambient occlusion: darker in the seat, in the folds near the floor, and under the belly.
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = rest[i * 3], y = rest[i * 3 + 1], z = rest[i * 3 + 2];
    const r2 = (x / 0.62) ** 2 + ((z + 0.02) / 0.7) ** 2;
    const seat = Math.exp(-r2 * 0.9) * (y > 0.2 ? 1 : 0);
    const floor = 1 - sstep(0, 0.28, y);
    const ao = 1 - 0.3 * seat - 0.42 * floor;
    colors.set([ao, ao, ao], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const fabric = new THREE.MeshPhysicalMaterial({
    color: "#b4b0aa",
    roughness: 0.94,
    sheen: 1,
    sheenColor: new THREE.Color("#efe9df"),
    sheenRoughness: 0.5,
    vertexColors: true,
    envMapIntensity: 0.65,
  });
  addMicroBump(fabric, 26, 0.0032);

  const body = new THREE.Mesh(geo, fabric);
  body.castShadow = true;
  body.receiveShadow = true;
  body.updateMorphTargets();

  // Piped seams with stitching, following the surface.
  const dispose: (() => void)[] = [];
  const seamMat = new THREE.MeshPhysicalMaterial({ color: "#9a968f", roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color("#ddd6ca"), envMapIntensity: 0.5 });
  const threadMat = new THREE.MeshStandardMaterial({ color: "#e8e1d3", roughness: 0.8 });
  const seams = new THREE.Group();
  const tmp = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const curves: THREE.Vector3[][] = [];
  const ring = (dyLevel: number, from = 0, to = Math.PI * 2) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 140; i++) {
      const a = from + (i / 140) * (to - from);
      const rr = Math.sqrt(1 - dyLevel * dyLevel);
      const d = new THREE.Vector3(rr * Math.cos(a), dyLevel, rr * Math.sin(a));
      shape(d, 0.3, tmp);
      nrm.copy(d);
      pts.push(tmp.clone().addScaledVector(nrm, 0.012));
    }
    return pts;
  };
  curves.push(ring(0.1)); // piping around the widest part
  curves.push(ring(0.58, Math.PI * 1.08, Math.PI * 1.92)); // arc across the backrest
  const meridian = (az: number, from: number, to: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 80; i++) {
      const dy = from + (i / 80) * (to - from);
      const rr = Math.sqrt(1 - dy * dy);
      const d = new THREE.Vector3(rr * Math.cos(az), dy, rr * Math.sin(az));
      shape(d, 0.3, tmp);
      pts.push(tmp.clone().addScaledVector(d, 0.012));
    }
    return pts;
  };
  curves.push(meridian(Math.PI * 0.5 + Math.PI, 0.1, 0.8)); // up the back (towards -z)
  curves.push(meridian(Math.PI * 1.22, 0.1, 0.55));
  curves.push(meridian(Math.PI * 1.78, 0.1, 0.55));

  const stitchGeo = new THREE.BoxGeometry(0.05, 0.004, 0.009);
  let stitchCount = 0;
  curves.forEach((pts) => (stitchCount += Math.floor(new THREE.CatmullRomCurve3(pts).getLength() / 0.07)));
  const stitches = new THREE.InstancedMesh(stitchGeo, threadMat, stitchCount);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  let si = 0;
  for (const pts of curves) {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.014, 8, false), seamMat);
    tube.castShadow = true;
    tube.receiveShadow = true;
    seams.add(tube);
    dispose.push(() => tube.geometry.dispose());
    const count = Math.floor(curve.getLength() / 0.07);
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      const p = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const up = p.clone().sub(new THREE.Vector3(0, 0.3, -0.14)).normalize();
      const side = new THREE.Vector3().crossVectors(tan, up).normalize();
      const basis = new THREE.Matrix4().makeBasis(tan, up, side);
      q.setFromRotationMatrix(basis);
      // Two short stitches either side of the piping, slightly angled.
      for (const off of [-0.026, 0.026]) {
        if (si >= stitchCount) break;
        m4.compose(p.clone().addScaledVector(side, off).addScaledVector(up, 0.003), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), off > 0 ? 0.4 : -0.4)), new THREE.Vector3(0.45, 1, 1));
        stitches.setMatrixAt(si++, m4);
      }
    }
  }
  stitches.count = si;
  stitches.instanceMatrix.needsUpdate = true;
  seams.add(stitches);

  const object = new THREE.Group();
  object.add(body, seams);

  const ray = new THREE.Raycaster();
  const down = new THREE.Vector3(0, -1, 0);
  /** Height of the bag's surface at (x, z), measured at a given settle amount. */
  const surfaceY = (x: number, z: number, settle = 0.35) => {
    body.morphTargetInfluences![0] = settle;
    body.updateMatrixWorld(true);
    ray.set(new THREE.Vector3(x, 4, z), down);
    const hit = ray.intersectObject(body, false)[0];
    return hit ? hit.point.y : 0;
  };

  return {
    object,
    surfaceY,
    /** 0 at rest, 1 fully compressed. */
    setSettle(v: number) {
      body.morphTargetInfluences![0] = v;
    },
    dispose() {
      geo.dispose();
      fabric.dispose();
      seamMat.dispose();
      threadMat.dispose();
      stitchGeo.dispose();
      stitches.dispose();
      dispose.forEach((f) => f());
    },
  };
}
