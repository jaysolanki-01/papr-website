/* eslint-disable react-hooks/refs, react-hooks/immutability -- imperative per-frame rig: R3F nodes and scratch state are mutated in useFrame, outside render, by design */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { frontDecal, planeMark, puck, arcTube, superEllipsoid, surfaceHit, taperedCapsule } from "./geometry";
import { createMaterials } from "./materials";
import { POSES, REST, applyIdle, copyTargets, makeTargets, type ArmT, type MascotPose } from "./poses";

const damp = THREE.MathUtils.damp;
const lerp = THREE.MathUtils.lerp;

/** Joint pivots, in the parent's space. */
const TORSO_Y = 1.18;
const SHOULDER = { x: 0.5, y: 0.27 };
const HEAD_PIVOT_Y = 0.52;
const HEAD_CENTER_Y = 0.36;

/** Finger layout: z offset on the palm, segment lengths. Index first. */
const FINGERS = [
  { z: 0.042, a: 0.06, b: 0.05, r: 0.02 },
  { z: 0.014, a: 0.066, b: 0.054, r: 0.021 },
  { z: -0.014, a: 0.06, b: 0.05, r: 0.02 },
  { z: -0.04, a: 0.05, b: 0.04, r: 0.018 },
] as const;

function useMascotAssets() {
  const assets = useMemo(() => {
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
    const mark = planeMark();
    g(mark.red);
    g(mark.white);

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

    return { mats, geos, head, torso, pocket, hoodBack, collar, neck, upperArm, foreArm, cuff, joint, palm, fingerSeg, thumbA, thumbB, leg, legCuff, upper, sole, toeCap, lace, stripe, band, bandPad, shell, plate, cushion, hinge, bandEnd, eyeGeo, mark, eyeL, eyeR, chest, pocketAt, stringL, stringR, laceY, stripeAt };
  }, []);

  useEffect(
    () => () => {
      assets.geos.forEach((x) => x.dispose());
      Object.values(assets.mats).forEach((m) => m.dispose());
    },
    [assets],
  );
  return assets;
}

type Nodes = Record<string, THREE.Object3D>;

