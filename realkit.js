/* MyShop v50: the Realistic look, shared parts: loads the packed models (GLB, meshopt) and textures (KTX2) from real/, and the shader pieces every material uses.
   Only loaded when the Realistic graphics are on, so phones on the other looks download none of it. */
import * as THREE from './three.module.min.js';
import { GLTFLoader, KTX2Loader, MeshoptDecoder, MeshoptSimplifier } from './real/lib.js';
export { THREE, MeshoptSimplifier };
const B = './real/';
let gl = null, kt = null;
export const TIME = { value: 0 };
export function kitInit(renderer) {
  if (kt) { return; }
  kt = new KTX2Loader().setTranscoderPath(B).setWorkerLimit(Math.min(4, navigator.hardwareConcurrency || 2)).detectSupport(renderer);
  gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
}
/* textures: one texture object per file at once (grey until it arrives), counted for the memory budget */
const TX = new Map(), WAIT = new Set(); export const MEM = { tex: 0, geo: 0, n: 0 };
let onLoad = () => {}; export const setOnLoad = f => { onLoad = f; };
const track = p => { WAIT.add(p); p.finally(() => { WAIT.delete(p); onLoad(); }); return p; };
export const busy = () => WAIT.size;
export async function settled() { while (WAIT.size) await Promise.allSettled([...WAIT]); }
const FLAT = (() => { const t = new THREE.DataTexture(new Uint8Array([128, 128, 204, 255]), 1, 1); t.needsUpdate = true; return t; })();
/* returns { value: texture }, a uniform that is filled in when the file is there */
export function tex(name, srgb, repeat, flat) {
  const k = name + (srgb ? 's' : ''); let u = TX.get(k);
  if (!u) { u = { value: flat || FLAT, ok: false }; TX.set(k, u);
    u.p = track(kt.loadAsync(B + 't/' + name + '.ktx2').then(t => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; u.value = t; u.ok = true;
      MEM.tex += (t.mipmaps || []).reduce((a, m) => a + m.data.byteLength, 0); MEM.n++; (u.on || []).forEach(f => f(t)); }).catch(e => console.warn('real: texture', name, e && e.message)));
  } return u;
}
/* several pictures of one size as the layers of one compressed texture array */
export async function loadArray(names) {
  const L = await track(Promise.all(names.map(n => kt.loadAsync(B + n + '.ktx2')))), a = L[0], mips = a.mipmaps.map((m, i) => { const one = m.data.byteLength, d = new Uint8Array(one * L.length); L.forEach((t, k) => d.set(new Uint8Array(t.mipmaps[i].data.buffer, t.mipmaps[i].data.byteOffset, one), k * one)); return { data: d, width: m.width, height: m.height }; });
  const t = new THREE.CompressedArrayTexture(mips, a.image.width, a.image.height, L.length, a.format, a.type); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true;
  MEM.tex += mips.reduce((s, m) => s + m.data.byteLength, 0); L.forEach(x => x.dispose()); return t;
}
export const onTex = (u, f) => { if (u.ok) f(u.value); else (u.on = u.on || []).push(f); };
const GL = new Map();
export function model(name) { let p = GL.get(name); if (!p) { p = track(gl.loadAsync(B + name + '.glb')); p.catch(e => console.warn('real: model', name, e && e.message)); GL.set(name, p); } return p; }
export const json = name => { let p = GL.get(name); if (!p) { p = track(fetch(B + name + '.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })); GL.set(name, p); } return p; };

/* a lighter copy of an index list for far away things (meshoptimizer) */
export function simplify(index, pos, ratio, err) {
  if (!MeshoptSimplifier.supported) return index; const I = index instanceof Uint32Array ? index : new Uint32Array(index);
  const [r] = MeshoptSimplifier.simplify(I, pos, 3, Math.floor(index.length * ratio / 3) * 3, err || .02, ['LockBorder']); return r;
}

/* ---------- shader pieces ----------
   weave(): cloth, skin or leather grain laid on in the model's own resting shape (three projections), so it has the same size everywhere and never swims when the body bends. */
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
  /* xyz: how the normal leans, in the model's axes; w: brightness of the thread round 1 */
  vec4 weave(sampler2D t, float k) {
    vec3 w = pow(abs(normalize(vOn)), vec3(6.)); w /= w.x + w.y + w.z; vec3 x = texture2D(t, vO.zy * k).xyz, y = texture2D(t, vO.xz * k).xyz, z = texture2D(t, vO.xy * k).xyz;
    x.xy = x.xy * 2. - 1.; y.xy = y.xy * 2. - 1.; z.xy = z.xy * 2. - 1.; vec3 s = sign(vOn);
    return vec4(vec3(0., x.y, x.x) * w.x + vec3(y.x, 0., y.y) * w.y + vec3(z.x, z.y, 0.) * w.z, (x.z * w.x + y.z * w.y + z.z * w.z) * 2.);
  }
  vec3 leanV(vec3 d) { vec3 ax = normalize(vAx), ay = normalize(vAy); return ax * d.x + ay * d.y + cross(ax, ay) * d.z; }
  vec3 uvLean(vec2 n, vec2 uv, vec3 N, vec3 P) { vec3 a = dFdx(P), b = dFdy(P); vec2 c = dFdx(uv), d = dFdy(uv); vec3 q = cross(b, N), r = cross(N, a); vec3 T = q * c.x + r * d.x, B = q * c.y + r * d.y; float m = max(dot(T, T), dot(B, B)); m = m == 0. ? 0. : inversesqrt(m); return (T * n.x + B * n.y) * m; }\n`,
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
