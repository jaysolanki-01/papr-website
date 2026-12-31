import * as THREE from "three";
import type { Params } from "./states";

/**
 * The Claude companion: a small glowing coral orb that hovers over the laptop. Built from code: a translucent
 * glossy shell around an emissive core, a billboard sprite carrying the Claude sparkle (the brand PNG, tinted
 * cream), a soft additive halo (no post-processing), an orbit ring and a small instanced sparkle burst.
 */

const RADIUS = 0.16;
/** Resting position: right of the mascot, above and behind the laptop lid, clear of the head and cups. */
export const ORB_HOME = new THREE.Vector3(1.38, 1.5, 0.95);
/** Direction the orb slides away from Papr's pointing shoulder during the handoff, so the fingertip keeps a gap. */
const PUSH = new THREE.Vector3(0.5, 0.3, 0.6).normalize();

const CORAL = "#d97757";

function radialTexture(stops: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [o, col] of stops) grd.addColorStop(o, col);
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createClaudeOrb(quality: "high" | "low" = "high") {
  const high = quality === "high";
  const group = new THREE.Group();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const keep = <T extends THREE.BufferGeometry>(x: T) => (geos.push(x), x);
  const mat = <T extends THREE.Material>(x: T) => (mats.push(x), x);

  const seg: [number, number] = high ? [48, 32] : [24, 16];
  const shellMat = mat(
    new THREE.MeshPhysicalMaterial({
      color: CORAL,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      emissive: new THREE.Color("#e0623a"),
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.84,
      envMapIntensity: 1.1,
    }),
  );
  const shell = new THREE.Mesh(keep(new THREE.SphereGeometry(RADIUS, seg[0], seg[1])), shellMat);
  const coreMat = mat(new THREE.MeshBasicMaterial({ color: "#ff9a5c" }));
  const core = new THREE.Mesh(keep(new THREE.SphereGeometry(RADIUS * 0.66, seg[0] / 2, seg[1] / 2)), coreMat);
  group.add(core, shell);

  // The Claude sparkle: the brand PNG tinted cream so it reads on the coral orb. Always faces the camera.
  const iconCanvas = document.createElement("canvas");
  iconCanvas.width = iconCanvas.height = 256;
  const iconTex = new THREE.CanvasTexture(iconCanvas);
  iconTex.colorSpace = THREE.SRGBColorSpace;
  iconTex.anisotropy = 4;
  texs.push(iconTex);
  let disposed = false;
  const img = new Image();
  img.onload = () => {
    if (disposed) return;
    const g = iconCanvas.getContext("2d")!;
    g.clearRect(0, 0, 256, 256);
    g.drawImage(img, 0, 0, 256, 256);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#fff3e8";
    g.fillRect(0, 0, 256, 256);
    iconTex.needsUpdate = true;
  };
  img.src = "/brand/claude-icon.png";
  const markMat = mat(new THREE.SpriteMaterial({ map: iconTex, transparent: true, depthWrite: false }));
  const mark = new THREE.Sprite(markMat);
  mark.scale.setScalar(RADIUS * 1.18);
  group.add(mark);

  // Soft halo
  let halo: THREE.Sprite | null = null;
  const haloMat = mat(
    new THREE.SpriteMaterial({
      map: (() => {
        const t = radialTexture([[0, "rgba(255,170,120,0.9)"], [0.35, "rgba(240,120,70,0.35)"], [1, "rgba(217,119,87,0)"]]);
        texs.push(t);
        return t;
      })(),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  if (high) {
    halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(RADIUS * 5.4);
    group.add(halo);
  }

  // Orbit ring, visible while Claude is busy
  const ringMat = mat(new THREE.MeshBasicMaterial({ color: "#ffb48a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(RADIUS * 1.55, RADIUS * 0.028, 8, high ? 72 : 40)), ringMat);
  ring.rotation.set(1.15, 0.2, 0);
  group.add(ring);

  // Light onto the laptop and Papr's hands, kept dim
  const light = new THREE.PointLight(0xff9a6a, 0.3, 2.4, 2);
  group.add(light);

  // Sparkle burst
  const N = high ? 40 : 18;
  const sparkMat = mat(new THREE.MeshBasicMaterial({ color: "#ffc9a3", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  const sparks = new THREE.InstancedMesh(keep(new THREE.OctahedronGeometry(0.02, 0)), sparkMat, N);
  sparks.frustumCulled = false;
  sparks.count = N;
  const sp = { pos: new Float32Array(N * 3), vel: new Float32Array(N * 3), life: new Float32Array(N), max: new Float32Array(N) };
  const dummy = new THREE.Object3D();
  const hide = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < N; i++) sparks.setMatrixAt(i, hide);
  let sparksLive = 0;

  const st = { pulse: 0, pop: -1, listenAt: 3, t: 0 };
  const base = new THREE.Vector3();

  function burst() {
    st.pulse = 1;
    st.pop = 0;
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2;
      const b = (Math.random() - 0.3) * 1.6;
      const s = 0.35 + Math.random() * 0.75;
      sp.pos[i * 3] = group.position.x + Math.cos(a) * RADIUS * 0.9;
      sp.pos[i * 3 + 1] = group.position.y + Math.sin(b) * RADIUS * 0.6;
      sp.pos[i * 3 + 2] = group.position.z + Math.sin(a) * RADIUS * 0.9;
      sp.vel[i * 3] = Math.cos(a) * s;
      sp.vel[i * 3 + 1] = Math.sin(b) * s + 0.25;
      sp.vel[i * 3 + 2] = Math.sin(a) * s;
      sp.max[i] = 0.7 + Math.random() * 0.5;
      sp.life[i] = sp.max[i];
    }
    sparksLive = N;
  }

  function update(t: number, dt: number, p: Params, camera: THREE.Camera) {
    st.t = t;
    const e = p.orbEnergy;
    // Quiet "listening" pulses while idle
    if (t > st.listenAt && e < 0.5) {
      st.pulse = Math.max(st.pulse, 0.45);
      st.listenAt = t + 4 + Math.random() * 3;
    }
    st.pulse *= Math.exp(-dt * 4.2);

    let pop = 0;
    if (st.pop >= 0) {
      st.pop += dt;
      pop = Math.sin(Math.PI * Math.min(1, st.pop / 0.7)) * 0.07;
      if (st.pop > 0.7) st.pop = -1;
    }
    const amp = Math.min(1, Math.max(0, (e - 0.4) * 2)) * 0.1;
    const a = t * 1.5;
    base.copy(ORB_HOME).addScaledVector(PUSH, 0.2 * p.orbOut);
    group.position.set(
      base.x + Math.sin(t * 0.23) * 0.02 + Math.cos(a) * amp,
      base.y + Math.sin(t * 1.1) * 0.035 + Math.sin(t * 0.37) * 0.012 + Math.sin(a) * amp * 0.5 + pop,
      base.z + Math.cos(t * 0.19) * 0.02 + Math.sin(a) * amp * 0.8,
    );

    const k = 1 + 0.035 * Math.sin(t * (2 + 3 * e)) + st.pulse * 0.1;
    shell.scale.setScalar(k);
    core.scale.setScalar(k);
    shellMat.emissiveIntensity = 0.3 + 0.45 * e + 0.9 * st.pulse;
    coreMat.color.setRGB(1, 0.6 + 0.12 * e + 0.15 * st.pulse, 0.36 + 0.1 * st.pulse);
    if (halo) {
      haloMat.opacity = Math.min(0.85, 0.3 + 0.22 * e + 0.45 * st.pulse + 0.05 * Math.sin(t * 1.7));
      halo.scale.setScalar(RADIUS * (5 + 1.2 * st.pulse));
    }
    light.intensity = Math.min(1.5, 0.22 + 0.4 * e + 0.9 * st.pulse);
    ringMat.opacity = Math.min(0.7, e * 0.8) * (0.7 + 0.3 * Math.sin(t * 3));
    ring.rotation.z = t * (0.8 + 2 * e);
    ring.rotation.x = 1.15 + Math.sin(t * 0.7) * 0.15;

    // The sparkle sits on the surface facing the camera
    mark.position.copy(camera.position).sub(group.position).normalize().multiplyScalar(RADIUS * k * 1.004);

    if (sparksLive > 0) {
      sparksLive = 0;
      for (let i = 0; i < N; i++) {
        if (sp.life[i] <= 0) continue;
        sp.life[i] -= dt;
        if (sp.life[i] <= 0) {
          sparks.setMatrixAt(i, hide);
          continue;
        }
        sparksLive++;
        const damp = Math.exp(-dt * 2.4);
        sp.vel[i * 3] *= damp;
        sp.vel[i * 3 + 1] *= damp;
        sp.vel[i * 3 + 2] *= damp;
        sp.pos[i * 3] += sp.vel[i * 3] * dt;
        sp.pos[i * 3 + 1] += sp.vel[i * 3 + 1] * dt;
        sp.pos[i * 3 + 2] += sp.vel[i * 3 + 2] * dt;
        dummy.position.set(sp.pos[i * 3], sp.pos[i * 3 + 1], sp.pos[i * 3 + 2]);
        dummy.scale.setScalar(Math.max(0.01, sp.life[i] / sp.max[i]));
        dummy.rotation.set(t * 3 + i, t * 2, 0);
        dummy.updateMatrix();
        sparks.setMatrixAt(i, dummy.matrix);
      }
      sparks.instanceMatrix.needsUpdate = true;
    }
  }

  const object = new THREE.Group();
  object.add(group, sparks);

  return {
    /** Add this to the scene (not to the mascot). */
    object,
    /** Live world position of the orb centre. */
    position: group.position,
    radius: RADIUS,
    update,
    burst,
    pulse() {
      st.pulse = 1;
    },
    dispose() {
      disposed = true;
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      sparks.dispose();
    },
  };
}

export type ClaudeOrb = ReturnType<typeof createClaudeOrb>;
