/* MyShop v53: the river behind the lounge in the Realistic look: detailed rocks, reeds, trees that move in the wind, a rowing boat. The plan, the water and the balcony: river3d.js.
   river(ctx) -> a group; the pieces come from real/k/river.glb (tools/real3d/kit_river.py). */
import { THREE, TIME } from './realkit.js';
import { surf } from './realmat.js';
import { kit, mat } from './realkit3.js';
import { fuse, SKY } from './city.js';
import { WL, ROCKS, mid, half, height, H, N2, landGeo, stream, bridge, balcony, front as plan, boatStep } from './river3d.js';
const grp = () => new THREE.Group();
const box = (g, x0, x1, y0, y1, z0, z1, cls, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat(cls, c)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); return m; };
const felt = (g, c, x, y, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .07, 6), mat('velvet', c)); m.rotation.z = Math.PI / 2; m.position.set(x, y, z); g.add(m); };
const D = { box, thing: kit, felt };
/* wind: what grows bends a little, more towards its top (aSw: height above the ground) */
const WIND = new Map();
const windy = b => { if (!WIND.has(b)) { const m = b.clone(); m.userData.keep = true; m.customProgramCacheKey = () => 'wind' + b.customProgramCacheKey(); m.onBeforeCompile = s => { b.onBeforeCompile(s); if (!s.uniforms.uTime) s.uniforms.uTime = TIME; s.vertexShader = 'attribute float aSw;\n' + (/uniform float uTime/.test(s.vertexShader) ? '' : 'uniform float uTime;\n') + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
 { vec3 wp = (modelMatrix * vec4(position, 1.)).xyz;
#ifdef USE_INSTANCING
 wp = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz;
#endif
 float w = pow(aSw, 1.4) * .016, t = uTime; transformed.x += w * (sin(t * 1.1 + wp.x * .35 + wp.z * .3) + .5 * sin(t * 2.7 + wp.x * 1.3 + wp.y)); transformed.z += w * .6 * sin(t * 1.5 + wp.z * .5 + wp.y * .8); }`); }; WIND.set(b, m); } return WIND.get(b); };
const grows = (f, h) => { f.children.forEach(m => { const p = m.geometry.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = Math.max(0, h ? p.getY(i) - h(p.getX(i), p.getZ(i)) : p.getY(i)); m.geometry.setAttribute('aSw', new THREE.BufferAttribute(a, 1)); m.material = windy(m.material); }); return f; };
export function river(ctx) {                              // ctx: { x0, x1: how wide the balcony is, b0, b1: the side street, eve }
  const root = grp(), g = grp(), gr = grp(), near = grp(), stones = grp(), free = (x, d) => x < ctx.b0 - (d || 1) || x > ctx.b1 + (d || 1), at = (n, x, z, o) => free(x) && kit(n, /^Rock/.test(n) ? stones : z < mid(x) ? near : gr, Object.assign({ x, y: height(x, z) - .06, z }, o || {})); root.name = 'river';
  const lm = surf('grass', { color: '#fff' }); lm.vertexColors = true; const land = new THREE.Mesh(landGeo(1), lm); land.receiveShadow = true; land.raycast = () => {}; root.add(land);
  ROCKS.forEach(q => kit(q.n ? 'RockB' : 'RockA', stones, { x: q.x, z: q.z, y: WL - .12, s: q.k, ry: q.x * 3 })); root.add(stream(ROCKS.map(q => [q.x, q.z, q.r]), { eve: ctx.eve, sky: SKY }));
  for (const [x, k] of [[-12.2, 1], [-5.6, .8], [6.9, 1], [12.4, .9]]) at('RockA', x, mid(x) - half(x) - .9, { s: k * .7, ry: x });
  let i = 0; for (let x = -26; x < 30; x += 1.15) { i++; const a = H(i, 1), b = H(i, 2); if (a > .42) at('Reeds', x, mid(x) + half(x) + .1 + b * .3, { s: .8 + b * .6, ry: a * 9 }); if (b > .55 && (x < ctx.x0 - 1 || x > ctx.x1 + 1)) at('Reeds', x + .5, mid(x + .5) - half(x + .5) - .1, { s: .6 + a * .5, ry: b * 9 }); if (a < .5) at(i % 9 ? 'Bush' : 'Flowers', x, mid(x) + half(x) + 2 + b * 3, { s: 1.4 + a * 1.6, ry: i }); }
  for (const [x, s] of [[-6.4, .72], [-5.2, .8], [3.2, .8], [7.4, -.78]]) kit('Lily', gr, { x, z: mid(x) + s * half(x), y: WL + .01, s: 1.2, ry: x });
  for (const [x, d, k, n] of [[-21, 3, 2.3, 'Oak'], [-13.5, 1.7, 1.5, 'Willow'], [-9.2, 6, 2.2, 'Oak'], [8.6, 1.8, 1.55, 'Willow']]) at(n, x, mid(x) + half(x) + d, { s: k, ry: x, y: height(x, mid(x) + half(x) + d) - .25 });
  for (const [x, z] of [[-9.4, 4.9], [-14.5, 5.2], [ctx.x1 + 4.6, 4.8]]) at('Oak', x, z, { s: 1.9, ry: x, y: height(x, z) - .1 }); for (const [x, z] of [[-5.6, 4.5], [-7.2, 5.2], [-11.6, 5.4], [ctx.x1 + 2.5, 5.2]]) at('Bush', x, z, { s: 1.9, ry: x });
  bridge(box, g, ctx.b0, ctx.b1); balcony(D, g, ctx); const flat = f => { f.children.forEach(m => { m.castShadow = false; }); return f; };
  root.add(fuse(g, 'balcony'), flat(fuse(stones, 'stones')), flat(grows(fuse(gr, 'green'), height)), grows(fuse(near, 'near'), height));      // only what stands on our side throws shadows
  /* the hills' trees and the flowers in the grass: many small ones, drawn as copies */
  const put = (n, list) => { const k = grp(); kit(n, k, {}); const F = grows(fuse(k)), CY = n === 'Puff' ? 1.65 : 2.1, v = new THREE.Vector3(), w = new THREE.Vector3(), tint = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0);
    F.children.forEach(c => { const P = c.geometry.attributes.position, N = c.geometry.attributes.normal; if (n !== 'Tuft') for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (Math.hypot(v.x, v.z) < .16 && v.y < 1.1) continue; w.set(v.x, (v.y - CY) * (n === 'Puff' ? 1 : .35), v.z).normalize(); v.fromBufferAttribute(N, i).multiplyScalar(.22).addScaledVector(w, .78).normalize(); N.setXYZ(i, v.x, v.y, v.z); }      // lit like one round ball of leaves
      const I = new THREE.InstancedMesh(c.geometry, c.material, list.length); list.forEach(([x, z, s], j) => { I.setMatrixAt(j, m.compose(new THREE.Vector3(x, height(x, z) - .1, z), q.setFromAxisAngle(U, x * 7), new THREE.Vector3(s, s * (.9 + H(j, 5) * .3), s))); I.setColorAt(j, tint.set(n === 'Tuft' ? '#FFFFFF' : ['#FFFFFF', '#E9F2C8', '#D6E8C8', '#FFF0B0', '#FFD79A'][Math.floor(Math.pow(H(j, 9), 1.5) * 5)]).multiplyScalar(ctx.eve ? .5 : 1)); }); I.frustumCulled = false; I.raycast = () => {}; I.receiveShadow = true; root.add(I); }); };
  const A = [], B = [], C = []; for (let j = 0; A.length + B.length < 190 && j < 2400; j++) { const z = 20 + Math.pow(H(j, 11), 1.3) * 60, x = (H(j, 12) - .5) * (60 + z), d = z - mid(x) - half(x); if (d < 4 || Math.abs(x) > 60 || (!free(x, 2.5) && z < 36) || N2(x * .09, z * .09) < .5) continue; (H(j, 13) > .24 ? A : B).push([x, z, 1.05 + H(j, 14) * .9]); } put('Puff', A); put('Poplar', B);
  for (let j = 0; C.length < 80 && j < 1500; j++) { const x = (H(j, 21) - .5) * 64, z = mid(x) + half(x) + 2.2 + H(j, 22) * 17; if (N2(x * .3 + 5, z * .3) > .56 && free(x, 2)) C.push([x, z, 1.5 + H(j, 23) * 1.3]); } put('Tuft', C);
  const bk = grp(); kit('Boat', bk, {}); const boat = fuse(bk, 'boat'); boatStep(boat); root.add(boat); root.userData.live = { step() { boatStep(boat); } }; return root;
}
export function front(o) { const g = grp(); plan(D, g, o); return fuse(g, 'front'); }
