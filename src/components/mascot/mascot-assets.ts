import * as THREE from "three";
import { frontDecal, planeMark, puck, arcTube, superEllipsoid, surfaceHit, taperedCapsule } from "./geometry";
import { createMaterials } from "./materials";

/** Joint pivots, in the parent's space. */
export const TORSO_Y = 1.18;
export const SHOULDER = { x: 0.5, y: 0.27 };
export const HEAD_PIVOT_Y = 0.52;
export const HEAD_CENTER_Y = 0.36;

/** Finger layout: z offset on the palm, segment lengths. Index first. */
export const FINGERS = [
  { z: 0.042, a: 0.06, b: 0.05, r: 0.02 },
  { z: 0.014, a: 0.066, b: 0.054, r: 0.021 },
  { z: -0.014, a: 0.06, b: 0.05, r: 0.02 },
  { z: -0.04, a: 0.05, b: 0.04, r: 0.018 },
] as const;


export function buildAssets() {

    const mats = createMaterials();
    const geos: THREE.BufferGeometry[] = [];
    const g = <T extends THREE.BufferGeometry>(x: T) => (geos.push(x), x);

    const head = g(
      superEllipsoid({
        rx: 0.5,
        ry: 0.42,
        rz: 0.44,
        eLat: 0.5,
        eLon: 0.4,
        seg: 64,
        deform: (v) => {
          // Softened jaw: the lower face narrows a little and the top stays broad.
          const k = THREE.MathUtils.clamp(-v.y / 0.42, 0, 1);
          const f = 1 - 0.07 * k * k;
          v.x *= f;
          v.z *= 1 - 0.04 * k * k;
        },
      }),
    );
    const torso = g(
      superEllipsoid({
        rx: 0.46,
        ry: 0.43,
        rz: 0.31,
        eLat: 0.55,
        eLon: 0.6,
        seg: 56,
        deform: (v) => {
          const k = v.y / 0.43;
          const waist = 1 - 0.07 * Math.exp(-Math.pow((k + 0.05) / 0.5, 2));
          const shoulders = 1 + 0.05 * THREE.MathUtils.smoothstep(k, 0, 1);
          const hem = 1 + 0.05 * Math.max(0, -k - 0.45);
          v.x *= waist * shoulders * hem;
          v.z *= waist * hem;
        },
      }),
    );
    const pocket = g(superEllipsoid({ rx: 0.27, ry: 0.1, rz: 0.045, eLat: 0.5, eLon: 0.5, seg: 40 }));
    const hoodBack = g(superEllipsoid({ rx: 0.28, ry: 0.17, rz: 0.15, eLat: 0.7, eLon: 0.8, seg: 32 }));
    const collar = g(new THREE.TorusGeometry(0.22, 0.075, 24, 48).rotateX(Math.PI / 2));
    const neck = g(new THREE.CylinderGeometry(0.1, 0.11, 0.24, 24));

    const upperArm = g(taperedCapsule(0.116, 0.1, 0.36));
    const foreArm = g(taperedCapsule(0.098, 0.08, 0.32));
    const cuff = g(new THREE.TorusGeometry(0.082, 0.028, 16, 32).rotateX(Math.PI / 2));
    const joint = g(new THREE.SphereGeometry(1, 28, 20));

    const palm = g(superEllipsoid({ rx: 0.042, ry: 0.07, rz: 0.058, eLat: 0.7, eLon: 0.7, seg: 28 }));
    const fingerSeg = FINGERS.map((f) => ({
      a: g(taperedCapsule(f.r, f.r * 0.9, f.a, 14)),
      b: g(taperedCapsule(f.r * 0.9, f.r * 0.78, f.b, 14)),
    }));
    const thumbA = g(taperedCapsule(0.024, 0.021, 0.06, 14));
    const thumbB = g(taperedCapsule(0.021, 0.018, 0.05, 14));

    const leg = g(taperedCapsule(0.136, 0.108, 0.7));
    const legCuff = g(new THREE.TorusGeometry(0.11, 0.03, 16, 32).rotateX(Math.PI / 2));
    const upper = g(
      superEllipsoid({
        rx: 0.148,
        ry: 0.1,
        rz: 0.245,
        eLat: 0.55,
        eLon: 0.5,
        seg: 44,
        deform: (v) => {
          const t = (v.z / 0.245 + 1) / 2; // 0 heel, 1 toe
          v.x *= 1 - 0.2 * Math.pow(Math.max(t, 0), 1.6);
          v.y = v.y * (1 - 0.3 * t * t) - 0.03 * t * t;
        },
      }),
    );
    const sole = g(superEllipsoid({ rx: 0.166, ry: 0.04, rz: 0.285, eLat: 0.4, eLon: 0.4, seg: 44, deform: (v) => (v.x *= 1 - 0.16 * Math.pow(Math.max((v.z / 0.285 + 1) / 2, 0), 2)) }));
    const toeCap = g(superEllipsoid({ rx: 0.12, ry: 0.058, rz: 0.1, eLat: 0.55, eLon: 0.55, seg: 28 }));
    const lace = g(taperedCapsule(0.011, 0.011, 0.13, 10).rotateZ(Math.PI / 2).translate(-0.065, 0, 0));
    const stripe = g(superEllipsoid({ rx: 0.012, ry: 0.058, rz: 0.04, eLat: 0.5, eLon: 0.5, seg: 24 }));

    // Headphones
    const band = g(arcTube(0.64, 0.5, -0.03, 0.034));
    const bandPad = g(arcTube(0.6, 0.46, -0.03, 0.026, 0.38, Math.PI - 0.38));
    const shell = g(puck(0.19, 0.13, 0.05));
    const plate = g(puck(0.13, 0.03, 0.012));
    const cushion = g(new THREE.TorusGeometry(0.148, 0.05, 20, 40).rotateY(Math.PI / 2));
    const hinge = g(new THREE.TorusGeometry(0.05, 0.016, 14, 32).rotateX(Math.PI / 2));
    const bandEnd = g(new THREE.SphereGeometry(0.04, 16, 12));

    const eyeGeo = g(new THREE.SphereGeometry(1, 32, 24));
    // The real Papr logo mark (public/brand/papr-mark.png), applied as a flat decal.
    const logoTex = new THREE.TextureLoader().load("/brand/papr-mark.png");
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = 8;
    const logoGeo = g(new THREE.PlaneGeometry(1.2, 1.2));
    const badgeGeo = g(new THREE.CircleGeometry(0.78, 48));
    const logoMat = new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, alphaTest: 0.02, roughness: 0.5, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -4 });
    const badgeMat = new THREE.MeshPhysicalMaterial({ color: "#f6f1e8", roughness: 0.75, sheen: 0.5, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2 });
    /** A fresh logo group (shared geometry and materials). With `badge`, sits on a cream disc so it reads on red cloth. */
    const makeLogo = (badge: boolean) => {
      const grp = new THREE.Group();
      if (badge) grp.add(new THREE.Mesh(badgeGeo, badgeMat));
      const m = new THREE.Mesh(logoGeo, logoMat);
      m.position.set(badge ? 0.1 : 0, badge ? -0.05 : 0, 0.004);
      m.scale.setScalar(badge ? 0.88 : 1);
      grp.add(m);
      return grp;
    };

    // Placements found by casting onto the real surfaces, so nothing floats or sinks.
    const eyeL = frontDecal(head, -0.2, 0.03, -0.006);
    const eyeR = frontDecal(head, 0.2, 0.03, -0.006);
    const chest = frontDecal(torso, 0.02, -0.06, 0.002);
    const pocketAt = frontDecal(torso, 0, -0.2, -0.012);
    const stringL = frontDecal(torso, -0.08, 0.3, 0.012);
    const stringR = frontDecal(torso, 0.08, 0.3, 0.012);

    const laceY = [0.02, 0.075, 0.13].map((z) => {
      const hit = surfaceHit(upper, new THREE.Vector3(0, 1, z), new THREE.Vector3(0, -1, 0));
      return { z, y: (hit?.point.y ?? 0.1) + 0.006 };
    });
    const stripeHit = surfaceHit(upper, new THREE.Vector3(1, 0.0, -0.03), new THREE.Vector3(-1, 0, 0));
    const stripeAt = {
      pos: stripeHit ? stripeHit.point.clone().addScaledVector(stripeHit.normal, -0.004) : new THREE.Vector3(0.14, 0, -0.03),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), stripeHit?.normal ?? new THREE.Vector3(1, 0, 0)),
    };

    return { mats, geos, head, torso, pocket, hoodBack, collar, neck, upperArm, foreArm, cuff, joint, palm, fingerSeg, thumbA, thumbB, leg, legCuff, upper, sole, toeCap, lace, stripe, band, bandPad, shell, plate, cushion, hinge, bandEnd, eyeGeo, makeLogo, logoTex, logoMat, badgeMat, eyeL, eyeR, chest, pocketAt, stringL, stringR, laceY, stripeAt };

}

export type MascotAssets = ReturnType<typeof buildAssets>;

export function disposeAssets(a: MascotAssets) {
  a.geos.forEach((g) => g.dispose());
  Object.values(a.mats).forEach((m) => m.dispose());
  a.logoTex.dispose();
  a.logoMat.dispose();
  a.badgeMat.dispose();
}
