/* eslint-disable react-hooks/refs, react-hooks/immutability -- imperative per-frame rig: R3F nodes and scratch state are mutated in useFrame, outside render, by design */
"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { FINGERS, HEAD_CENTER_Y, HEAD_PIVOT_Y, SHOULDER, TORSO_Y, buildAssets, disposeAssets } from "./mascot-assets";
import { POSES, REST, applyIdle, copyTargets, makeTargets, type ArmT, type MascotPose } from "./poses";

const damp = THREE.MathUtils.damp;
const lerp = THREE.MathUtils.lerp;

function useMascotAssets() {
  const assets = useMemo(() => buildAssets(), []);
  useEffect(() => () => disposeAssets(assets), [assets]);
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
