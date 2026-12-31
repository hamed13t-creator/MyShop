/* MyShop v50: the Realistic look's surfaces. One shader draws every wall, floor, shelf and box: the vertex colours the game already uses give the colour,
   photos of real wood, brick, metal, cloth... (22 layers of one texture array) give the grain, the roughness and the small bumps.
   Each vertex carries what it is made of (aX: surface, grain direction, a random shift, baked shade) so a whole room part still draws in one call. */
import { THREE, patch, loadArray, TIME } from './realkit.js';
/* name: [layer, size of the picture in units, bumps, roughness x, roughness +, metal, how much the picture's light and dark shows, soft fuzz, grain turned] */
export const CLS = {
  paint: [17, 1.9, .55, .45, .27, 0, .3, 0, 1], wood: [1, 1.5, .8, .62, .16, 0, 1, 0, 0], planks: [2, 3.0, .7, .75, .12, 0, .95, 0, 1], metal: [3, 1.1, .5, .75, 0, 1, .7, 0, 1], plastic: [4, 1.1, .35, .55, .12, 0, .12, 0, 0],
  linen: [5, .55, 1, 1, .02, 0, .8, .5, 0], leather: [6, .8, 1.1, .8, .04, 0, .6, 0, 0], brick: [7, 2.4, 1.1, 1.15, .1, 0, .9, 0, 1], concrete: [8, 3.6, .7, .85, .06, 0, .8, 0, 0], card: [9, 1.0, .7, 1.1, .08, 0, .9, .1, 0],
  asphalt: [10, 2.6, 1, 1.15, .08, 0, 1, 0, 0], paving: [11, 4.4, 1, 1, .12, 0, .9, 0, 0], tile: [12, 2.6, .8, .7, .03, 0, .8, 0, 0], marble: [13, 3.4, .2, 1, .07, 0, .55, 0, 0], velvet: [14, .7, .7, .9, .05, 0, .75, 1.6, 0], grass: [15, 2.4, 1.2, 1, .1, 0, 1, .4, 0],
  corr: [16, 2.6, .9, .9, .06, 0, .8, 0, 0], roof: [18, 2.2, 1, 1, .1, 0, 1, 0, 1], carpet: [19, 1.0, 1.1, 1.1, .2, 0, .9, .7, 0], bark: [20, .9, 1, 1.1, .2, 0, .8, 0, 0], plaster: [0, 2.6, .55, .7, .42, 0, .4, 0, 0],
  leaf: [4, .5, .5, .5, .2, 0, .35, .15, 0], china: [4, 1.4, .1, .22, .02, 0, .05, 0, 0], food: [0, .35, .6, .55, .2, 0, .5, .15, 0], rubber: [6, .5, .5, .5, .55, 0, .3, 0, 0], ftile: [12, 7.6, .7, .8, .05, 0, .85, 0, 0], steel: [3, 1.2, .5, .55, .02, 1, .4, 0, 0], print: [4, 1.2, .2, .5, .25, 0, .05, 0, 0], foliage: [4, .5, .5, .5, .25, 0, .35, .3, 0]
};
const NAMES = Object.keys(CLS), IX = Object.fromEntries(NAMES.map((k, i) => [k, i])), N = NAMES.length;
const uA = { value: null }, uP = { value: NAMES.map(k => { const c = CLS[k]; return new THREE.Vector4(c[0], 1 / c[1], c[2], c[7]); }) }, uQ = { value: NAMES.map(k => { const c = CLS[k]; return new THREE.Vector4(c[3], c[4], c[5], c[6] + (c[8] ? 10 : 0)); }) };
export const uWet = { value: 0 };
const PARS = `uniform mediump sampler2DArray tA; uniform vec4 uP[${N}]; uniform vec4 uQ[${N}]; vec4 sP, sQ, sT; vec3 sN; float sNz;
  vec4 surfTex(vec3 p, vec3 n, float ax, float L, float turn) {           // three projections, the grain runs along the long side of the thing
    if (ax < .5) { p = p.yxz; n = n.yxz; } else if (ax > 1.5) { p = p.xzy; n = n.xzy; }
    vec3 w = pow(abs(n), vec3(8.)); w /= w.x + w.y + w.z; vec2 a = p.zy, b = p.xz, c = p.xy; if (turn > .5) { a = a.yx; b = b.yx; c = c.yx; }
    vec4 A = texture(tA, vec3(a, L)), B = texture(tA, vec3(b, L)), C = texture(tA, vec3(c, L)); A.xy = A.xy * 2. - 1.; B.xy = B.xy * 2. - 1.; C.xy = C.xy * 2. - 1.; if (turn > .5) { A.xy = A.yx; B.xy = B.yx; C.xy = C.yx; }
    vec3 l = vec3(0., A.y, A.x) * w.x + vec3(B.x, 0., B.y) * w.y + vec3(C.x, C.y, 0.) * w.z; sN = ax < .5 ? l.yxz : ax > 1.5 ? l.xzy : l; return A * w.x + B * w.y + C * w.z; }\n`;
