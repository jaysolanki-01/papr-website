import * as THREE from "three";
import { buildAssets, disposeAssets } from "../mascot-assets";
import { createBeanBag } from "./bean-bag";
import { createLaptop } from "./laptop";
import { createSeatedMascot } from "./seated-rig";
import { createClaudeOrb } from "./claude-orb";
import { DUO_STEP_STATE, StateMachine, duoSequence, type DuoState, type DuoStep, type WorkState } from "./states";

export type WorkCamera = "threeQuarter" | "side" | "elevated" | "typing" | "screen" | "duo" | "duoHands";

interface CamDef {
  az: number;
  el: number;
  dist: number;
  look: [number, number, number];
}

/** Camera placements. az 0 looks at the mascot's front; positive swings to its right side. */
export const WORK_CAMERAS: Record<WorkCamera, CamDef> = {
  threeQuarter: { az: 0.6, el: 0.3, dist: 6.2, look: [0, 0.92, 0.18] },
  side: { az: 1.42, el: 0.16, dist: 6.3, look: [0, 0.92, 0.2] },
  elevated: { az: 0.7, el: 0.62, dist: 6.4, look: [0, 0.8, 0.2] },
  typing: { az: 1.18, el: 0.5, dist: 3.5, look: [0, 0.95, 0.5] },
  duo: { az: 0.55, el: 0.28, dist: 6.6, look: [0.3, 1.2, 0.45] },
  duoHands: { az: -0.5, el: 0.3, dist: 4.4, look: [0.55, 1.1, 0.5] },
  screen: { az: 2.2, el: 0.2, dist: 3.4, look: [0, 1.0, 0.62] },
};

export interface WorkSceneOptions {
  state?: WorkState;
  camera?: WorkCamera;
  auto?: boolean;
  /** Drag to orbit the camera. */
  interactive?: boolean;
  /** Multiplies camera distance; above 1 pulls the camera back for tight slots. */
  zoomOut?: number;
  /** Shifts the picture sideways by this fraction of the width (positive moves the scene right). */
  offsetX?: number;
  /** Adds the Claude companion and switches to the duo state loop. Timings are seconds per step. */
  duo?: boolean | { timings?: Partial<Record<DuoStep, number>> };
}

export interface WorkSceneController {
  setState(s: WorkState): void;
  setAuto(on: boolean): void;
  setCamera(c: WorkCamera): void;
  /** Drives the duo scene from outside (for example the Claude demo). `null` returns to the timed loop. */
  setDuoStep(step: DuoStep | null): void;
  getState(): WorkState;
  onState(fn: (s: WorkState) => void): () => void;
  dispose(): void;
}

const LAPTOP_POS = new THREE.Vector3(0, 0.77, 0.6);
const LAPTOP_TILT = -0.22; // follows the slope of the thighs

