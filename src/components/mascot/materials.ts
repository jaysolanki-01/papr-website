import * as THREE from "three";

/**
 * Adds a procedural micro-bump (fabric weave, skin pores, rubber grain) in object space, so it needs
 * no texture files and has no UV seams. `freq` is cells per unit, `amp` the relief height in units.
 */
export function addMicroBump(mat: THREE.MeshPhysicalMaterial, freq: number, amp: number) {
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObjPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vObjPos;
float h31(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y), f.z);
}`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
{
  float fade = 1.0 - smoothstep(0.35, 0.9, length(fwidth(vObjPos)) * ${freq.toFixed(1)});
  float h = (vnoise(vObjPos * ${freq.toFixed(1)}) + 0.5 * vnoise(vObjPos * ${(freq * 2.3).toFixed(1)})) * ${amp.toFixed(5)} * fade;
  vec3 sx = dFdx(-vViewPosition); vec3 sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, normal); vec3 r2 = cross(normal, sx);
  float det = dot(sx, r1);
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  normal = normalize(abs(det) * normal - grad);
}`,
      );
  };
  mat.customProgramCacheKey = () => `microbump-${freq}-${amp}`;
}

const C = (hex: string) => new THREE.Color(hex);

/** One material per component, each with its own response. Shared by every part that uses it. */
export function createMaterials() {
  const skin = new THREE.MeshPhysicalMaterial({
    color: C("#f0cf99"),
    roughness: 0.66,
    sheen: 0.7,
    sheenColor: C("#ffd9b3"),
    sheenRoughness: 0.55,
    clearcoat: 0.06,
    clearcoatRoughness: 0.7,
    envMapIntensity: 0.8,
  });
  addMicroBump(skin, 150, 0.0005);

  const shell = new THREE.MeshPhysicalMaterial({
    color: C("#cf2029"),
    roughness: 0.34,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.1,
  });
  const cushion = new THREE.MeshPhysicalMaterial({
    color: C("#86121a"),
    roughness: 0.88,
    sheen: 0.8,
    sheenColor: C("#ff4d55"),
    sheenRoughness: 0.7,
    envMapIntensity: 0.6,
  });
  addMicroBump(cushion, 110, 0.001);
  const hinge = new THREE.MeshPhysicalMaterial({ color: C("#2c2f3d"), roughness: 0.38, metalness: 0.75, envMapIntensity: 1.2 });

  const hoodie = new THREE.MeshPhysicalMaterial({
    color: C("#d8232c"),
    roughness: 0.9,
    sheen: 1,
    sheenColor: C("#ff4d55"),
    sheenRoughness: 0.55,
    envMapIntensity: 0.7,
  });
  addMicroBump(hoodie, 80, 0.0019);
  const trousers = new THREE.MeshPhysicalMaterial({
    color: C("#efe3cf"),
    roughness: 0.92,
    sheen: 0.8,
    sheenColor: C("#fff5e6"),
    sheenRoughness: 0.6,
    envMapIntensity: 0.7,
  });
  addMicroBump(trousers, 80, 0.0016);

  const upper = new THREE.MeshPhysicalMaterial({ color: C("#f4f1ea"), roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 0.9 });
  addMicroBump(upper, 95, 0.0012);
  const sole = new THREE.MeshPhysicalMaterial({ color: C("#fbfaf6"), roughness: 0.78, envMapIntensity: 0.8 });
  addMicroBump(sole, 130, 0.0007);
  const stripe = new THREE.MeshPhysicalMaterial({ color: C("#a3161e"), roughness: 0.55, clearcoat: 0.2, envMapIntensity: 0.8 });
  const lace = new THREE.MeshPhysicalMaterial({ color: C("#f7f5ef"), roughness: 0.85, sheen: 0.6, sheenColor: C("#ffffff"), envMapIntensity: 0.6 });

  const eye = new THREE.MeshPhysicalMaterial({ color: C("#08080c"), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.6 });
  const red = new THREE.MeshPhysicalMaterial({ color: C("#e5383b"), roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.9 });
  const white = new THREE.MeshPhysicalMaterial({ color: C("#f6f5f2"), roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.9 });

  return { skin, shell, cushion, hinge, hoodie, trousers, upper, sole, stripe, lace, eye, red, white };
}

export type MascotMaterials = ReturnType<typeof createMaterials>;
