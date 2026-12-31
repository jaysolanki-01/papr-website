"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useAnimations, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { PlaceholderMascot } from "./placeholder-mascot";
import { ANGLES, POSES, type MascotAngle, type MascotPose } from "./poses";

export interface MascotCanvasProps {
  pose: MascotPose;
  angle: MascotAngle;
  /** Drag to rotate 360 degrees. When false the camera stays on the chosen angle. */
  interactive: boolean;
  /** Head and eyes follow the cursor. */
  followPointer: boolean;
  /** Path to the rigged .glb. Omit to show the placeholder character. */
  modelUrl?: string;
  autoRotate: boolean;
}

/** Moves the camera to the preset when the angle prop changes, then hands control back to the user. */
function CameraRig({ angle }: { angle: MascotAngle }) {
  const camera = useThree((s) => s.camera);
  const target = useRef(new THREE.Vector3(...ANGLES[angle]));
  const moving = useRef(true);

  useEffect(() => {
    target.current.set(...ANGLES[angle]);
    moving.current = true;
  }, [angle]);

  useFrame((_, dt) => {
    if (!moving.current) return;
    camera.position.lerp(target.current, 1 - Math.exp(-dt * 4));
    camera.lookAt(0, 1.1, 0);
    if (camera.position.distanceTo(target.current) < 0.01) moving.current = false;
  });
  return null;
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

export default function MascotCanvas({ pose, angle, interactive, followPointer, modelUrl, autoRotate }: MascotCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: ANGLES[angle], fov: 32 }}
      gl={{ alpha: true, antialias: true }}
      style={{ touchAction: interactive ? "pan-y" : "auto" }}
    >
      {/* Local lights only: no HDR environment, so nothing is fetched from a third-party CDN. */}
      <hemisphereLight args={["#ffffff", "#8a93c9", 1.1]} />
      <directionalLight position={[3, 5, 4]} intensity={1.8} />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#9fb0ff" />
      <Suspense fallback={null}>
        {modelUrl ? <GlbMascot url={modelUrl} pose={pose} /> : <PlaceholderMascot pose={pose} followPointer={followPointer} />}
      </Suspense>
      <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={5} blur={2.4} far={2} />
      <CameraRig angle={angle} />
      <OrbitControls
        enabled={interactive}
        enablePan={false}
        enableZoom={false}
        target={[0, 1.1, 0]}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 1.9}
        autoRotate={autoRotate}
        autoRotateSpeed={1.2}
        enableDamping
      />
    </Canvas>
  );
}
