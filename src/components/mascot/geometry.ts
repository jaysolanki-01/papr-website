import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const sp = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

interface SuperOpts {
  rx: number;
  ry: number;
  rz: number;
  /** Squareness exponents: 1 is an ellipsoid, lower is boxier. */
  eLat?: number;
  eLon?: number;
  seg?: number;
  deform?: (v: THREE.Vector3) => void;
}

/** Smooth, closed superellipsoid: a soft rounded box whose corners and silhouette can be tuned and deformed. */
export function superEllipsoid({ rx, ry, rz, eLat = 0.5, eLon = 0.5, seg = 48, deform }: SuperOpts) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const lat = Math.asin(THREE.MathUtils.clamp(v.y, -1, 1));
    const lon = Math.atan2(v.z, v.x);
    const cl = sp(Math.cos(lat), eLat);
    v.set(rx * cl * sp(Math.cos(lon), eLon), ry * sp(Math.sin(lat), eLat), rz * cl * sp(Math.sin(lon), eLon));
    deform?.(v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  const merged = mergeVertices(g, 1e-5); // welds the seam so normals stay smooth
  g.dispose();
  merged.computeVertexNormals();
  return merged;
}

/** Capsule that tapers from r0 (top, at y=0) to r1 (bottom, at y=-len): sleeves, legs, fingers. */
export function taperedCapsule(r0: number, r1: number, len: number, seg = 28) {
  const pts: THREE.Vector2[] = [];
  const yb = -len + r1;
  const yt = -r0;
  const n = 8;
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i / n) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(r1 * Math.cos(a), 1e-4), yb + r1 * Math.sin(a)));
  }
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(r0 * Math.cos(a), 1e-4), yt + r0 * Math.sin(a)));
  }
  return new THREE.LatheGeometry(pts, seg);
}

/** Rounded disc with its axis along +x. Used for ear cups and plates. */
export function puck(radius: number, thick: number, bevel: number, seg = 48) {
  const pts: THREE.Vector2[] = [new THREE.Vector2(1e-4, -thick / 2)];
  const n = 8;
  pts.push(new THREE.Vector2(radius - bevel, -thick / 2));
  for (let i = 1; i <= n; i++) {
    const a = -Math.PI / 2 + (i / n) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - bevel + bevel * Math.cos(a), -thick / 2 + bevel + bevel * Math.sin(a)));
  }
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2);
    pts.push(new THREE.Vector2(radius - bevel + bevel * Math.cos(a), thick / 2 - bevel + bevel * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(1e-4, thick / 2));
  const g = new THREE.LatheGeometry(pts, seg);
  g.rotateZ(-Math.PI / 2);
  return g;
}

/** Half-ellipse tube in the xy plane, from the right ear over the top to the left ear. */
export function arcTube(rx: number, ry: number, cy: number, tube: number, from = 0, to = Math.PI) {
  const pts: THREE.Vector3[] = [];
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const a = from + (i / n) * (to - from);
    pts.push(new THREE.Vector3(rx * Math.cos(a), cy + ry * Math.sin(a), 0));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, tube, 20, false);
}

/** Papr paper-plane mark, as two extruded halves (red wing, white wing). Sized about 1 unit wide. */
export function planeMark(depth = 0.05) {
  const wing = (pts: [number, number][]) => {
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
    g.translate(0, 0, -depth / 2);
    return g;
  };
  return {
    red: wing([[-0.62, 0.18], [0.7, 0.72], [0.08, 0.06]]),
    white: wing([[0.7, 0.72], [0.08, 0.06], [0.22, -0.55]]),
  };
}

/** Finds where a ray from `origin` along `dir` meets the geometry (in its own local space). */
export function surfaceHit(geometry: THREE.BufferGeometry, origin: THREE.Vector3, dir: THREE.Vector3) {
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  mesh.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(origin, dir.clone().normalize());
  const hit = ray.intersectObject(mesh, false)[0];
  (mesh.material as THREE.Material).dispose();
  if (!hit) return null;
  const normal = hit.face!.normal.clone();
  return { point: hit.point.clone(), normal };
}

/** Position and rotation that put a decal flat on the surface at (x, y), looking along +z. */
export function frontDecal(geometry: THREE.BufferGeometry, x: number, y: number, lift = 0) {
  const hit = surfaceHit(geometry, new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));
  if (!hit) return { position: [x, y, 0] as [number, number, number], quaternion: new THREE.Quaternion() };
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), hit.normal);
  const p = hit.point.addScaledVector(hit.normal, lift);
  return { position: [p.x, p.y, p.z] as [number, number, number], quaternion: q };
}