export function createWorkScene(container: HTMLElement, opts: WorkSceneOptions = {}): WorkSceneController {
  const coarse = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  const quality: "high" | "low" = coarse || container.clientWidth < 520 ? "low" : "high";

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === "high" ? 1.75 : 1.4));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 60);

  // ---- local studio environment: softboxes rendered into reflections, nothing fetched ----
  const envScene = new THREE.Scene();
  const envDispose: (() => void)[] = [];
  {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(30, 16, 12), new THREE.MeshBasicMaterial({ color: "#0d0e12", side: THREE.BackSide }));
    envScene.add(dome);
    envDispose.push(() => (dome.geometry.dispose(), (dome.material as THREE.Material).dispose()));
    const panel = (w: number, h: number, pos: number[], color: string, k: number) => {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(pos[0], pos[1], pos[2]);
      m.lookAt(0, 0.8, 0);
      envScene.add(m);
      envDispose.push(() => (m.geometry.dispose(), mat.dispose()));
    };
    panel(10, 6, [0.5, 6, 5], "#ffffff", 3.2); // key softbox
    panel(4, 6, [-6.5, 2.4, 3], "#dfe6ff", 1.1);
    panel(3, 5, [6.5, 1.6, 2], "#fff1e3", 0.7);
    panel(11, 3, [0, 3.5, -7], "#cfd9ff", 2.4); // rim
    panel(8, 8, [0, -3, 0], "#2a2d3a", 1.2);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.02, 0.1, 50);
  pmrem.dispose();
  envDispose.forEach((f) => f());
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.0;

  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 7, 4.5);
  key.castShadow = true;
  const sm = quality === "high" ? 2048 : 1024;
  key.shadow.mapSize.set(sm, sm);
  Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.6, bottom: -1.6, near: 1, far: 18 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 4;
  const fill = new THREE.DirectionalLight(0xe6ecff, 0.45);
  fill.position.set(-3, 3, 2);
  const front = new THREE.DirectionalLight(0xfff6ec, 0.7);
  front.position.set(0.5, 2.5, 8);
  const rim = new THREE.DirectionalLight(0xb9c8ff, 1.2);
  rim.position.set(-2, 3.5, -6);
  scene.add(key, fill, front, rim);

  // ---- the scene itself ----
  const assets = buildAssets();
  const bag = createBeanBag(quality);
  const laptop = createLaptop();
  const mascot = createSeatedMascot(assets, bag.surfaceY);
  laptop.object.position.copy(LAPTOP_POS);
  laptop.object.rotation.x = LAPTOP_TILT;
  scene.add(bag.object, mascot.object, laptop.object);
  const duo = opts.duo ? createClaudeOrb(quality) : null;
  if (duo) scene.add(duo.object);

  // Soft light from the screen onto the mascot's face and hands
  const glow = new THREE.PointLight(0xcfe0ff, 0.9, 3.2, 1.6);
  scene.add(glow);

  // Ground: only shadows show, plus a soft contact pool under the bean bag.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.26 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.001;
  floor.receiveShadow = true;
  scene.add(floor);
  const blobTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    grd.addColorStop(0, "rgba(0,0,0,0.85)");
    grd.addColorStop(0.55, "rgba(0,0,0,0.35)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.0), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0.8 }));
  blob.rotation.x = -Math.PI / 2;
  blob.position.set(0, 0.004, -0.1);
  scene.add(blob);

  // ---- state, camera, interaction ----
  const machine = new StateMachine();
  machine.auto = opts.auto ?? true;
  if (opts.duo) machine.useSequence(duoSequence(typeof opts.duo === "object" ? opts.duo.timings : undefined));
  if (opts.state) machine.set(opts.state);
  const offState = duo
    ? machine.onChange((st) => {
        if (st === "duo_done") duo.burst();
        else if (st === "duo_handoff") duo.pulse();
      })
    : () => {};
  let camName: WorkCamera = opts.camera ?? (opts.duo ? "duo" : "threeQuarter");
  const orbit = { yaw: 0, vel: 0, active: false, x: 0, applied: 0 };
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3(...WORK_CAMERAS[camName].look);
  const goal = new THREE.Vector3();
  const goalLook = new THREE.Vector3();
  let first = true;

  const interactive = opts.interactive ?? true;
  canvas.style.touchAction = interactive ? "pan-y" : "auto"; // vertical swipes still scroll the page
  canvas.style.cursor = interactive ? "grab" : "default";
  const down = (e: PointerEvent) => {
    orbit.active = true;
    orbit.x = e.clientX;
    orbit.vel = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const move = (e: PointerEvent) => {
    if (!orbit.active) return;
    const rot = -((e.clientX - orbit.x) / canvas.clientWidth) * Math.PI * 1.5;
    orbit.x = e.clientX;
    orbit.yaw += rot;
    orbit.vel = rot;
  };
  const up = (e: PointerEvent) => {
    orbit.active = false;
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    canvas.style.cursor = "grab";
  };
  if (interactive) {
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
  }

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.tx = THREE.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.2, 1.2);
    pointer.ty = THREE.MathUtils.clamp(-(((e.clientY - r.top) / r.height) * 2 - 1), -1.2, 1.2);
  };
  window.addEventListener("pointermove", onMove);

  const resize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (opts.offsetX) camera.setViewOffset(w, h, -w * opts.offsetX, 0, w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Render only while visible
  let visible = true;
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
  io.observe(container);

  // ---- loop ----
  let raf = 0;
  let last = performance.now();
  const t0 = last;
  const tmpGlow = new THREE.Vector3();
  const glowCol = new THREE.Color();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible) return;
    const t = (now - t0) / 1000;

    pointer.x = THREE.MathUtils.damp(pointer.x, pointer.tx, 5, dt);
    pointer.y = THREE.MathUtils.damp(pointer.y, pointer.ty, 5, dt);

    machine.update(dt);
    const p = machine.params;
    duo?.update(t, dt, p, camera);
    mascot.update(t, dt, p, laptop, pointer, machine.time, duo ?? undefined);
    bag.setSettle(p.bag);
    laptop.update(dt, t, machine.state, machine.time);

    // Screen glow: cool white, warming to green when a payment lands
    laptop.screenAnchor.getWorldPosition(tmpGlow);
    glow.position.copy(tmpGlow);
    glowCol.set(0xcfe0ff).lerp(new THREE.Color(0x9ff0c8), machine.state === "success" ? Math.min(1, machine.time / 0.8) : 0);
    glow.color.copy(glowCol);
    glow.intensity = THREE.MathUtils.damp(glow.intensity, machine.state === "success" ? 1.5 : 0.85, 4, dt);

    // Orbit: inertia after a drag, then the camera eases to its preset
    if (!orbit.active) {
      orbit.yaw += orbit.vel * 0.9;
      orbit.vel *= Math.exp(-dt * 6);
      if (Math.abs(orbit.vel) < 1e-4) orbit.vel = 0;
    }
    orbit.applied = orbit.active ? orbit.yaw : THREE.MathUtils.damp(orbit.applied, orbit.yaw, 16, dt);
    const c = WORK_CAMERAS[camName];
    const aspect = camera.aspect;
    const dist = c.dist * (opts.zoomOut ?? 1) * Math.max(1, 1.0 / aspect) * (aspect > 1.9 ? 0.92 : 1);
    const az = c.az + orbit.applied;
    const el = Math.max(c.el, 0.08);
    goal.set(Math.sin(az) * Math.cos(el) * dist, Math.max(0.35, c.look[1] + Math.sin(el) * dist), Math.cos(az) * Math.cos(el) * dist).add(new THREE.Vector3(c.look[0], 0, c.look[2]));
    goalLook.set(...c.look);
    if (first) {
      camPos.copy(goal);
      camLook.copy(goalLook);
      first = false;
    } else {
      const k = 1 - Math.exp(-dt * 3.2);
      camPos.lerp(goal, k);
      camLook.lerp(goalLook, k);
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  return {
    setState: (s) => machine.set(s),
    setAuto: (on) => machine.setAuto(on),
    setCamera: (c) => {
      camName = c;
      orbit.yaw = 0; // each camera starts from a clean orientation
      orbit.vel = 0;
    },
    setDuoStep: (step) => {
      if (!duo) return;
      if (step === null) {
        machine.setAuto(true);
        return;
      }
      machine.setAuto(false);
      const target: DuoState = DUO_STEP_STATE[step];
      if (machine.state === target && step === "done") machine.restart();
      else machine.set(target);
    },
    getState: () => machine.state,
    onState: (fn) => machine.onChange(fn),
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      offState();
      duo?.dispose();
      mascot.dispose();
      bag.dispose();
      laptop.dispose();
      disposeAssets(assets);
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      blob.geometry.dispose();
      (blob.material as THREE.Material).dispose();
      blobTex.dispose();
      envRT.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // release the GPU context now, not whenever the browser gets round to it
      canvas.remove();
    },
  };
}
