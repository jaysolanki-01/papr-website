/* eslint-disable react-hooks/immutability -- R3F objects (renderer element, groups) are configured imperatively in effects and frames */
"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { PaprMascot } from "./papr-mascot";
import { ANGLES, POSES, type MascotAngle, type MascotPose } from "./poses";

export interface MascotCanvasProps {
  pose: MascotPose;
  angle: MascotAngle;
  /** Drag to rotate 360 degrees. When false the camera stays on the chosen angle. */
  interactive: boolean;
  /** Head and eyes follow the cursor. */
  followPointer: boolean;
  /** Path to the rigged .glb. Omit to show the built-in character. */
  modelUrl?: string;
  autoRotate: boolean;
}

const LOOK_AT = new THREE.Vector3(0, 1.22, 0);

/** Eases the camera to the chosen preset. Distance grows for tall, narrow canvases so the whole character stays in frame. */
function CameraRig({ angle }: { angle: MascotAngle }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const goal = useRef(new THREE.Vector3());
  const first = useRef(true);

  useFrame((_, dt) => {
    const a = ANGLES[angle];
    const aspect = size.width / Math.max(size.height, 1);
    const dist = a.dist * Math.max(1, 0.9 / aspect);
    goal.current.set(
      LOOK_AT.x + dist * Math.cos(a.el) * Math.sin(a.az),
      LOOK_AT.y + dist * Math.sin(a.el),
      LOOK_AT.z + dist * Math.cos(a.el) * Math.cos(a.az),
    );
    if (first.current) {
      camera.position.copy(goal.current);
      first.current = false;
    } else {
      camera.position.lerp(goal.current, 1 - Math.exp(-dt * 4.5));
    }
    camera.lookAt(LOOK_AT);
  });
  return null;
}

/**
 * Horizontal drag spins the character a full 360 degrees and it stays where you leave it, with a
 * touch of inertia. Vertical touch moves are left to the browser (touch-action: pan-y) so the page
 * still scrolls when a finger starts on the mascot.
 */
function Turntable({ enabled, autoRotate, angle, children }: { enabled: boolean; autoRotate: boolean; angle: MascotAngle; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const drag = useRef({ active: false, x: 0, vel: 0, yaw: 0, idle: 0 });

  useEffect(() => {
    drag.current.yaw = 0; // choosing a camera angle starts from a clean orientation
    drag.current.vel = 0;
  }, [angle]);

  useEffect(() => {
    const el = gl.domElement;
    el.style.touchAction = enabled ? "pan-y" : "auto";
    el.style.cursor = enabled ? "grab" : "default";
    if (!enabled) return;
    const d = drag.current;
    const down = (e: PointerEvent) => {
      d.active = true;
      d.x = e.clientX;
      d.vel = 0;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!d.active) return;
      const dx = e.clientX - d.x;
      d.x = e.clientX;
      const rot = (dx / el.clientWidth) * Math.PI * 1.6;
      d.yaw += rot;
      d.vel = rot;
    };
    const up = (e: PointerEvent) => {
      d.active = false;
      d.idle = 0;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.style.cursor = "grab";
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, enabled]);

  useFrame((_, dt0) => {
    const dt = Math.min(dt0, 0.05);
    const d = drag.current;
    if (!d.active) {
      d.yaw += d.vel * 0.9; // inertia, dies out in a fraction of a second
      d.vel *= Math.exp(-dt * 7);
      if (Math.abs(d.vel) < 1e-4) d.vel = 0;
      d.idle += dt;
      if (autoRotate && d.idle > 2) d.yaw += dt * 0.35;
    }
    if (group.current) group.current.rotation.y = d.active ? d.yaw : THREE.MathUtils.damp(group.current.rotation.y, d.yaw, 18, dt);
  });

  return <group ref={group}>{children}</group>;
}

/** Rigged model path: plays the clip that matches the pose. Not used until a .glb is supplied. */
function GlbMascot({ url, pose }: { url: string; pose: MascotPose }) {
  const gltf = useGLTF(url);
  const { actions } = useAnimations(gltf.animations, gltf.scene);
  useEffect(() => {
    const action = actions[POSES[pose].clip] ?? Object.values(actions)[0];
    action?.reset().fadeIn(0.3).play();
    return () => void action?.fadeOut(0.3);
  }, [actions, pose]);
  return <primitive object={gltf.scene} />;
}

/** Studio lighting: soft key box above and in front, gentle fill, and a rim from behind. All generated locally. */
function Studio() {
  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={1.05}>
        <color attach="background" args={["#0d0e12"]} />
        <Lightformer form="rect" intensity={3.4} position={[0.5, 5.5, 4.5]} scale={[9, 5, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[-6, 2.2, 3]} scale={[4, 6, 1]} color="#dfe6ff" />
        <Lightformer form="rect" intensity={0.7} position={[6, 1.5, 2]} scale={[3, 5, 1]} color="#fff1e3" />
        <Lightformer form="rect" intensity={2.6} position={[0, 3.5, -6.5]} scale={[10, 3, 1]} color="#cfd9ff" />
        <Lightformer form="circle" intensity={1.2} position={[0, -3, 0]} rotation-x={-Math.PI / 2} scale={7} color="#2a2d3a" />
      </Environment>
      <directionalLight
        position={[2.5, 6, 4]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-2.4}
        shadow-camera-right={2.4}
        shadow-camera-top={3.4}
        shadow-camera-bottom={-1}
        shadow-camera-near={1}
        shadow-camera-far={14}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
      />
      <directionalLight position={[-2.5, 3, 1.5]} intensity={0.5} color="#e6ecff" />
      {/* Soft front fill so the face never falls into shadow */}
      <directionalLight position={[0.5, 2.2, 7]} intensity={0.9} color="#fff6ec" />
      <directionalLight position={[-1.5, 3.2, -5]} intensity={1.3} color="#b9c8ff" />
      {/* Warm back fill so the rear view keeps its colour instead of falling to grey */}
      <directionalLight position={[1.5, 2.5, -6]} intensity={0.9} color="#fff0e0" />
    </>
  );
}

export default function MascotCanvas({ pose, angle, interactive, followPointer, modelUrl, autoRotate }: MascotCanvasProps) {
  const a = ANGLES[angle];
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.75]}
      camera={{ position: [a.dist * Math.sin(a.az), 1.22 + a.dist * Math.sin(a.el), a.dist * Math.cos(a.az)], fov: 30, near: 0.5, far: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.1;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      <Studio />
      <Suspense fallback={null}>
        <Turntable enabled={interactive} autoRotate={autoRotate} angle={angle}>
          {modelUrl ? <GlbMascot url={modelUrl} pose={pose} /> : <PaprMascot pose={pose} followPointer={followPointer} />}
        </Turntable>
      </Suspense>
      <ShadowFloor />
      <CameraRig angle={angle} />
    </Canvas>
  );
}

/** Ground that only shows shadows: a soft directional one plus a tight contact shadow under the feet. */
function ShadowFloor() {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <shadowMaterial opacity={0.22} />
      </mesh>
      <ContactShadows position={[0, 0.004, 0]} opacity={0.55} scale={4.5} blur={2.2} far={0.9} resolution={512} color="#000000" />
    </>
  );
}