const COLOR = (cl, map) => `{ int k = ${cl == null ? 'int(vX.x + .5)' : cl}; float gx = ${cl == null ? 'vX.y' : 'uGx'}; sP = uP[k]; sQ = uQ[k]; float turn = sQ.w > 5. ? 1. : 0.; sQ.w -= turn * 10.; float rnd = ${cl == null ? 'vX.z' : '0.'}, bk = ${cl == null ? 'vX.w' : '1.'}, ed = ${cl == null ? 'vE' : '0.'};
  vec3 n0 = normalize(vOn); sT = surfTex(vO * sP.y + rnd * vec3(7.3, 3.1, 5.7), n0, gx, sP.x, turn); float lr = sT.z * sT.z * 4.; sNz = fbm(vO * .55 + rnd * 3.); float nf = vnoise(vO * 5.);
  vec3 c0 = diffuseColor.rgb; c0 = clamp(c0, vec3(.012), vec3(.86)); float lum = dot(c0, vec3(.21, .72, .07));
  float dk = clamp((1. - lr) * sQ.w, -1., 1.); vec3 c1 = c0 * mix(1., lr, sQ.w); c1 = mix(c1, c1 * mix(vec3(1.), pow(max(c0 / max(lum, .02), vec3(.05)), vec3(.35)), .8), max(dk, 0.));     // the dark of the grain is a richer colour, not grey
  if (sP.x > 6.5 && sP.x < 7.5) c1 = mix(c1, vec3(.42, .39, .35) * (.7 + .3 * nf), smoothstep(1.35, 2.2, lr));                       // mortar
  c1 *= .93 + .14 * sNz; float wear = ed * smoothstep(.45, .8, nf * .6 + sNz * .6); if (sQ.z < .5 && sP.w < .3) c1 = mix(c1, mix(c1 * 1.35, vec3(.5, .42, .34), .35), wear * .55);
  c1 *= mix(.55 + .45 * bk, 1., .0); diffuseColor.rgb = c1; }`;
