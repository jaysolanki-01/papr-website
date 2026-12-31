"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { POSES, type MascotPose } from "./poses";

const COLORS = {
  blue: "#2437b8",
  cream: "#f2cf8e",
  beige: "#eadbc4",
  white: "#f4f1ec",
  red: "#e5383b",
  black: "#15151a",
};

const damp = THREE.MathUtils.damp;

/**
 * Stand-in mascot built from rounded primitives, so the viewer works before the real rigged
 * model arrives. It follows the pose presets, breathes, blinks and looks toward the cursor.
 */
export function PlaceholderMascot({ pose, followPointer }: { pose: MascotPose; followPointer: boolean }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const blinkAt = useRef(3);

  useFrame((state, dt) => {
    const p = POSES[pose];
    const t = state.clock.elapsedTime;
    const breathe = Math.sin(t * 1.8) * 0.012;
    const px = followPointer ? state.pointer.x : 0;
    const py = followPointer ? state.pointer.y : 0;

    if (root.current) {
      root.current.position.y = damp(root.current.position.y, p.lift + breathe, 8, dt);
      root.current.rotation.x = damp(root.current.rotation.x, p.lean, 6, dt);
    }
    if (head.current) {
      head.current.rotation.z = damp(head.current.rotation.z, p.head[0], 6, dt);
      head.current.rotation.y = damp(head.current.rotation.y, p.head[1] + px * 0.5, 6, dt);
      head.current.rotation.x = damp(head.current.rotation.x, -py * 0.25, 6, dt);
    }
    if (armL.current) {
      armL.current.rotation.x = damp(armL.current.rotation.x, p.armL[0], 8, dt);
      armL.current.rotation.z = damp(armL.current.rotation.z, p.armL[1], 8, dt);
    }
    if (armR.current) {
      // The waving arm oscillates a little on top of its target.
      const wiggle = pose === "wave" ? Math.sin(t * 9) * 0.3 : 0;
      armR.current.rotation.x = damp(armR.current.rotation.x, p.armR[0], 8, dt);
      armR.current.rotation.z = damp(armR.current.rotation.z, p.armR[1] + wiggle, 8, dt);
    }
    if (eyes.current) {
      // Blink every few seconds; squint squashes the eyes into a happy curve.
      let blink = 1;
      if (t > blinkAt.current) {
        const k = (t - blinkAt.current) / 0.15;
        blink = k < 1 ? 1 - Math.sin(k * Math.PI) * 0.9 : 1;
        if (k >= 1) blinkAt.current = t + 2 + Math.random() * 4;
      }
      eyes.current.scale.y = damp(eyes.current.scale.y, blink * (1 - p.squint * 0.6), 20, dt);
    }
  });

  const mat = (color: string) => <meshStandardMaterial color={color} roughness={0.75} />;

  return (
    <group ref={root} position={[0, 0, 0]}>
      {/* Legs and shoes */}
      {[-0.22, 0.22].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <RoundedBox args={[0.3, 0.6, 0.3]} radius={0.12} position={[0, 0.5, 0]}>{mat(COLORS.beige)}</RoundedBox>
          <RoundedBox args={[0.34, 0.2, 0.5]} radius={0.09} position={[0, 0.12, 0.06]}>{mat(COLORS.white)}</RoundedBox>
        </group>
      ))}

      {/* Hoodie body */}
      <RoundedBox args={[0.9, 0.85, 0.55]} radius={0.22} position={[0, 1.15, 0]}>{mat(COLORS.blue)}</RoundedBox>
      {/* Chest logo: a small red and white plane shape */}
      <mesh position={[0, 1.2, 0.285]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.1, 0.22, 3]} />
        <meshStandardMaterial color={COLORS.red} roughness={0.6} />
      </mesh>

      {/* Arms */}
      <group ref={armL} position={[-0.55, 1.45, 0]}>
        <RoundedBox args={[0.24, 0.65, 0.24]} radius={0.11} position={[0, -0.3, 0]}>{mat(COLORS.blue)}</RoundedBox>
        <mesh position={[0, -0.68, 0]}><sphereGeometry args={[0.14, 20, 20]} />{mat(COLORS.cream)}</mesh>
      </group>
      <group ref={armR} position={[0.55, 1.45, 0]}>
        <RoundedBox args={[0.24, 0.65, 0.24]} radius={0.11} position={[0, -0.3, 0]}>{mat(COLORS.blue)}</RoundedBox>
        <mesh position={[0, -0.68, 0]}><sphereGeometry args={[0.14, 20, 20]} />{mat(COLORS.cream)}</mesh>
      </group>

      {/* Head, headset and eyes */}
      <group ref={head} position={[0, 2.0, 0]}>
        <RoundedBox args={[0.95, 0.8, 0.8]} radius={0.22} smoothness={5}>{mat(COLORS.cream)}</RoundedBox>
        <group ref={eyes} position={[0, 0.02, 0.4]}>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} position={[x, 0, 0]} scale={[0.8, 1.15, 0.4]}>
              <sphereGeometry args={[0.08, 24, 24]} />
              <meshStandardMaterial color={COLORS.black} roughness={0.3} />
            </mesh>
          ))}
        </group>
        {/* Headset: band plus two earcups */}
        <mesh position={[0, 0.05, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.52, 0.035, 12, 40, Math.PI]} />
          <meshStandardMaterial color={COLORS.blue} roughness={0.6} />
        </mesh>
        {[-0.52, 0.52].map((x) => (
          <mesh key={x} position={[x, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.16, 28]} />
            <meshStandardMaterial color={COLORS.blue} roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
