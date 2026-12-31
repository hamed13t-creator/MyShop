/* MyShop v50: the special things of the Realistic look: glass, water with moving light, table cloths, the scuffed warehouse floor, dust in the light, the ground and trees around the building. */
import { THREE, patch, TIME, GLSL } from './realkit.js';
import { surf, codeOf, roomMat } from './realmat.js';
import { kit } from './realkit3.js';
const own = m => { m.userData.own = true; m.userData.keep = true; m.userData.real = 1; return m; };
/* glass: clear when you look straight through it, a mirror of the sky at a flat angle; the reflection is not dimmed by the transparency */
export function glassMat(o, c) {
  const k = o == null ? .16 : o, m = new THREE.MeshStandardMaterial({ color: c || '#DCEBEC', roughness: .04, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true }); m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  return own(patch(m, 'glass', { uK: { value: k } }, { f: 'uniform float uK;\n', rough: 'roughnessFactor = .03 + .05 * smoothstep(.45, .8, fbm(vO * 2.1));',
    end: `{ float nv = abs(dot(normalize(normal), normalize(vViewPosition))), F = .05 + .95 * pow(1. - nv, 5.); float a = uK * (.35 + .65 * (1. - nv)); outgoingLight = reflectedLight.directSpecular + reflectedLight.indirectSpecular * (1. + F * 1.6) + (reflectedLight.indirectDiffuse + reflectedLight.directDiffuse) * a * .35; diffuseColor.a = clamp(a * .55 + F * .5, 0., .92); }` })); }
