/* MyShop v53: what lies behind the lounge, for every look: the river (its banks, hills and moving water), the balcony over it with its seats and lamps, and the lounge's glass front.
   river.js adds the detailed pieces of the Realistic look; room3d.js hands over its drawing kit. */
import * as THREE from './three.module.min.js';
import { X } from './cityplan.js';
export const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, H = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const N2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (H(i, j) * (1 - a) + H(i + 1, j) * a) * (1 - b) + (H(i, j + 1) * (1 - a) + H(i + 1, j + 1) * a) * b; };
/* the plan (x along the street, z away from it): the water level, where the land begins, how far the balcony reaches, the middle of the river, half its width */
export const WL = -1.75, EDGE = 3.5, DECK = 6.5, LEFT = -80, RIGHT = 84, mid = x => 13.4 - 2.2 * Math.cos((x - 1) * .07) + .6 * Math.sin(x * .21), half = x => 4.4 + .5 * Math.sin(x * .16 + 2);
export const WT = { value: 0 };                           // the water's own time
const BOAT = new THREE.Vector3();
export function height(x, z) {
  const d = z - mid(x), w = half(x) + .35 * (N2(x * .7, z * .7) - .5) * 2, e = Math.abs(d) - w;
  if (e < 0) return WL - .15 - 1.1 * (1 - ss(-w, 0, e)) - .25 * ss(0, 1.2, -e);
  if (d < 0) return WL - .15 + 1.55 * ss(-.2, 3.6, e) + .1 * N2(x * .5, z * .5) * ss(1, 3, e);
  const hill = N2(x * .045 + 3, z * .05) * .75 + N2(x * .1 + 9, z * .11) * .25;
  return WL - .15 + .75 * ss(-.2, 2.2, e) + .35 * N2(x * .3, z * .3) * ss(1, 5, e) + ss(5, 46, e) * (2.2 + 13 * Math.max(0, hill - .22)) + ss(48, 84, e) * 15 * N2(x * .035 + 21, z * .02);
}
/* the river's side of the side street: a stone edge, and the bridge that takes the cars over (b0..b1: the road). box: from corner to corner */
export function bridge(box, g, b0, b1) {
  const a = b0 - .9, b = b1 + .9, z0 = EDGE - .1, z1 = 32; box(g, LEFT, a, -2, -.03, EDGE - .12, EDGE + .1, 'concrete', '#D8D1C1'); box(g, b, RIGHT, -2, -.03, EDGE - .12, EDGE + .1, 'concrete', '#D8D1C1');
  box(g, a, b, -.62, -.16, z0, z1, 'concrete', '#C9C2B4'); box(g, b0, b1, -.16, -.15, z0, z1, 'asphalt', '#5C6167'); box(g, a, b0, -.16, -.02, z0, z1, 'paving', '#CFCAC0'); box(g, b1, b, -.16, -.02, z0, z1, 'paving', '#CFCAC0');
  for (const x of [a + .1, b - .1]) { box(g, x - .12, x + .12, .52, .66, z0, z1, 'concrete', '#E4DECF'); for (let z = z0 + .1; z < z1; z += 1.35) box(g, x - .08, x + .08, -.1, .54, z, z + .18, 'concrete', '#D8D1C1'); }
  const m = mid((b0 + b1) / 2); for (const z of [m - 2.4, m + 2.4]) box(g, a + .25, b - .25, WL - 1.4, -.6, z - .4, z + .4, 'concrete', '#C9B8A0');
}
/* the ground: finer near the water, wider far away; k: how coarse (1 Realistic) */
export function landGeo(k, eve) {
  const xs = [], zs = []; for (let x = LEFT; x <= RIGHT; x += (Math.abs(x) < 26 ? .55 : 2.2) * k) xs.push(x); for (let z = EDGE; z <= 92; z += (z < 25 ? .45 : z < 48 ? 1.2 : 3) * k) zs.push(z);
  const P = [], C = [], I = [], n = zs.length, c = new THREE.Color(), G = ['#8FB24E', '#7BA546', '#A9BE5C'].map(q => new THREE.Color(q)), S = new THREE.Color('#D8C08C'), W = new THREE.Color('#6D6A4C'), dim = eve ? .42 : 1;
  xs.forEach(x => zs.forEach(z => { const y = height(x, z); P.push(x, y, z); c.copy(G[0]).lerp(G[1], N2(x * .12, z * .12)).lerp(G[2], ss(.55, .9, N2(x * .06 + 7, z * .06)) * .8); c.lerp(S, 1 - ss(.12, .5, y - WL + .16 * (N2(x * 1.3, z * 1.3) - .5))); c.lerp(W, 1 - ss(-.5, 0, y - WL)); C.push(c.r * dim, c.g * dim, c.b * dim); }));
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; I.push(a, a + 1, a + n, a + n, a + 1, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g.userData.own = true; return g;
}
const NOISE = 'float hs(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y); }\n';
const PLAIN = NOISE + 'vec3 skyP(vec3 d) { float h = pow(max(d.y, 0.), .5); return mix(mix(vec3(.86, .92, .95), vec3(.22, .50, .88), h), mix(vec3(.62, .40, .36), vec3(.05, .07, .20), h), uEve); }\n';
/* the water: ripples that run with the stream, the sky and the far bank mirrored in it, the bed through it near the edge, foam at the banks and round the rocks.
   rocks: [x, z, radius]; o: { eve, sky: the look's own sky (GLSL), low } */
export function stream(rocks, o) {
  const P = [], A = [], I = [], M = o.low ? 10 : 18, xs = []; for (let x = LEFT; x <= RIGHT; x += o.low ? 1.2 : .6) xs.push(x);
  xs.forEach(x => { const dz = (mid(x + .1) - mid(x - .1)) / .2, l = Math.hypot(1, dz), w = half(x) + .75; for (let j = 0; j <= M; j++) { const z = mid(x) + (j / M * 2 - 1) * w; P.push(x, WL, z); A.push(Math.max(0, WL - height(x, z)), 1 / l, dz / l); } });
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; I.push(a, a + 1, a + M + 1, a + M + 1, a + 1, a + M + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.userData.own = true; g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, defines: Object.assign({ NR: rocks.length }, o.low ? { LOW: 1 } : {}), uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uTime: WT, uEve: { value: o.eve ? 1 : 0 }, uB: { value: BOAT }, uR: { value: rocks.map(q => new THREE.Vector3(...q)) } }),
    vertexShader: 'attribute vec3 aW; varying vec3 vA; varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main() { vA = aW; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: 'varying vec3 vA; varying vec3 vW; uniform float uTime, uEve; uniform vec3 uR[NR]; uniform vec3 uB;\n#include <common>\n#include <fog_pars_fragment>\n' + (o.sky || PLAIN) + `
      #ifdef LOW
      float fb(vec2 p) { return ns(p) * .64 + ns(p * 2.6 + 4.) * .36; }
      float hgt(vec2 p, vec2 f) { vec2 q = vec2(dot(p, f), dot(p, vec2(-f.y, f.x))); return fb(vec2(q.x * .8 - uTime * .7, q.y * 1.9)); }
      #else
      float fb(vec2 p) { return ns(p) * .55 + ns(p * 2.03 + 4.) * .28 + ns(p * 4.1 + 9.) * .17; }
      float hgt(vec2 p, vec2 f) { vec2 q = vec2(dot(p, f), dot(p, vec2(-f.y, f.x))); float t = uTime; return fb(vec2(q.x * .55 - t * .55, q.y * 1.5)) * .62 + fb(vec2(q.x * 1.25 - t * 1.05, q.y * 2.6 + t * .12) + 7.) * .38; }
      #endif
      void main() { vec2 f = normalize(vA.yz), p = vW.xz; { vec2 q = p - uB.xy; float cs = cos(uB.z), sn = sin(uB.z); q = vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y); if (abs(q.x) < 1.27 && abs(q.y) < .45 * pow(1. - pow(abs(q.x) / 1.3, 3.2), .7)) discard; }      // no water inside the boat
        float dist = length(cameraPosition - vW), e = .06 + dist * .0016; float h = hgt(p, f), hx = hgt(p + vec2(e, 0.), f), hz = hgt(p + vec2(0., e), f); float amp = .62 / (1. + dist * .02);
        vec3 N = normalize(vec3(-(hx - h) / e * amp * .33, 1., -(hz - h) / e * amp * .33)), V = normalize(vW - cameraPosition), R = reflect(V, N); R.y = abs(R.y) + .01; R = normalize(R);
        float nv = max(dot(-V, N), 0.), F = .127 + .873 * pow(1. - nv, 5.);
        vec3 sky = skyP(R); sky = mix(sky, vec3(1.1, .9, .66), (1. - uEve) * .7 * exp(-R.y * 6.)); float az = atan(R.x, R.z); float top = .10 + .13 * ns(vec2(az * 5., 2.)) + .05 * ns(vec2(az * 21., 5.)); vec3 bank = mix(vec3(.16, .27, .10), vec3(.30, .42, .15), ns(vec2(az * 30., R.y * 40.))) * mix(1., .16, uEve); sky = mix(bank, sky, smoothstep(top - .03, top + .03, R.y + (R.z < 0. ? .5 : 0.)));
        float dp = vA.x; vec3 deep = mix(vec3(.035, .20, .215), vec3(.01, .02, .06), uEve), shal = mix(vec3(.20, .47, .40), vec3(.03, .06, .10), uEve); vec3 body = mix(shal, deep, smoothstep(.1, 1.2, dp)) * (.8 + .5 * h);
        vec3 c = mix(body, sky, F); vec3 S = normalize(mix(vec3(-.55, .34, .76), vec3(-.4, .5, -.6), uEve)); float sp = pow(max(dot(R, S), 0.), 260.); c += sp * vec3(5., 3.6, 2.) * (1. - uEve * .8) * smoothstep(.45, .7, ns(p * 7. - f * uTime * 1.2));
        float edge = dp; for (int i = 0; i < NR; i++) { vec2 r = p - uR[i].xy; float wake = max(dot(r, f), 0.); float lr = length(r - f * min(wake, uR[i].z * 1.7)) - uR[i].z; edge = min(edge, max(0., lr) * .55 + .02 + wake * .02); }
        float fo = fb(p * 2.6 - f * uTime * .8), wv = .5 + .5 * sin(edge * 26. - uTime * 1.5 + fo * 5.); float foam = smoothstep(.26, .02, edge - .16 * (fo - .45)) * (.45 + .55 * wv) + smoothstep(.62, .5, abs(edge - .36) * 6. + fo) * .5 * step(edge, .6); foam *= smoothstep(.3, .62, fo + .22);
        float streak = smoothstep(.70, .80, fb(vec2(dot(p, f) * .35 - uTime * .33, dot(p, vec2(-f.y, f.x)) * 3.4))) * .35; foam = clamp(foam + streak * smoothstep(.2, .6, dp), 0., 1.);
        c = mix(c, mix(vec3(.96, 1., .98), vec3(.35, .40, .55), uEve), foam * .85); float a = mix(smoothstep(.0, .55, dp) * .5 + .42, 1., F); a = max(a, foam * .9) * smoothstep(0., .035, dp); gl_FragColor = vec4(c, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` });
  const q = new THREE.Mesh(g, m); q.name = 'water'; q.renderOrder = 1; q.raycast = () => {}; return q;
}
/* where rocks lie in the water: x, place across the river (-1 our side .. 1), size, kind */
export const ROCKS = [[-9.5, -.86, 1.1, 0], [-7.9, -.95, .7, 1], [-3.6, .9, 1.3, 1], [-1.9, .98, .8, 0], [4.4, -.6, .85, 0], [5.7, -.72, .55, 1], [8.6, .82, 1.2, 0], [10.3, .95, .8, 1], [1.8, .35, .6, 0], [-14, .5, 1.1, 1], [22, -.5, 1.2, 0], [-20, -.8, 1.2, 0]].map(([x, s, k, n]) => ({ x, z: mid(x) + s * half(x), k, n, r: k * (n ? .5 : .62) }));
export function boatStep(b) { const t = WT.value, x = -1.1; b.position.set(x, WL + .03 + Math.sin(t * 1.1) * .025, mid(x) - half(x) * .45); b.rotation.set(Math.sin(t * .9) * .035, .35 + Math.sin(t * .23) * .12, Math.sin(t * .7 + 1) * .02); BOAT.set(b.position.x, b.position.z, b.rotation.y); }

/* ---------- the balcony ---------- */
/* D: { box(g, x0, x1, y0, y1, z0, z1, class, colour), thing(name, g, o) }, how the look draws a box and a piece of furniture; o: { x0, x1, eve } */
export function balcony(D, g, o) {
  const { x0, x1, eve } = o, box = D.box, z0 = 3.3, z1 = DECK, n = Math.round((x1 - x0) / .24), w = (x1 - x0) / n; for (let i = 0; i < n; i++) box(g, x0 + i * w + .008, x0 + (i + 1) * w - .008, -.08, -.005 - (i % 3) * .001, z0, z1, 'wood', ['#C99A66', '#C18F5B', '#D2A572'][i * 7 % 3]);
  box(g, x0 - .04, x1 + .04, -.34, -.08, z1 - .06, z1 + .06, 'wood', '#8A5A36'); [x0, x1].forEach(x => box(g, x - .06, x + .06, -.34, -.08, z0, z1, 'wood', '#8A5A36'));
  const P = Math.round((x1 - x0) / 2.1), dx = (x1 - x0) / P; for (let i = 0; i <= P; i++) { const x = x0 + i * dx; box(g, x - .1, x + .1, height(x, z1 - .3) - .2, -.3, z1 - .4, z1 - .2, 'wood', '#7A5233'); box(g, x - .035, x + .035, 0, 1.02, z1 - .1, z1 - .03, 'plastic', '#F4F2EC');
    if (i % 2 === 0 || i === P) { box(g, x - .075, x + .075, 1.09, 1.31, z1 - .14, z1 + .01, eve ? 'glow' : 'china', eve ? '#FFD28A' : '#FFF6DF'); box(g, x - .095, x + .095, 1.31, 1.34, z1 - .16, z1 + .03, 'plastic', '#414A54'); box(g, x - .095, x + .095, 1.07, 1.09, z1 - .16, z1 + .03, 'plastic', '#414A54'); } }      // little lanterns on the rail
  box(g, x0, x1, .1, .94, z1 - .075, z1 - .055, 'gthin', '#CFE6E8'); box(g, x0 - .04, x1 + .04, 1.0, 1.07, z1 - .13, z1, 'wood', '#C1905D'); [x0, x1].forEach(x => { box(g, x - .01, x + .01, .1, .94, z0 + .2, z1 - .1, 'gthin', '#CFE6E8'); box(g, x - .035, x + .035, 1.0, 1.07, z0 + .1, z1, 'wood', '#C1905D'); box(g, x - .035, x + .035, 0, 1.02, z0 + .1, z0 + .17, 'plastic', '#F4F2EC'); });
  const T = D.thing, Q = Math.PI / 2; T('Sofa', g, { x: -1.7, z: 4.15 }); T('LowTable', g, { x: -1.7, z: 5.15 }); T('Pouf', g, { x: -.65, z: 5.35 }); T('Pouf', g, { x: -2.75, z: 5.45, tint: { cush: '#F6C667' } });
  T('SoftChair', g, { x: 1.35, z: 4.5, ry: -Q + .35 }); T('SoftChair', g, { x: 2.75, z: 4.5, ry: -Q - .35, tint: { cush: '#F6C667' } }); T('LowTable', g, { x: 2.05, z: 5.2, s: .8 }); if (x1 > 9) { T('SoftChair', g, { x: 6.6, z: 4.5, ry: -Q + .35, tint: { cush: '#7CC4B8' } }); T('SoftChair', g, { x: 8.0, z: 4.5, ry: -Q - .35 }); T('LowTable', g, { x: 7.3, z: 5.2, s: .8 }); }
  for (const x of [x0 + .5, x1 - .5]) T('PlantPalm', g, { x, z: z1 - .5, s: 1.05 }); for (const x of [x0 + 1.5, x1 - 1.6]) T('PlanterBox', g, { x, z: z1 - .42, sx: .62, sz: .8 });
}
/* who enjoys the view: [x, z, which way they look, sitting], some of them every day */
export const GUESTS = [[-.35, 5.95, .02, 0], [.45, 5.95, -.1, 0], [-2.1, 4.24, .15, 1], [1.38, 4.58, .35, 1], [-1.3, 4.24, -.1, 1], [2.72, 4.58, -.35, 1]];

/* ---------- the lounge's front: glass from the counter to the door; wood slats behind the counter and soft felt panels when the kid chose no other wall ---------- */
export function front(D, g, o) {                         // o: { slats, y: where the slats begin }
  const FR = '#F4F2EC', x0 = -.8, x1 = 2.06, z = -3.2, box = D.box; box(g, x0, x1, 0, .16, z - .1, z + .1, 'paint', FR); box(g, x0, x1, 3.2, 4.2, z - .15, z + .15, 'plaster', '#F3EADB'); box(g, x0, x1, 3.1, 3.2, z - .12, z + .16, 'wood', '#C1905D');
  for (let i = 0; i <= 2; i++) { const x = x0 + .04 + i * (x1 - x0 - .08) / 2; box(g, x - .035, x + .035, .1, 3.15, z - .08, z + .08, 'paint', FR); } box(g, x0, x1, 2.5, 2.55, z - .06, z + .06, 'paint', FR); box(g, x0, x1, .16, 3.1, z - .012, z + .012, 'gthin', '#CFE6E8');
  if (o.slats) { for (let i = 0; i < 27; i++) { const x = -3.98 + i * .122; box(g, x, x + .06, o.y, 4.18, -3.05, -2.99, 'wood', '#B98254'); } ['#F2B8A2', '#F6D48A', '#9FD0C4', '#F2B8A2'].forEach((c, i) => D.felt(g, c, -4.0, 3.75 - (i % 2) * .55, 1.0 + i * .52)); }
  for (const x of [-.45, .65, 1.72]) D.thing('Hang', g, { x, y: 3.12, z: -2.86, s: .9, ry: x * 4 });
}

/* ---------- the usual looks (High and Low): the same places with simple shapes ---------- */
export function makeRiver(K) {
  const { geo, grp, add, M, GLOW, RB, SPH, CYL, bake, light } = K, G1 = '#4CB55C', G2 = '#3E9E53', DS = THREE.DoubleSide;
  const glass = () => { const m = new THREE.MeshStandardMaterial({ color: '#CFEFFF', roughness: .05, transparent: true, opacity: .2, depthWrite: false }); m.userData.keep = true; m.userData.own = true; return m; };
  const box = (g, x0, x1, y0, y1, z0, z1, cls, c) => { const w = x1 - x0, h = y1 - y0, d = z1 - z0; return add(geo('jb' + [w, h, d].map(v => v.toFixed(3)), () => new THREE.BoxGeometry(w, h, d)), cls === 'glow' ? GLOW(c) : cls === 'gthin' ? glass() : M(c), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, g); };
  const leaves = (g, y, r, n) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28; add(SPH(r * .6, 8, 6), M(i % 2 ? G1 : G2), Math.cos(a) * r * .6, y + (i % 2) * r * .3, Math.sin(a) * r * .6, g); } add(SPH(r * .75, 8, 6), M(G1), 0, y + r * .5, 0, g); };
  const THING = {
    SoftChair(g, c) { add(RB(.5, .2, .52, .09), M(c), .02, .38, 0, g); add(RB(.14, .52, .56, .07), M(c), -.24, .58, 0, g); [-1, 1].forEach(s => { add(RB(.42, .3, .12, .06), M(c), -.02, .48, s * .27, g); [-.17, .17].forEach(x => add(CYL(.022, .016, .3, 6), M('#C9965F'), x, .15, s * .17, g)); }); },
    Sofa(g) { const m = M('#F4EBDD'); add(RB(1.9, .12, .74, .04), M('#C9965F'), 0, .2, 0, g); [-.4, .4].forEach(x => { add(RB(.8, .22, .72, .1), m, x, .37, .04, g); add(RB(.8, .5, .22, .1), m, x, .64, -.28, g); }); [-.92, .92].forEach(x => add(RB(.22, .46, .78, .1), m, x, .44, 0, g)); add(RB(.36, .34, .14, .06), M('#7CC4B8'), -.62, .62, -.1, g).rotation.x = -.3; add(RB(.34, .32, .14, .06), M('#F6C667'), .6, .61, -.1, g).rotation.x = -.3; },
    Pouf(g, c) { add(SPH(.3, 14, 10), M(c === '#F0A58F' ? '#7CC4B8' : c), 0, .19, 0, g).scale.y = .62; },
    LowTable(g) { add(CYL(.44, .42, .05, 22), M('#C9965F'), 0, .36, 0, g); [.5, 2.6, 4.7].forEach(a => add(CYL(.022, .022, .34, 6), M('#C9965F'), Math.cos(a) * .3, .17, Math.sin(a) * .3, g)); add(CYL(.05, .035, .14, 10), M('#FFFFFF'), .1, .45, -.06, g); add(SPH(.1, 8, 6), M(G1), .1, .58, -.06, g); },
    PlantPalm(g) { add(CYL(.24, .19, .4, 14), M('#C97B4E'), 0, .2, 0, g); leaves(g, .75, .42, light() ? 4 : 6); },
    PlanterBox(g) { add(RB(2.2, .48, .56, .04), M('#DAD8D2'), 0, .22, 0, g); for (let i = 0; i < 5; i++) { add(SPH(.23, 8, 6), M(i % 2 ? G1 : G2), (i - 2) * .44, .58, 0, g); add(SPH(.07, 8, 6), M(['#FFD166', '#F4A3B5', '#FFFFFF'][i % 3]), (i - 2) * .44 + .06, .8, .08, g); } },
    Hang(g) { add(CYL(.006, .006, .6, 4), M('#E9DDC6'), 0, -.3, 0, g); add(CYL(.16, .1, .2, 14), M('#F4F1EA'), 0, -.7, 0, g); for (let i = 0; i < 5; i++) { const a = i * 1.26; add(SPH(.09, 6, 5), M(i % 2 ? G1 : G2), Math.cos(a) * .13, -.68 - (i % 3) * .14, Math.sin(a) * .13, g); } },
  };
  const thing = (n, g, o) => { const q = grp(o.x, o.y || 0, o.z, g); q.rotation.y = o.ry || 0; const s = o.s || 1; q.scale.set(s * (o.sx || 1), s, s * (o.sz || 1)); THING[n](q, (o.tint && o.tint.cush) || '#F0A58F'); return q; };
  const felt = (g, c, x, y, z) => { add(geo('felt', () => new THREE.CylinderGeometry(.34, .34, .07, 6)), M(c), x, y, z, g).rotation.z = Math.PI / 2; }, D = { box, thing, felt };
  /* many copies of one small thing */
  const many = (root, draw, list) => { const q = grp(0, 0, 0); draw(q); bake(q); const m = new THREE.Matrix4(), r = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0); q.children.slice().forEach(c => { if (!c.isMesh) return; const I = new THREE.InstancedMesh(c.geometry, c.material, list.length); list.forEach(([x, z, s, y], i) => I.setMatrixAt(i, m.compose(new THREE.Vector3(x, y == null ? height(x, z) - .1 : y, z), r.setFromAxisAngle(U, x * 7), new THREE.Vector3(s, s, s)))); I.frustumCulled = false; I.raycast = () => {}; root.add(I); }); };
  function river(o) {                                     // o: { x0, x1: how wide the balcony is, b0, b1: the side street, eve }
    const root = grp(0, 0, 0), g = grp(0, 0, 0, root), low = light(), dim = c => o.eve ? K.shade(c, .5) : c, lm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }); lm.userData.own = true;
    const L = new THREE.Mesh(landGeo(low ? 2 : 1.4, o.eve), lm); L.receiveShadow = true; L.raycast = () => {}; root.add(L); root.add(stream(ROCKS.map(q => [q.x, q.z, q.r]), { eve: o.eve, low }));
    bridge((h, a, b, c, d, e, f, cls, col) => box(h, a, b, c, d, e, f, cls, dim(col)), g, o.b0, o.b1); balcony(D, g, o);
    many(root, q => { const s = add(geo('rock', () => new THREE.IcosahedronGeometry(.6, 1)), M(dim('#9A978E')), 0, 0, 0, q); s.scale.set(1.2, .62, .9); }, ROCKS.map(q => [q.x, q.z, q.k, WL - .1]));
    const free = x => x < o.b0 - 2 || x > o.b1 + 2, R = [], F = [], T = [], W = low ? 60 : 130; for (let x = -26, i = 0; x < 30; x += low ? 2.2 : 1.15, i++) { if (!free(x)) continue; const a = H(i, 1), b = H(i, 2); if (a > .42) R.push([x, mid(x) + half(x) + .1 + b * .3, .8 + b * .6]); if (b > .55 && (x < o.x0 - 1 || x > o.x1 + 1)) R.push([x + .5, mid(x + .5) - half(x + .5) - .1, .6 + a * .5]); }
    for (let j = 0; F.length < W && j < 1500; j++) { const x = (H(j, 21) - .5) * 64, z = mid(x) + half(x) + 2.2 + H(j, 22) * 17; if (N2(x * .3 + 5, z * .3) > .56 && free(x)) F.push([x, z, 1 + H(j, 23)]); }
    for (let j = 0; T.length < W && j < 2400; j++) { const z = 20 + Math.pow(H(j, 11), 1.3) * 60, x = (H(j, 12) - .5) * (60 + z); if (z - mid(x) - half(x) > 3 && Math.abs(x) < 60 && (free(x) || z > 36) && N2(x * .09, z * .09) > .48) T.push([x, z, 1.05 + H(j, 14) * .9]); } [[-9.4, 4.9], [-14.5, 5.2], [o.x1 + 4.6, 4.8]].forEach(([x, z]) => { if (free(x)) T.push([x, z, 1.15]); });
    many(root, q => { for (let i = 0; i < 7; i++) { const a = i * .9, s = add(geo('reed', () => new THREE.ConeGeometry(.03, 1.1, 4)), M(dim(i % 3 ? '#5C8F3E' : '#8DB04E')), Math.cos(a) * .13, .5, Math.sin(a) * .13, q); s.rotation.set(Math.sin(a) * .16, 0, -Math.cos(a) * .16); } add(CYL(.03, .03, .2, 6), M(dim('#6E4528')), 0, 1.1, 0, q); }, R);
    many(root, q => { add(SPH(.14, 6, 5), M(dim(G2)), 0, .08, 0, q); [[.08, '#FFD166'], [-.09, '#F4A3B5'], [.01, '#FFFFFF']].forEach(([x, c], i) => add(SPH(.045, 6, 5), M(dim(c)), x, .2 + i * .02, .06 - i * .05, q)); }, F);
    many(root, q => { add(CYL(.09, .14, 1.2, 7), M(dim('#7A5A40')), 0, .6, 0, q); [[0, 1.75, 0, .72], [.5, 1.42, .1, .48], [-.45, 1.45, .2, .5], [.05, 1.4, -.45, .5], [.1, 2.2, .1, .44]].slice(0, low ? 3 : 5).forEach(([x, y, z, r], i) => add(geo('puff' + r + low, () => new THREE.SphereGeometry(r, low ? 8 : 11, low ? 6 : 8)), M(dim(i % 2 ? '#8CC65E' : '#6FB552')), x, y, z, q)); }, T);
    const b = grp(0, 0, 0, root), hull = geo('hull', () => { const q = new THREE.SphereGeometry(1, 20, 8, 0, 6.3, Math.PI / 2, Math.PI / 2); q.scale(1.3, .34, .5); return q; }); add(hull, M('#F4F1E8', { side: DS }), 0, .2, 0, b); add(geo('hullr', () => { const q = new THREE.TorusGeometry(1, .035, 6, 26); q.rotateX(Math.PI / 2); q.scale(1.3, 1, .5); return q; }), M('#E76F51'), 0, .2, 0, b); [-.5, .35].forEach(x => add(RB(.24, .04, .84, .01), M('#C9965F'), x, .16, 0, b)); bake(b); boatStep(b);
    bake(g); root.userData.live = { step() { boatStep(b); } }; return root;
  }
  return { river, front: (g, o) => { front(D, g, o); return g; } };
}
