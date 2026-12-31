/* MyShop v50: the Realistic look, shared parts: loads the packed models (GLB, meshopt) and textures (KTX2) from real/, and the shader pieces every material uses.
   Only loaded when the Realistic graphics are on, so phones on the other looks download none of it. */
import * as THREE from './three.module.min.js';
import { GLTFLoader, KTX2Loader, MeshoptDecoder } from './real/lib.js';
export { THREE };
const B = './real/';
let gl = null, kt = null;
export const TIME = { value: 0 };
export function kitInit(renderer) {
  if (kt) { return; }
  kt = new KTX2Loader().setTranscoderPath(B).setWorkerLimit(Math.min(4, navigator.hardwareConcurrency || 2)).detectSupport(renderer);
  gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}
/* what is being loaded, and how much memory the pictures take */
const WAIT = new Set(); export const MEM = { tex: 0, geo: 0, n: 0 };
const track = p => { WAIT.add(p); p.finally(() => { WAIT.delete(p); }); return p; };
export const busy = () => WAIT.size;
export async function settled() { while (WAIT.size) await Promise.allSettled([...WAIT]); }
/* several pictures of one size as the layers of one compressed texture array */
export async function loadArray(names) {
  const L = await track(Promise.all(names.map(n => kt.loadAsync(B + n + '.ktx2')))), a = L[0], mips = a.mipmaps.map((m, i) => { const one = m.data.byteLength, d = new Uint8Array(one * L.length); L.forEach((t, k) => d.set(new Uint8Array(t.mipmaps[i].data.buffer, t.mipmaps[i].data.byteOffset, one), k * one)); return { data: d, width: m.width, height: m.height }; });
  const t = new THREE.CompressedArrayTexture(mips, a.image.width, a.image.height, L.length, a.format, a.type); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true;
  MEM.tex += mips.reduce((s, m) => s + m.data.byteLength, 0); L.forEach(x => x.dispose()); return t;
}
const GL = new Map();
export function model(name) { let p = GL.get(name); if (!p) { p = track(gl.loadAsync(B + name + '.glb')); p.catch(e => console.warn('real: model', name, e && e.message)); GL.set(name, p); } return p; }

/* ---------- shader pieces ---------- */
export const GLSL = {
  vPars: 'varying vec3 vO; varying vec3 vOn; varying vec3 vAx; varying vec3 vAy;\n',
  vMain: `vO = position; vOn = normal;
  #ifdef USE_SKINNING
    mat4 aS = skinWeight.x * getBoneMatrix(skinIndex.x) + skinWeight.y * getBoneMatrix(skinIndex.y) + skinWeight.z * getBoneMatrix(skinIndex.z) + skinWeight.w * getBoneMatrix(skinIndex.w);
    vAx = normalMatrix * (aS * vec4(1., 0., 0., 0.)).xyz; vAy = normalMatrix * (aS * vec4(0., 1., 0., 0.)).xyz;
  #elif defined(USE_INSTANCING)
    vAx = normalMatrix * (mat3(instanceMatrix) * vec3(1., 0., 0.)); vAy = normalMatrix * (mat3(instanceMatrix) * vec3(0., 1., 0.));
  #else
    vAx = normalMatrix * vec3(1., 0., 0.); vAy = normalMatrix * vec3(0., 1., 0.);
  #endif\n`,
  fPars: `varying vec3 vO; varying vec3 vOn; varying vec3 vAx; varying vec3 vAy;
  float h31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float vnoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p) { return vnoise(p) * .55 + vnoise(p * 2.1 + 7.) * .28 + vnoise(p * 4.3 + 3.) * .17; }
  vec3 leanV(vec3 d) { vec3 ax = normalize(vAx), ay = normalize(vAy); return ax * d.x + ay * d.y + cross(ax, ay) * d.z; }\n`,
};
/* adds shader code to a standard/physical material: o.v, o.f = more declarations; o.vm = vertex body; o.color, o.rough, o.normal, o.light(replace the light falloff), o.end */
export function patch(m, key, uni, o) {
  m.userData.keep = true; m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL.vPars + (o.v || '')).replace('#include <project_vertex>', GLSL.vMain + (o.vm || '') + '\n#include <project_vertex>');
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL.fPars + (o.f || ''));
    if (o.color) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + o.color);
    if (o.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + o.rough);
    if (o.metal) f = f.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + o.metal);
    if (o.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.normal);
    if (o.emis) f = f.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + o.emis);
    if (o.direct) f = f.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', o.direct).replace('reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += dotNL * directLight.color *'));
    if (o.end) f = f.replace('#include <opaque_fragment>', o.end + '\n#include <opaque_fragment>');
    f = f.replace('#include <opaque_fragment>', 'outgoingLight = min(max(outgoingLight, vec3(0.)), vec3(12.));\n#include <opaque_fragment>');
    s.fragmentShader = f; if (o.seen) o.seen(s); };
  return m;
}