export function glass(par, w, h, d, x, y, z, o) { const g = new THREE.BoxGeometry(w, h, d); g.userData.own = true; const q = new THREE.Mesh(g, glassMat(o && o.k || .14)); q.position.set(x, y, z); q.renderOrder = 3; q.userData.glass = 1; par.add(q); return q; }
/* water in a tank: the back, the floor and the sides glow with moving nets of light (caustics), the surface shimmers */
const CAU = `float cau(vec2 p) { float t = uTime * .55, s = 0.; mat2 r = mat2(.8, .6, -.6, .8); for (int i = 0; i < 3; i++) { p = r * p * 1.35 + 1.7; vec2 q = p + vec2(sin(t + p.y * 1.7), cos(t * 1.2 + p.x * 1.9)) * .45; s += 1. - abs(sin(q.x) * cos(q.y)) * 1.9; } s = max(s / 3., 0.); return s * s * s * 2.2; }\n`;
export function water(par, w, h, d, x, y, z, dirty) {
  const g = new THREE.BoxGeometry(w, h, d); g.userData.own = true; const m = new THREE.MeshStandardMaterial({ color: dirty ? '#6E8446' : '#4FA9C4', roughness: .06, transparent: true, depthWrite: false, premultipliedAlpha: true }); m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  own(patch(m, 'water', { uTime: TIME, uH: { value: h }, uDirt: { value: dirty ? 1 : 0 } }, { f: 'uniform float uTime, uH, uDirt;\n' + CAU, end: `{ float nv = abs(dot(normalize(normal), normalize(vViewPosition))), F = .04 + .96 * pow(1. - nv, 5.), top = smoothstep(.0, 1., vO.y / uH + .5); vec3 V = normalize(vViewPosition);
      float c = cau(vO.xz * 5. + V.xy * 1.2 + vO.y * 1.5) * (.4 + .6 * (1. - top)); float a = mix(.2, .62, uDirt) + (1. - top) * .08; vec3 body = diffuseColor.rgb * (.55 + .6 * top) * (reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.02)) * .55 + .28);
      outgoingLight = body * a + vec3(.75, .95, 1.) * c * .12 * (1. - uDirt * .7) + reflectedLight.directSpecular + reflectedLight.indirectSpecular * (1. + F * 2.); diffuseColor.a = clamp(a + F * .35, 0., .95); }` }));
  const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.renderOrder = 3; par.add(q); return q;
}
/* a round cloth on a table (r .58, top .79): it lies flat and falls in soft folds */
const CL = new Map();
export function cloth(par, map, side, color) {
  let g = CL.get('g'); if (!g) { const P = [], U = [], I = [], n = 96, R = [0, .2, .4, .56, .592, .6, .605, .61, .615]; R.forEach((r, j) => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, f = Math.max(0, j - 4) / 4, w = Math.cos(a * 12) * .035 * f + Math.cos(a * 7 + 1) * .012 * f, q = r + w; P.push(Math.cos(a) * q, .806 - (j < 4 ? 0 : j === 4 ? .008 : .02 + f * .24 + Math.cos(a * 12) * .01 * f), Math.sin(a) * q); const u = r * 1.02 + f * .2; U.push(.5 + Math.cos(a) * u * .62, .5 + Math.sin(a) * u * .62); } });
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); CL.set('g', g); }
  const k = (map ? map.id : '') + (color || ''); let m = CL.get(k); if (!m) { m = surf('linen', { map, color: color || '#fff', side: THREE.DoubleSide }); m.userData.real = 1; CL.set(k, m); if (map) map.wrapS = map.wrapT = THREE.RepeatWrapping; }
  const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; par.add(q); return q;
}
/* the warehouse floor: marks on real concrete: tyre tracks to the delivery door, scuffs, a yellow lane, stains */
let WF = null;
export function whFloor() {
  if (WF) return WF; const c = document.createElement('canvas'); c.width = 2048; c.height = 1536; const q = c.getContext('2d'); let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, X = x => (x + 4) * 256, Z = z => (z + 3) * 256; q.fillStyle = '#C6C3BC'; q.fillRect(0, 0, 2048, 1536);
  for (let i = 0; i < 90; i++) { const x = R() * 2048, y = R() * 1536, r = 60 + R() * 260, g = q.createRadialGradient(x, y, 0, x, y, r), k = R() > .5 ? '96,90,82' : '232,228,220'; g.addColorStop(0, `rgba(${k},${.05 + R() * .09})`); g.addColorStop(1, `rgba(${k},0)`); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); }
  q.strokeStyle = 'rgba(70,66,60,.5)'; q.lineWidth = 5; [[0, 768, 2048, 768], [682, 0, 682, 1536], [1365, 0, 1365, 1536]].forEach(([a, b, d, e]) => { q.beginPath(); q.moveTo(a, b); q.lineTo(d, e); q.stroke(); });       // the joints of the slabs
  q.fillStyle = 'rgba(224,168,28,.86)'; [[1.45, -3, .07, 5.3], [3.98, -3, .07, 3.6]].forEach(([x, z, w, d]) => q.fillRect(X(x), Z(z), w * 256, d * 256)); q.fillRect(X(-3.0), Z(2.23), 4.52 * 256, .07 * 256);
  const track = (P, w, a) => { for (const o of [-w, w]) for (let n = 0; n < 420; n++) { const u = n / 420, i = Math.min(P.length - 2, u * (P.length - 1) | 0), f = u * (P.length - 1) - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, z = P[i][1] + (P[i + 1][1] - P[i][1]) * f, an = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); q.save(); q.translate(X(x - Math.sin(an) * o), Z(z + Math.cos(an) * o)); q.rotate(an); q.fillStyle = `rgba(38,34,32,${a * (.35 + .65 * Math.abs(Math.sin(u * 9 + o)))})`; for (let k = -2; k <= 2; k++) q.fillRect(-2 + (k & 1 ? 2 : 0), k * 5, 4, 3.4); q.restore(); } };
  const cv = (p0, p1, p2, p3) => Array.from({ length: 24 }, (_, i) => { const t = i / 23, u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
  track(cv([2.7, -3], [2.75, -.5], [2.6, .9], [-.4, 1.3]), .19, .5); track(cv([2.95, -3], [2.9, 0], [2.4, 1.7], [-3.2, 1.7]), .19, .4); track(cv([2.5, -3], [2.5, -1], [3.4, .6], [3.3, 2.4]), .19, .42); track(cv([1.9, 1], [.5, .7], [-1.5, .8], [-3.0, .7]), .17, .3);
  for (let i = 0; i < 260; i++) { const x = R() * 2048, y = R() * 1536, a = R() * 6.3, l = 8 + R() * 70; q.strokeStyle = R() > .4 ? `rgba(52,47,43,${.08 + R() * .22})` : `rgba(240,236,228,${.1 + R() * .2})`; q.lineWidth = .8 + R() * 2.6; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l * .5 + R() * 9, y + Math.sin(a) * l * .5 + R() * 9, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); }
  for (let i = 0; i < 9; i++) { const x = X(1.7 + R() * 2), y = Z(-2.6 + R() * 4.6), r = 10 + R() * 26; const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(34,30,30,.34)'); g.addColorStop(.7, 'rgba(34,30,30,.2)'); g.addColorStop(1, 'rgba(34,30,30,0)'); q.fillStyle = g; q.beginPath(); q.ellipse(x, y, r, r * .7, R() * 3, 0, 7); q.fill(); }
  WF = new THREE.CanvasTexture(c); WF.colorSpace = THREE.SRGBColorSpace; WF.anisotropy = 8; WF.userData = { floor: 'wh', keep: 1, map: 1 }; WF.dispose = () => {}; return WF;
}
/* a little dust that floats in the light: few, small and faint */
let MO = null;
export function motes(scene, k, eve) {
  if (!MO) { const n = 150, P = new Float32Array(n * 3), A = new Float32Array(n * 2); for (let i = 0; i < n; i++) { P[i * 3] = Math.random() * 8 - 4; P[i * 3 + 1] = .4 + Math.random() * 3.2; P[i * 3 + 2] = Math.random() * 5.6 - 2.8; A[i * 2] = Math.random() * 6.3; A[i * 2 + 1] = .5 + Math.random(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aM', new THREE.BufferAttribute(A, 2));
    MO = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: TIME, uK: { value: 1 }, uC: { value: new THREE.Color('#FFE9C8') } }, vertexShader: 'uniform float uTime; attribute vec2 aM; varying float vA; void main() { vec3 p = position + vec3(sin(uTime * .11 + aM.x) * .5, sin(uTime * .07 + aM.x * 2.) * .35, cos(uTime * .09 + aM.x * 1.7) * .5); vA = (.5 + .5 * sin(uTime * .8 * aM.y + aM.x * 5.)) * aM.y; vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(16. * aM.y / -q.z, 1., 5.); }', fragmentShader: 'uniform float uK; uniform vec3 uC; varying float vA; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(uC, 1.) * smoothstep(1., .1, d) * vA * uK * .22; }' }));
    MO.frustumCulled = false; MO.raycast = () => {}; MO.renderOrder = 5; MO.name = 'FX_Dust'; }
  MO.material.uniforms.uK.value = eve ? k * .5 : k; if (MO.parent !== scene) scene.add(MO);
}
/* the ground the building stands on: paving, then grass that fades into the picture behind it, with trees and bushes round the far side */
export function around() {
  const G = new THREE.Group(); G.name = 'SM_Ground'; const disc = (r0, r1, y, cls, color, a0, a1, key) => { const m = surf(cls, { color }); m.transparent = true; const f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>\n gl_FragColor.a = 1. - smoothstep(${a0}, ${a1}, length(vO.xz) + (fbm(vO * .8) - .5) * ${key === 'gr' ? '3.' : '.3'});`); }; m.customProgramCacheKey = () => 'ground' + key;
    const g = new THREE.CircleGeometry(r1, 72); g.rotateX(-Math.PI / 2); const q = new THREE.Mesh(g, m); q.position.y = y; q.receiveShadow = true; q.renderOrder = key === 'gr' ? -3 : -2; q.raycast = () => {}; G.add(q); };
  disc(0, 30, -.2, 'grass', '#7E9A58', '17.', '29.', 'gr'); disc(0, 9.6, -.17, 'paving', '#B9B0A1', '9.2', '9.5', 'pv');
  const T = new THREE.Group(), put = (n, a, r, s) => kit(n, T, { x: Math.sin(a) * r, y: -.2, z: Math.cos(a) * r, s, ry: a * 7, skip: 1 });
  for (let i = 0; i < 15; i++) { const a = Math.PI + (i - 7) * .3 + Math.sin(i * 5) * .07; put(i % 2 ? 'TreeA' : 'TreeB', a, 14.5 + (i * 7 % 5) * 1.1, 2.0 + (i * 3 % 4) * .22); } for (let i = 0; i < 16; i++) put('Bush', Math.PI + (i - 7.5) * .28, 12.4 + (i * 5 % 4) * .5, 2.2 + i % 3 * .5);
  mergeStatic(T, G); let last = 9, Z = new THREE.Matrix4().makeScale(0, 0, 0);
  G.userData.clear = cam => { const a = Math.atan2(cam.position.x, cam.position.z); if (Math.abs(a - last) < .03) return; last = a; const x = Math.sin(a), z = Math.cos(a);      // no tree between the eye and the room
    G.children.forEach(o => { if (!o.isInstancedMesh) return; o.userData.at.forEach((m, i) => o.setMatrixAt(i, m.elements[12] * x + m.elements[14] * z > 1 ? Z : m)); o.instanceMatrix.needsUpdate = true; }); };
  return G;
}
function mergeStatic(T, G) {                            // every tree is an instance of the same few meshes: 2 kinds of trees and a bush = a handful of draw calls
  T.updateMatrixWorld(true); const by = new Map(); T.children.forEach(o => { const k = o.name; if (!by.has(k)) by.set(k, []); by.get(k).push(o); });
  by.forEach((L, k) => { L[0].children.forEach((c, i) => { if (/iron/.test(c.material.userData.mc) || (c.material.userData.mc === 'metal')) return; const g = c.geometry, n = g.attributes.position.count, C = new Float32Array(n * 3), X = new Uint8Array(n * 4), out = [0, 0, 0]; codeOf(g, c.material, new THREE.Matrix4(), out); const q = c.material.color; for (let v = 0; v < n; v++) { C[v * 3] = q.r; C[v * 3 + 1] = q.g; C[v * 3 + 2] = q.b; X[v * 4] = out[0]; X[v * 4 + 1] = out[1]; X[v * 4 + 2] = 90; X[v * 4 + 3] = g.attributes.ao.getX(v) * 255; }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', g.attributes.position); b.setAttribute('normal', g.attributes.normal); b.setIndex(g.index); b.setAttribute('color', new THREE.BufferAttribute(C, 3)); b.setAttribute('aX', new THREE.BufferAttribute(X, 4)); b.setAttribute('aE', new THREE.BufferAttribute(new Uint8Array(n), 1, true));
    const im = new THREE.InstancedMesh(b, roomMat(false), L.length); L.forEach((o, j) => im.setMatrixAt(j, o.matrixWorld)); im.receiveShadow = true; im.castShadow = false; im.raycast = () => {}; im.name = 'SM_' + k + 'Far'; im.frustumCulled = false; im.userData.at = L.map(o => o.matrixWorld.clone()); G.add(im); }); });
}