const ROUGH = (o) => `roughnessFactor = clamp((sT.w * sQ.x + sQ.y) * ${o && o.rough ? o.rough.toFixed(2) : '1.'} + (sNz - .5) * .22, .045, 1.);`;
const METAL = `metalnessFactor = sQ.z;`;
const NORMAL = `normal = normalize(normal + leanV(sN) * sP.z * faceDirection);`;
const END = `{ float nv = saturate(dot(normal, normalize(vViewPosition))); outgoingLight += sP.w * diffuseColor.rgb * pow(1. - nv, 2.5) * (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse) / max(diffuseColor.rgb, vec3(.02)) * .55; }`;
const uni = o => Object.assign({ tA: uA, uP, uQ, uTime: TIME }, o || {});
/* the shared material of all merged meshes */
const V = 'uniform float uTime; attribute vec4 aX; attribute float aE; flat varying vec4 vX; varying float vE;\n', VM = `vX = vec4(aX.x, aX.y, aX.z / 255., aX.w / 255.); vE = aE; if (aX.x > ${IX.foliage}. - .5 && aX.x < ${IX.foliage}. + .5) { float hh = clamp(position.y * .35, 0., 1.); transformed += vec3(sin(uTime * 1.3 + position.x * 1.7 + position.z) + .5 * sin(uTime * 4.1 + dot(position, vec3(9.))), .35 * sin(uTime * 3.3 + position.x * 11.), cos(uTime * 1.1 + position.z * 1.9 + position.x)) * .014 * hh; }`;      // leaves out of doors move in the wind
export const SUPER = {}, once = (k, f) => SUPER[k] || (SUPER[k] = f());
export const roomMat = two => once('room' + !!two, () => patch(new THREE.MeshStandardMaterial({ vertexColors: true, side: two ? THREE.DoubleSide : THREE.FrontSide }), 'room', uni(), { v: V, vm: VM, f: PARS.replace('uniform', 'flat varying vec4 vX; varying float vE; uniform'), color: COLOR(), rough: ROUGH(), metal: METAL, normal: NORMAL, end: END }));
/* a material for a flat thing with its own picture or colour (floors, wall patterns, rugs) */
export function surf(cls, o) { o = o || {}; const m = new THREE.MeshStandardMaterial({ color: o.color || '#fff', map: o.map || null, transparent: !!o.transparent, side: o.side || THREE.FrontSide }); const i = IX[cls];
  return patch(m, 'surf' + cls + (o.rough || ''), uni({ uGx: { value: o.axis == null ? 0 : o.axis } }), { f: 'uniform float uGx;\n' + PARS, color: COLOR(i), rough: ROUGH(o), metal: METAL, normal: NORMAL, end: END }); }
export async function loadSurf() { if (!uA.value) uA.value = await loadArray(Array.from({ length: 22 }, (_, i) => 's/N_' + String(i).padStart(2, '0'))); }

/* what is a thing made of? The builders can say it (material.userData.mc); if they don't, its colour, shine and size tell. */
const HS = {}, GUESS = new WeakMap(), BX = new THREE.Vector3();
function size(g) { if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox.getSize(BX); }
export function classOf(m, g) {
  if (m.userData.mc) return m.userData.mc; if (m.userData.brick) return 'brick'; const s = size(g), big = [s.x, s.y, s.z].sort((a, b) => b - a); if (big[1] > 2.4 && m.roughness > .5) return s.y < .9 && s.x > 2.4 && s.z > 2.4 ? 'concrete' : 'plaster';
  let c = GUESS.get(m); if (c) return c; m.color.getHSL(HS, THREE.SRGBColorSpace); const h = HS.h * 360, sa = HS.s, l = HS.l;
  if (m.metalness > .2) c = 'metal'; else if (m.roughness < .32) c = 'china'; else if (h > 14 && h < 42 && sa > .22 && sa < .86 && l > .1 && l < .7) c = 'wood'; else if (h > 78 && h < 165 && sa > .3 && l < .6) c = 'leaf'; else if (sa < .12 && l < .35) c = 'plastic'; else c = 'paint';
  GUESS.set(m, c); return c;
}
const v = new THREE.Vector3(), e = new THREE.Matrix4();
/* the numbers for one mesh that is about to be merged: [surface, axis of its long side in the merged group, shift] */
export function codeOf(g, m, mat, out) { const cl = classOf(m, g), s = size(g), E = mat.elements, L = [s.x * Math.hypot(E[0], E[1], E[2]), s.y * Math.hypot(E[4], E[5], E[6]), s.z * Math.hypot(E[8], E[9], E[10])], i = L[0] > L[1] ? (L[0] > L[2] ? 0 : 2) : L[1] > L[2] ? 1 : 2; const a = [Math.abs(E[i * 4]), Math.abs(E[i * 4 + 1]), Math.abs(E[i * 4 + 2])];
  out[0] = IX[cl] == null ? 0 : IX[cl]; out[1] = a[0] > a[1] ? (a[0] > a[2] ? 0 : 2) : a[1] > a[2] ? 1 : 2; out[2] = /^(plaster|concrete|paving|asphalt|grass|brick|planks|tile|ftile)$/.test(cl) ? 0 : Math.abs(Math.round((E[12] * 71 + E[13] * 131 + E[14] * 197) * 10)) % 256; return out; }