export function PaprMascot({ pose, followPointer }: { pose: MascotPose; followPointer: boolean }) {
  const A = useMascotAssets();
  const M = A.mats;
  const nodes = useRef<Nodes>({});
  const ref = (k: string) => (o: THREE.Object3D | null) => {
    if (o) nodes.current[k] = o;
  };

  // Every part casts and receives shadows (headphones on the head, head on the collar, and so on).
  useEffect(() => {
    nodes.current.root?.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
  }, []);

  const work = useMemo(() => makeTargets(), []);
  const eul = useMemo(() => new THREE.Euler(), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);
  const curls = useRef({ R: [0.5, 0.3, 0.3, 0.4, 0.5, 0.1], L: [0.5, 0.3, 0.3, 0.4, 0.5, 0.1] });
  const blink = useRef({ next: 2.2, start: -10 });
  const poseClock = useRef({ pose, t0: 0 });

  useFrame((state, dt0) => {
    const n = nodes.current;
    if (!n.root || !n.torso || !n.head) return;
    const dt = Math.min(dt0, 0.05);
    const t = state.clock.elapsedTime;
    const def = POSES[pose];

    // Looping gestures restart from their beginning whenever a pose is selected.
    if (poseClock.current.pose !== pose) poseClock.current = { pose, t0: t };

    copyTargets(work, def.base);
    applyIdle(t, work);
    def.overlay?.(t - poseClock.current.t0, work);

    const px = followPointer ? state.pointer.x : 0;
    const py = followPointer ? state.pointer.y : 0;
    work.head[1] += px * 0.42;
    work.head[0] -= py * 0.2;
    work.torso[1] += px * 0.1;

    const kBody = 1 - Math.exp(-dt * 7);
    const kArm = 1 - Math.exp(-dt * 6);
    const kHead = 1 - Math.exp(-dt * 8);
    const turn = (o: THREE.Object3D, v: readonly number[], k: number) => {
      eul.set(v[0], v[1], v[2]);
      quat.setFromEuler(eul);
      o.quaternion.slerp(quat, k);
    };

    const breath = Math.sin(t * 1.7);
    n.root.position.y = work.lift;
    turn(n.torso, work.torso, kBody);
    n.torso.scale.set(1 + breath * 0.004, 1 + breath * 0.007, 1 + breath * 0.004);
    turn(n.head, work.head, kHead);

    (["R", "L"] as const).forEach((side) => {
      const a: ArmT = work[side];
      const s = side === "R" ? 1 : -1;
      const sh = n[`sh${side}`];
      sh.position.y = damp(sh.position.y, SHOULDER.y + a.shoulder, 9, dt);
      turn(n[`arm${side}`], a.arm, kArm);
      turn(n[`elbow${side}`], a.elbow, kArm);
      turn(n[`wrist${side}`], a.wrist, kArm);

      const c = curls.current[side];
      const h = a.hand;
      const target = [h.thumb, h.index, h.middle, h.ring, h.pinky, h.spread];
      for (let i = 0; i < 6; i++) c[i] = damp(c[i], target[i], 12, dt);
      const th = n[`th${side}`];
      th.rotation.set(lerp(-1.4, -0.3, c[0]), 0, -s * c[0] * 0.5);
      n[`thb${side}`].rotation.set(0, 0, -s * c[0] * 0.9);
      for (let i = 0; i < 4; i++) {
        const curl = c[i + 1];
        n[`f${side}${i}`].rotation.set((1.5 - i) * c[5] * 0.22, 0, -s * curl * 1.35);
        n[`fb${side}${i}`].rotation.set(0, 0, -s * curl * 1.45);
      }
    });

    // Blinking, with the occasional double blink; happy squint narrows the eyes.
    const b = blink.current;
    let open = 1;
    if (t > b.next) {
      b.start = t;
      b.next = t + 2.4 + ((Math.sin(t * 12.9898) * 43758.5453) % 1 + 1) % 1 * 3.2;
    }
    const k = (t - b.start) / 0.16;
    if (k >= 0 && k < 1) open = 1 - Math.sin(k * Math.PI) * 0.92;
    const eyes = n.eyes;
    eyes.scale.y = damp(eyes.scale.y, Math.min(open, 1 - work.squint * 0.55), 22, dt);
  });

  const eye = (at: { position: [number, number, number]; quaternion: THREE.Quaternion }) => (
    <mesh geometry={A.eyeGeo} material={M.eye} position={at.position} quaternion={at.quaternion} scale={[0.063, 0.092, 0.034]} dispose={null} />
  );

  const hand = (side: "R" | "L") => (
    <group ref={ref(`hand${side}`)} scale={1.5}>
      <mesh geometry={A.palm} material={M.skin} position={[0, -0.05, 0]} dispose={null} />
      <group ref={ref(`th${side}`)} position={[side === "R" ? -0.03 : 0.03, -0.02, 0.05]}>
        <mesh geometry={A.thumbA} material={M.skin} dispose={null} />
        <group ref={ref(`thb${side}`)} position={[0, -0.052, 0]}>
          <mesh geometry={A.thumbB} material={M.skin} dispose={null} />
        </group>
      </group>
      {FINGERS.map((f, i) => (
        <group key={i} ref={ref(`f${side}${i}`)} position={[0, -0.105, f.z]}>
          <mesh geometry={A.fingerSeg[i].a} material={M.skin} dispose={null} />
          <group ref={ref(`fb${side}${i}`)} position={[0, -(f.a - 0.008), 0]}>
            <mesh geometry={A.fingerSeg[i].b} material={M.skin} dispose={null} />
          </group>
        </group>
      ))}
    </group>
  );

  const arm = (side: "R" | "L") => {
    const s = side === "R" ? 1 : -1;
    const rest = REST[side];
    return (
      <group ref={ref(`sh${side}`)} position={[s * SHOULDER.x, SHOULDER.y + rest.shoulder, 0]}>
        <mesh geometry={A.joint} material={M.hoodie} scale={0.121} dispose={null} />
        <group ref={ref(`arm${side}`)}>
          <mesh geometry={A.upperArm} material={M.hoodie} dispose={null} />
          <group ref={ref(`elbow${side}`)} position={[0, -0.34, 0]}>
            <mesh geometry={A.joint} material={M.hoodie} scale={0.108} dispose={null} />
            <mesh geometry={A.foreArm} material={M.hoodie} dispose={null} />
            <mesh geometry={A.cuff} material={M.hoodie} position={[0, -0.285, 0]} dispose={null} />
            <group ref={ref(`wrist${side}`)} position={[0, -0.31, 0]}>
              {hand(side)}
            </group>
          </group>
        </group>
      </group>
    );
  };

  const foot = (
    <group>
      <mesh geometry={A.sole} material={M.sole} position={[0, 0.04, 0.01]} dispose={null} />
      <mesh geometry={A.upper} material={M.upper} position={[0, 0.125, -0.01]} dispose={null} />
      <mesh geometry={A.toeCap} material={M.sole} position={[0, 0.088, 0.19]} dispose={null} />
      {A.laceY.map((l, i) => (
        <mesh key={i} geometry={A.lace} material={M.lace} position={[0, l.y + 0.125, l.z - 0.01]} dispose={null} />
      ))}
      <mesh geometry={A.stripe} material={M.stripe} position={[A.stripeAt.pos.x, A.stripeAt.pos.y + 0.125, A.stripeAt.pos.z - 0.01]} quaternion={A.stripeAt.quat} dispose={null} />
    </group>
  );

  const earCup = (s: 1 | -1) => (
    <group scale={[s, 1, 1]}>
      <mesh geometry={A.cushion} material={M.cushion} position={[0.535, -0.03, 0]} scale={[0.85, 1, 1]} dispose={null} />
      <mesh geometry={A.shell} material={M.shell} position={[0.64, -0.03, 0]} dispose={null} />
      <mesh geometry={A.plate} material={M.hinge} position={[0.71, -0.03, 0]} dispose={null} />
      <group position={[0.727, -0.03, 0]} rotation={[0, Math.PI / 2, 0]} scale={0.1}>
        <mesh geometry={A.mark.red} material={M.red} dispose={null} />
        <mesh geometry={A.mark.white} material={M.white} dispose={null} />
      </group>
      <mesh geometry={A.hinge} material={M.hinge} position={[0.64, 0.19, 0]} scale={[1, 1.1, 1.45]} dispose={null} />
    </group>
  );

  return (
    <group ref={ref("root")}>
      {/* Legs and shoes */}
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <group position={[s * 0.2, 0.87, 0]}>
            <mesh geometry={A.leg} material={M.trousers} dispose={null} />
            <mesh geometry={A.legCuff} material={M.trousers} position={[0, -0.6, 0]} dispose={null} />
          </group>
          <group position={[s * 0.2, 0, 0.04]} rotation={[0, s * 0.1, 0]}>
            <group scale={[s, 1, 1]}>{foot}</group>
          </group>
        </group>
      ))}

      {/* Torso, arms, head */}
      <group ref={ref("torso")} position={[0, TORSO_Y, 0]}>
        <mesh geometry={A.torso} material={M.hoodie} dispose={null} />
        <mesh geometry={A.pocket} material={M.hoodie} position={A.pocketAt.position} quaternion={A.pocketAt.quaternion} dispose={null} />
        <mesh geometry={A.collar} material={M.hoodie} position={[0, 0.41, -0.02]} scale={[1, 1, 0.9]} dispose={null} />
        <mesh geometry={A.hoodBack} material={M.hoodie} position={[0, 0.4, -0.18]} dispose={null} />
        <mesh geometry={A.neck} material={M.skin} position={[0, 0.5, 0]} dispose={null} />

        {/* Red Papr mark, set into the chest */}
        <group position={A.chest.position} quaternion={A.chest.quaternion}>
          <group scale={0.25} position={[-0.02, 0, 0]} rotation={[0, 0, -0.05]}>
            <mesh geometry={A.mark.red} material={M.red} dispose={null} />
            <mesh geometry={A.mark.white} material={M.white} dispose={null} />
          </group>
        </group>

        {/* Drawstrings */}
        {[A.stringL, A.stringR].map((d, i) => (
          <group key={i} position={d.position} quaternion={d.quaternion}>
            <mesh position={[0, -0.07, 0]} material={M.lace} dispose={null}>
              <capsuleGeometry args={[0.012, 0.13, 6, 12]} />
            </mesh>
            <mesh position={[0, -0.16, 0]} material={M.white} dispose={null}>
              <cylinderGeometry args={[0.017, 0.017, 0.04, 14]} />
            </mesh>
          </group>
        ))}

        {arm("R")}
        {arm("L")}

        <group ref={ref("head")} position={[0, HEAD_PIVOT_Y, 0]}>
          <group position={[0, HEAD_CENTER_Y, 0]}>
            <mesh geometry={A.head} material={M.skin} dispose={null} />
            <group ref={ref("eyes")}>
              {eye(A.eyeL)}
              {eye(A.eyeR)}
            </group>

            {/* Headphones */}
            <mesh geometry={A.band} material={M.shell} scale={[1, 1, 1.75]} dispose={null} />
            <mesh geometry={A.bandPad} material={M.cushion} scale={[1, 1, 1.5]} dispose={null} />
            {earCup(1)}
            {earCup(-1)}
          </group>
        </group>
      </group>
    </group>
  );
}
