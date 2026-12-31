/* MyShop v16: the shop room drawn in 3D with three.js (loaded from the local three.module.min.js, MIT licence).
   room.js still builds the room's HTML: buttons for products, pets, customers, the aquarium, the cage and the sign.
   In 3D mode those buttons become see-through tap areas that this file moves on top of the 3D things every frame,
   so every tap, test and game rule works as before; only the drawing changes. Without WebGL, room.js draws the old 2.5D room.
   Units are metres: the floor is y = 0, the back wall is at z = -3.1, the left wall at x = -4.1, the door is on the back wall. */
import * as THREE from './three.module.min.js';
import { makeScoot } from './scoot3d.js';              // v49: the delivery scooter
import { buildPerson, buildPet, lookFor, keeperLook, personLook } from './people3d.js';   // v17: people and pets
import { people as stepPeople, LOOK3 } from './kawaii.js';                             // v51: the kawaii people ...
import { makeNav, Mover, HURRY } from './walk3d.js';                                 // the way round the shelves, and walking along it
import { pets as stepPets, fish, bird } from './kawpets.js';                          // ... and animals
import { makeFront } from './front3d.js';                                                // v43: glass fronts, the street, curtains
import { makeJoin } from './join3d.js';                                                  // v52: corridor, swing doors, loading yard
import { makeRiver, GUESTS, WT as WATER } from './river3d.js';                                     // v53: the river and the balcony behind the lounge
import { walkers, WHX, WHZ, DZ, DW, COR, X as STX, Z as STZ } from './cityplan.js';      // v52: where things stand in the street, who walks there
import { studioLight, makeLook, skyDraw, boards, brickDraw } from './look3d.js';                                             // v46.2: light, textures, the free models
import { makeItems } from './items3d.js';
import { makeEvent } from './event3d.js';
import { makeParty } from './party3d.js';                                                // v44: the live birthday party
import { makeThemes } from './themes3d.js';                                              // v42: the Little one's magic themes

const R3 = { on: false, light: false, real: false };
let RL = null;                                          // v50: the Realistic look (real3d.js), once it is loaded
window.ROOM3D = R3;

/* ---------- small geometry kit ---------- */
const GC = new Map();                                     // shared geometries by key
const geo = (k, make) => { let g = GC.get(k); if (!g) { g = make(); GC.set(k, g); } return g; };
function rboxGeo(w, h, d, r, seg) {                     // a box with rounded edges (after three.js RoundedBoxGeometry, MIT)
  seg = (seg || 2) * 2 + 1; r = Math.min(w / 2, h / 2, d / 2, r);
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg).toNonIndexed(), P = g.attributes.position.array, N = g.attributes.normal.array;
  const b = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), v = new THREE.Vector3(), n = new THREE.Vector3(), hs = .5 / seg;
  for (let i = 0; i < P.length; i += 3) {
    v.fromArray(P, i); n.copy(v); n.x -= Math.sign(n.x) * hs; n.y -= Math.sign(n.y) * hs; n.z -= Math.sign(n.z) * hs; n.normalize();
    P[i] = b.x * Math.sign(v.x) + n.x * r; P[i + 1] = b.y * Math.sign(v.y) + n.y * r; P[i + 2] = b.z * Math.sign(v.z) + n.z * r;
    N[i] = n.x; N[i + 1] = n.y; N[i + 2] = n.z;
  }
  g.userData.rb = true; return g;
}
const RB = (w, h, d, r) => geo('rb' + [w, h, d, r], () => rboxGeo(w, h, d, r == null ? Math.min(w, h, d) * .3 : r, R3.light ? 1 : 2));
const finer = (r, s) => R3.light || r < .12 ? s : s < 12 ? (r < .2 ? s : 14) : Math.max(s, r < .25 ? 20 : 30);                      // v46.2: bigger round shapes get more sides on full graphics
const SPH = (r, a, b) => geo('sp' + [r, a, b], () => new THREE.SphereGeometry(r, finer(r, a || 16), Math.round(finer(r, (b || 12) * 1.5) / 1.5)));
const CYL = (t, b, h, s, open) => geo('cy' + [t, b, h, s, open], () => new THREE.CylinderGeometry(t, b, h, (s || 18) < 10 ? s : finer(Math.max(t, b), s || 18), 1, !!open));
const CONE = (r, h, s) => geo('co' + [r, h, s], () => new THREE.ConeGeometry(r, h, (s || 18) < 10 ? s : finer(r, s || 18)));
const TOR = (r, t, a, b, arc) => geo('to' + [r, t, a, b, arc], () => new THREE.TorusGeometry(r, t, a || 8, b || 24, arc || Math.PI * 2));
const CAP = (r, l, a, b) => geo('ca' + [r, l, a, b], () => new THREE.CapsuleGeometry(r, l, a || 4, b || 12));
const MC = new Map();
const kit = (n, par, o) => RL ? RL.kit(n, par, o) : null;                              // v50: a piece made in Blender (null on the other looks)
const M0 = (c, o) => { if (RL && o && o.mc) return RL.mat(o.mc, c); const k = c + (o ? JSON.stringify(o) : ''); let m = MC.get(k); if (!m) { m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: 0 }, o || {})); MC.set(k, m); } return m; };
const M = M0;
const GLOW = c => { const k = 'glow' + c; let m = MC.get(k); if (!m) { m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.6) }); MC.set(k, m); } return m; };
const grp = (x, y, z, parent) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(g); return g; };
const add = (g, mat, x, y, z, parent) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); parent.add(m); return m; };
const part = g => { g.userData.part = true; return g; };   // a group that moves on its own (baked separately)
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h, c); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const plane = (w, h, t, parent, opts) => { const m = new THREE.Mesh(geo('pl' + [w, h], () => new THREE.PlaneGeometry(w, h)), new THREE.MeshBasicMaterial(Object.assign({ map: t, transparent: true }, opts || {}))); parent.add(m); return m; };
const col = s => { s = String(s || '').trim(); return s ? s : '#888'; };
const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const FONT = '"Nunito","Inter","Segoe UI",Roboto,"Noto Sans Arabic","DejaVu Sans",Arial,sans-serif';
function fitText(g, txt, maxW, size, weight) { let s = size; g.font = (weight || 900) + ' ' + s + 'px ' + FONT; while (g.measureText(txt).width > maxW && s > 10) { s -= 2; g.font = (weight || 900) + ' ' + s + 'px ' + FONT; } }

/* merge the meshes of a group (not its moving parts) into one mesh with vertex colours: few draw calls on phones */
const VSTD = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0 });
let VBRICK = null;                                       // v46.2: the same, with bricks drawn on it (made when a wall asks for it)
const VGLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const VSTD2 = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, side: THREE.DoubleSide });   // hair and clothes that are open shells
function bake(root, shadow) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), lists = { s: [], g: [], d: [], b: [] }, dead = [];
  const walk = o => o.children.slice().forEach(c => {
    if (c.isGroup && c.userData.part) { bake(c, shadow); return; }
    if (c.isMesh && !c.material.map && !c.material.transparent && !c.material.userData.keep && !c.material.wireframe && !c.material.vertexColors) {
      lists[c.material.userData.brick ? 'b' : c.material.isMeshBasicMaterial ? 'g' : c.material.side === THREE.DoubleSide ? 'd' : 's'].push([c.geometry, c.material.color, inv.clone().multiply(c.matrixWorld), c.material]); dead.push(c);
    }
    walk(c);
  });
  walk(root);
  dead.forEach(c => c.parent.remove(c));
  for (const k of ['s', 'd', 'g', 'b']) {
    const L = lists[k]; if (!L.length) continue;
    let n = 0, ni = 0; const parts = L.map(([g, c, m, mt]) => { const q = g.index && !RL ? g.toNonIndexed() : g; n += q.attributes.position.count; ni += q.index ? q.index.count : q.attributes.position.count; return [q, c, m, q !== g, g, mt]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), v = new THREE.Vector3(), nm = new THREE.Matrix3(), I = RL ? new Uint32Array(ni) : null; let oi = 0;      // v50: the detailed pieces share their corners
    let o = 0; const X = RL && k !== 'g' ? new Uint8Array(n * 4) : null, XE = X && new Uint8Array(n), xc = [0, 0, 0];      // v50: what each piece is made of
    for (const [q, c, m, tmp, g0, mt] of parts) {
      const p = q.attributes.position, nn = q.attributes.normal; nm.getNormalMatrix(m);
      if (I) { const ix = q.index, cnt = ix ? ix.count : p.count, flip = m.determinant() < 0; for (let i = 0; i < cnt; i++) { const j = flip ? i - i % 3 + 2 - i % 3 : i; I[oi++] = o + (ix ? ix.getX(j) : j); } }
      if (X) { RL.codeOf(g0, mt, m, xc); const ao = q.attributes.ao, ed = q.attributes.edge, rb = g0.userData.rb; for (let i = 0; i < p.count; i++) { const j = (o + i) * 4; X[j] = xc[0]; X[j + 1] = xc[1]; X[j + 2] = xc[2]; X[j + 3] = ao ? ao.getX(i) * 255 : 255; if (rb) XE[o + i] = Math.min(255, (1 - Math.max(Math.abs(nn.getX(i)), Math.abs(nn.getY(i)), Math.abs(nn.getZ(i)))) * 620); else if (ed) XE[o + i] = ed.getX(i) * 255; } }
      for (let i = 0; i < p.count; i++, o++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m); P[o * 3] = v.x; P[o * 3 + 1] = v.y; P[o * 3 + 2] = v.z;
        v.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize(); N[o * 3] = v.x; N[o * 3 + 1] = v.y; N[o * 3 + 2] = v.z;
        C[o * 3] = c.r; C[o * 3 + 1] = c.g; C[o * 3 + 2] = c.b;
      }
      if (tmp) q.dispose();
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (I) g.setIndex(new THREE.BufferAttribute(I, 1));
    if (X) { g.setAttribute('aX', new THREE.BufferAttribute(X, 4)); g.setAttribute('aE', new THREE.BufferAttribute(XE, 1, true)); }
    g.computeBoundingSphere(); g.userData.own = true;
    if (k === 'b' && !RL) { const U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const top = Math.abs(N[i * 3 + 1]) > .7; U[i * 2] = (!top && Math.abs(N[i * 3]) > .7 ? P[i * 3 + 2] : P[i * 3]) / 1.0; U[i * 2 + 1] = (top ? P[i * 3 + 2] : P[i * 3 + 1]) / .84; } g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      if (!VBRICK) { const t = tex(256, 256, brickDraw); t.wrapS = t.wrapT = THREE.RepeatWrapping; VBRICK = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, map: t }); } }
    const mesh = new THREE.Mesh(g, RL && k !== 'g' ? RL.roomMat(k === 'd') : k === 's' ? VSTD : k === 'd' ? VSTD2 : k === 'b' ? VBRICK : VGLOW); mesh.castShadow = shadow !== false && k !== 'g'; mesh.receiveShadow = k !== 'g'; root.add(mesh);
  }
  if (RL) RL.dress(root);
  return root;
}
function mergeMapped(root, mat) {                       // join the meshes that share one textured material
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), L = [];
  root.traverse(c => { if (c.isMesh && c.material === mat) L.push(c); });
  if (L.length < 2) return;
  let n = 0; const qs = L.map(c => { const q = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()); q.applyMatrix4(inv.clone().multiply(c.matrixWorld)); n += q.attributes.position.count; return q; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  qs.forEach(q => { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); U.set(q.attributes.uv.array, o * 2); o += q.attributes.position.count; q.dispose(); });
  L.forEach(c => { if (c.geometry.userData.own) c.geometry.dispose(); c.parent.remove(c); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.computeBoundingSphere(); g.userData.own = true;
  root.add(new THREE.Mesh(g, mat));
}
function drop(o) {                                       // free a baked group (its own geometries and textures)
  if (!o) return; o.traverse(c => { if (c.isMesh) { if (c.geometry.userData.own) c.geometry.dispose(); const m = c.material; if (m && m.map && m.userData.own) { m.map.dispose(); m.dispose(); } } });
  if (o.parent) o.parent.remove(o);
}
const own = m => { m.userData.own = true; return m; };

/* ---------- the engine: one renderer kept for the whole visit; the room element changes at every render() ---------- */
let RN = null, scene, cam, sun, hemi, probe = null, lampL, roomEl = null, ro = null, io = null, raf = 0, visible = true, lastT = 0, need = 2, built = {}, G = {};
const anchors = [];                                     // [element, object3d, half size, offset]
const clock = { t: 0, prev: performance.now() };
const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const pref = r3dPref;                                    // room.js
const weak = () => (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
/* v50: "Realistic" by itself only on a computer with a real graphics card */
function canReal() {
  if (R3._cr != null) return R3._cr; R3._cr = false;
  try { if (weak() || (navigator.hardwareConcurrency || 2) < 6 || !matchMedia('(pointer: fine)').matches || matchMedia('(any-pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900) return false;
    const c = document.createElement('canvas'), q = c.getContext('webgl2'); if (!q) return false; const e = q.getExtension('WEBGL_debug_renderer_info'), n = String(q.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : q.RENDERER)); const x = q.getExtension('WEBGL_lose_context'); if (x) x.loseContext();
    R3._cr = !/swiftshader|llvmpipe|software|basic render|mali|adreno|powervr/i.test(n); } catch (e) { /* no */ }
  return R3._cr;
}
function startReal(rn) {                                // the room is drawn in the usual way until the big files are there
  import('./real3d.js').then(m => m.start({ RN: rn, scene, cam, sun, hemi, lampL }).then(() => { if (RN !== rn) return; RL = m; LOOK3.shadow = true; if (probe) { scene.remove(probe); probe = null; } wipe(); remount(); })).catch(e => { console.warn('real look:', e); R3.real = false; R3.realFail = true; });
}
function init() {
  if (RN) return true;
  try {
    R3.real = pref() === 'real' || (pref() === 'auto' && !R3.autoFull && canReal());
    R3.light = pref() === 'light' || (pref() === 'auto' && !!(weak() || R3.autoLight));
    RN = new THREE.WebGLRenderer({ antialias: !R3.light && !R3.real, alpha: false, powerPreference: R3.real ? 'high-performance' : 'low-power', stencil: true });   // v34: the stencil shows the warehouse only through its doorway
  } catch (e) { R3.fail = true; return false; }
  LOOK3.shadow = !!RL; LOOK3.line = !R3.light;
  RN.outputColorSpace = THREE.SRGBColorSpace; RN.toneMapping = THREE.NeutralToneMapping; RN.toneMappingExposure = 1.02;
  RN.shadowMap.enabled = !R3.light; RN.shadowMap.type = THREE.VSMShadowMap; RN.shadowMap.autoUpdate = false;
  RN.domElement.className = 'r3c';
  RN.domElement.addEventListener('webglcontextlost', e => { if (!RN || e.target !== RN.domElement) return; e.preventDefault(); R3.on = false; R3.fail = true; if (typeof render === 'function') render(); if ((R3.lost = (R3.lost || 0) + 1) < 6) setTimeout(() => { R3.restart(); if (typeof render === 'function') render(); }, 1500); });      // the graphics card dropped the picture (a phone does that): start it again
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(30, 400 / 280, .1, 80);
  probe = null; if (!R3.light) { probe = studioLight(THREE); scene.add(probe); }                                   // v46.2: soft light from all sides, so round things look round
  hemi = new THREE.HemisphereLight('#FFFFFF', '#CDB8A6', 1.9); scene.add(hemi);
  sun = new THREE.DirectionalLight('#FFE7C4', 2.6); sun.position.set(-9, 7, 4); sun.castShadow = !R3.light;
  sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.radius = 9; sun.shadow.blurSamples = 16; sun.shadow.bias = -.002; scene.add(sun);
  lampL = new THREE.PointLight('#FFD8A0', 4, 7, 1.5); lampL.position.set(-.8, 4.1, -1.3); scene.add(lampL);
  if (R3.real) startReal(RN);
  if (!R3._ev) { R3._ev = 1; document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) kick(); });
  window.addEventListener('resize', () => setTimeout(() => { if (R3.on && R3.refit) R3.refit(); }, 60)); }     // the full view scales the room (--fs): draw it sharp
  return true;
}
/* v46.2: the light of each time of day: [sky light, its colour, sun, its colour, studio light]; the light look has no studio light, so its sky light is stronger */
const LIGHTS = { day: [.62, '#FFFFFF', 3.0, '#FFF3E2', .43, 1.7], night: [.5, '#C9C2FF', .55, '#AFC3FF', .16, .8], dinner: [.65, '#E9D8FF', .75, '#AFC3FF', .2, 1.0] };
function lightUp(k, lamp, dist) {
  if (RL) { RL.light(WHM && !isEve() ? 'wh' : !LGM && isEve() ? 'city' : k, lamp, dist); return; }
  const q = LIGHTS[k]; hemi.intensity = R3.light ? q[5] : q[0]; hemi.color.set(q[1]); sun.intensity = q[2]; sun.color.set(q[3]); if (probe) probe.intensity = q[4]; lampL.intensity = lamp; lampL.distance = dist;
}
const kick = () => { need = Math.max(need, 2); if (!raf && R3.on) raf = requestAnimationFrame(loop); };
R3.kick = kick;

/* ---------- the room shell ---------- */
/* v53: evening in the lounge begins with its own dinner time */
let LGE = false; const eveNow = () => LGM ? LGE : isEve();
const skyShape = () => { const w = roomEl ? roomEl.clientWidth || 4 : 4, h = roomEl ? roomEl.clientHeight || 3 : 3; return w > h * 1.25 ? 'w' : h > w * 1.25 ? 't' : 's'; };
const sky = () => { const k = skyShape(), W = k === 't' ? 512 : 1024, H = k === 'w' ? 512 : 1024; const t = tex(W, H, (g, w, h) => skyDraw(g, w, h, eveNow())); t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; G._bgk = k + eveNow(); return t; };   // v46.2: with clouds
const SKYC = new THREE.Color('#9FC4E8'), bgNow = () => { if (RL) return SKYC; if (G._bg && G._bgk === skyShape() + eveNow()) return G._bg; if (G._bg) G._bg.dispose(); return G._bg = sky(); };
function pattern(kind, base, w, h, rep) {
  const t = tex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); const d = shade(base, .9);
    if (kind === 'stripes') { g.fillStyle = d; for (let x = 0; x < W; x += 64) g.fillRect(x, 0, 32, H); }
    if (kind === 'dots') { g.fillStyle = d; for (let y = 16; y < H; y += 64) for (let x = 16 + (y / 64 % 2) * 32; x < W; x += 64) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } }
    if (kind === 'bricks') { g.strokeStyle = d; g.lineWidth = 6; for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 32 % 2) * 32; x < W; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }
    if (kind === 'panels') { g.strokeStyle = d; g.lineWidth = 8; for (let x = 8; x < W; x += 64) { g.beginPath(); g.roundRect(x, 20, 48, H - 40, 8); g.stroke(); } }
    if (kind === 'tiles') { g.strokeStyle = d; g.lineWidth = 5; for (let i = 0; i <= W; i += 256 / 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.userData.wall = kind; t.userData.c = base; return t;
}
function floorTex(kind, a, b) {
  const t = tex(kind === 'wood' && !R3.light ? 1024 : 512, kind === 'wood' && !R3.light ? 1024 : 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h);
    if (kind === 'wood' && !R3.light) boards(g, w, h, a, shade); else if (kind === 'wood') for (let y = 0; y < h; y += 64) { g.fillStyle = (y / 64) % 2 ? shade(a, .94) : a; g.fillRect(0, y, w, 64); g.fillStyle = 'rgba(90,50,20,.22)'; g.fillRect(0, y, w, 3); g.fillRect(((y * 7) % 384) + 64, y, 3, 64); }
    if (kind === 'checker') { g.fillStyle = b; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) g.fillRect(x * 64, y * 64, 64, 64); }
    if (kind === 'tiles' || kind === 'stone') { g.strokeStyle = b; g.lineWidth = 8; const s = kind === 'tiles' ? 128 : 96; for (let i = 0; i <= w; i += s) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }
    if (kind === 'marble') { g.strokeStyle = b; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(Math.sin(i * 7) * 256 + 256, 0); g.bezierCurveTo(i * 40, 200, 500 - i * 30, 300, Math.cos(i * 3) * 256 + 256, 512); g.stroke(); } g.lineWidth = 4; for (let i = 0; i <= w; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4.2, 3.2); t.userData.floor = kind; t.userData.c = a; return t;
}
/* ---------- v42: the magic themes (themes3d.js) ---------- */
let THEMES3 = null;
const themeOf = id => id ? ((THEMES3 = THEMES3 || makeThemes({ grp, add, M, GLOW, RB, SPH, CYL, CONE, TOR, THREE, own, STAR }))[id] || null) : null;
const shopTheme = p => typeof isTod === 'function' && isTod(p) ? themeOf(p.room.th) : null;
function themePlane(g, TH, k, w, h, x, y, z, left) {
  const f = k === 'floor', px = f ? 512 : 1024, t = tex(px, f ? 512 : 480, TH[k]); if (f) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 5, h / 5); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), own(new THREE.MeshStandardMaterial({ map: t, roughness: .9 }))); m.geometry.userData.own = true; m.position.set(x, y, z);
  if (f) m.rotation.x = -Math.PI / 2; else if (left) m.rotation.y = Math.PI / 2; m.receiveShadow = true; g.add(m);
}
function themeCorners(p) {                              // up to two free corners of the shop's floor for the theme's big things
  const L = layout(p), boxes = Object.keys(L.lay).filter(k => L.items[k] !== 'wall' && L.items[k] !== 'rug').map(k => layBox(L.items[k], L.lay[k])).filter(Boolean), out = [];
  for (const [x, z] of [[LAY.x0 + .8, LAY.z1 - .7], [LAY.x1 - .7, LAY.z1 - .7], [LAY.x0 + .7, LAY.z0 + .7], [LAY.x1 - .6, 0]]) { const b = [x - .55, z - .55, x + .55, z + .55]; if (out.length < 2 && !boxes.some(q => layHit(q, b))) out.push([x, z]); }
  return out;
}
/* ---------- v43: the glass front (front3d.js draws it, front.js keeps the choices) ---------- */
let FRONT3 = null;
let PARTY3 = null;                                         // v44: the live birthday party (party3d.js)
const party3 = () => PARTY3 = PARTY3 || makeParty({ THREE, scene, grp, add, own, M, GLOW, RB, SPH, CYL, CONE, person, drop, light: () => R3.light, reduce, blink });
const front3 = () => FRONT3 = FRONT3 || makeFront({ THREE, geo, grp, add, part, own, M, GLOW, RB, SPH, CYL, tex, plane, shade, signPlane, STAR, light: () => R3.light, look: LOOK, kit, RLn: () => RL, bake: g => bake(g) });
let RIVER = null; const river3 = () => RIVER = RIVER || makeRiver({ geo, grp, add, M, GLOW, RB, SPH, CYL, bake, shade, light: () => R3.light });
let JOIN = null; const join = () => JOIN = JOIN || makeJoin({ THREE, geo, grp, add, part, M, GLOW, SPH, kit, bake, signPlane, RLn: () => RL });
const glassOn = p => typeof frontOf === 'function' && feat(p, 'room') && frontOf(p).on && !shopTheme(p) ? frontOf(p) : null;      // a magic theme paints the wall instead
const lgGlass = p => typeof winOf === 'function' && p.lg && p.lg.own && winOf(p).on && !(isTod(p) && themeOf(lgDec(p).th)) ? winOf(p) : null;
const ST = { on: false, t: 0, ps: [], key: '' };         // the look from the street, the people who walk by
function goodsOf(p) {                                    // what stands in the shop window: a painter for each product
  return frontGoods(p).map(x => g => { if (x.img) { const c = '#' + new THREE.Color().setHSL((hash(x.id) % 360) / 360, .65, .62).getHexString(); add(RB(.6, .66, .34, .08), M(c), 0, .33, 0, g);
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const q = new THREE.Mesh(geo('plfrg', () => new THREE.PlaneGeometry(.48, .48)), own(new THREE.MeshStandardMaterial({ map: tx, roughness: .7 }))); q.position.set(0, .35, .175); g.add(q);
      const im = new Image(); im.onload = () => { const m = Math.min(im.width, im.height); cv.getContext('2d').drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, 128, 128); tx.needsUpdate = true; kick(); }; im.src = photoUrl(x); }
    else { const b = grp(0, 0, 0, g); b.scale.setScalar(x.fig != null ? 1.25 : 1.5); plainGood(b, '#' + new THREE.Color().setHSL((hash(x.id) % 360) / 360, .65, .62).getHexString(), x); } });
}
function buildStreet(p, cs) {                            // only while the kid looks from the street
  const g = grp(), F = frontOf(p), L = layout(p), bx = Object.keys(L.lay).filter(k => !['wall', 'rug', 'shelf'].includes(L.items[k])).map(k => layBox(L.items[k], L.lay[k])).filter(Boolean);
  front3().outside(g, { x0: LAY.x0, x1: LAY.x1, z0: LAY.z0, z1: LAY.z1, wall: col(cs.wall), eve: isEve(), name: p.shopName, sign: F.sg || col(p.awn || cs.a1), aw: F.aw ? col(p.awn || cs.a1) : '', goods: F.dsp && !F.dsp.length ? [] : goodsOf(p), block: x => bx.some(q => layHit(q, [x - .44, -3.15, x + .44, -2.56])) });
  return bake(g);
}
const blkLive = () => { const b = LGM ? G._lgc : G._block; return b && b.userData.live; };
/* v53: the lounge's surroundings: the city street in front, the balcony and the river behind (river3d.js). RVW: the kid looks from the balcony ('river') or from the road ('road') */
const RVW = { k: '', a: 0 }; let LGDX = 0;               // LGDX: a big lounge moves the street's crossing to the right
const roadView = () => ST.on || (LGM && RVW.k === 'road');
function buildLgCity(eve) {
  const Q = LGG, xr = Q.terr ? Q.tx1 : Q.x1; LGDX = Math.max(0, xr + 3 - STX.cw0); const at = { x0: -4.1, x1: xr, b0: STX.cw0 + LGDX, b1: STX.cw1 + LGDX, eve }, g = grp(), b = RL ? RL.block({ RN, scene, x0: -4 - LGDX, x1: Q.x1 + .1 - LGDX, eve, riv: 3.4, xr: xr - LGDX }) : front3().block({ x1: xr, eve, riv: 3.4 }), r = RL ? RL.river(at) : river3().river(at), L = b.userData.live;
  b.position.x = LGDX; g.add(b, r, join().face({ x0: -4, x1: Q.x1 + .1, aw: '#E76F51' })); signPlane(g, 2.6, .66, t('lgT'), '#2A9D8F', '#FFFFFF', 0, 3.95, -3.72).rotation.y = Math.PI;
  const day = S.cur && S.cur.lg ? S.cur.lg.day | 0 : 0, own = !!(S.cur && S.cur.lg && S.cur.lg.own), GS = (own ? GUESTS : []).filter((q, i) => i < 2 || (i + day) % 2).slice(0, R3.light || RL ? 2 : 4).map(([x, z, ry, sit], i) => { const o = person(personLook(((hash(S.cur.id) % 1000) + day * 13 + i * 5 + 3) * 7919), {}), U = o.userData; o.position.set(x, sit ? .48 - .52 * U.body.scale.y : 0, z); o.rotation.y = ry; if (sit) { U.legs.forEach(l => { l.rotation.x = -1.45; }); U.arms.forEach((a, n) => { a.rotation.x = -.6; a.rotation.z = (n ? 1 : -1) * .1; }); } g.add(o); return o; });
  g.userData.live = { T: L.T, look: L.look, step(dt) { L.step(dt); WATER.value += dt; r.userData.live.step(dt); }, guests(T) { GS.forEach((o, i) => { const U = o.userData; if (U.head) U.head.rotation.y = Math.sin(T * .4 + i * 2.1) * .45; blink(U, T, i + 11); }); }, free() { if (L.free) L.free(); r.traverse(c => { if (c.isInstancedMesh) c.dispose(); if (c.isMesh && (c.material.isShaderMaterial || c.material.userData.own)) c.material.dispose(); }); } }; return g;
}
function syncWalkBy(p, lg) {                             // two people walk by behind the glass (not on the light look)
  const xr = lg ? (LGG.terr ? LGG.tx1 : LGG.x1) : LAY.x1, on = !reduce() && (lg || !R3.light) && !ROOM.edit && !S.lgArr, one = !ST.on && (roomEl.clientWidth < 480 || (lg && R3.light)), key = on ? (lg ? 'lg' : 'sh' + !!RL + (G._block ? G._block.id : 0)) + (lg && G._lgc ? G._lgc.id : '') + xr + one + isEve() : '';      // an upright phone draws the room small: fewer are enough
  if (ST.key === key) return; ST.ps.forEach(q => drop(q.o)); ST.ps = []; ST.key = key; ST.W = null; if (!on) return;
  const w = blkLive(); if (!w) return; ST.W = walkers(w.T, !RL);                                       // v52: both pavements and the zebra crossing (cityplan.js)
  ST.W.splice(one ? 2 : RL ? (lg ? 2 : 7) : 3); ST.W.forEach(q => { const o = person(personLook((hash(p.id) % 1000 + q.seed) * 7919), {}); scene.add(o); ST.ps.push({ o, w: q, s: q.seed, x: q.x }); });
}
function animWalkBy(dt, T) {
  const L = blkLive(); if (L && !ED.on && !reduce()) { L.step(Math.min(.25, dt)); if (ST.W) ST.W.step(Math.min(.12, dt)); if (LGM && L.guests) L.guests(T); }
  for (const q of ST.ps) { const U = q.o.userData;
    if (q.w) { const w = q.w; q.x = w.x; q.o.position.set(w.x + (LGM ? LGDX : 0), w.y, w.z); q.o.rotation.y = w.yaw; q.o.scale.setScalar(w.fade); q.o.visible = true; const c = w.z > -8.6; if (c !== q.sh) { q.sh = c; q.o.traverse(m => { if (m.isMesh) m.castShadow = c; }); } walkPose(q.o);      // over the road nobody sees their shadows
      blink(U, T, q.s); continue; } }
}
/* v53: k: 'river' (from the balcony), 'road' (the lounge from the street) or '' */
R3.lgView = k => { RVW.k = LGM ? k || '' : ''; RVW.a = 0; SW.id = null; ZM.z = 1; ZM.px = ZM.pz = 0; if (LGM) sync(); if (RN) RN.shadowMap.needsUpdate = true; need = 3; kick(); return RVW.k; };
R3.lgViewState = () => ({ k: RVW.k, a: RVW.a, water: WATER.value, guests: G._lgc ? 1 : 0, dx: LGDX, cam: cam ? cam.position.toArray().map(v => +v.toFixed(2)) : null });
R3.street = on => { on = !!on && !!S.cur && !WHM && !LGM && !!glassOn(S.cur); ST.on = on; SW.id = null; ZM.z = 1; ZM.px = ZM.pz = 0; sync(); RN.shadowMap.needsUpdate = true; need = 3; kick(); return on; };
R3.streetState = () => ({ on: ST.on, glass: !!(S.cur && glassOn(S.cur)), lg: !!(S.cur && lgGlass(S.cur)), built: !!G._street, ps: ST.ps.filter(q => !q.car).length, cars: ST.ps.filter(q => q.car).length + (blkLive() ? blkLive().T.cars.length : 0), goods: S.cur ? frontGoods(S.cur).length : 0, x: ST.ps.map(q => +q.x.toFixed(2)) });
function buildShell(p, cs) {
  const g = grp(), r = p.room, wall = col(cs.wall), wall2 = col(cs.wall2), fl = col(cs.floor), fl2 = col(cs.floor2), eve = isEve();
  const W = LAY.x1 - LAY.x0, D = LAY.z1 - LAY.z0, cx = (LAY.x0 + LAY.x1) / 2 - .15, cz = (LAY.z0 + LAY.z1) / 2 - .15, kw = W / 8.5, kd = D / 6.5;   // v19: the room grows with the shop
  add(RB(W + .5, .6, D + .5, .3), M(fl2), cx, -.3, cz, g);
  const wb = r.wall && r.wall !== 'paint' ? own(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9, map: pattern(r.wall, wall, 9, 4.6, [4 * kw, 2.2]) })) : M(wall);
  const wl = r.wall && r.wall !== 'paint' ? own(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9, map: pattern(r.wall, wall2, 7, 4.6, [3, 2.2]) })) : M(wall2);
  // walls with plain faces for patterns: a rounded frame and a flat inner face
  const GF = glassOn(p); if (GF) front3().shopWall(g, { W, cx, x1: LAY.x1, wall, wb, eve, fr: GF.fr });          // v43: the back wall is the shop window
  else {
    add(RB(W + .5, 4.6, .4, .2), M(wall), cx, 2.3, -3.3, g);
    const bw = new THREE.Mesh(geo('plbw' + W, () => new THREE.PlaneGeometry(W + .1, 4.4)), wb); bw.position.set(cx + .1, 2.3, -3.095); bw.receiveShadow = true; g.add(bw);
    add(RB(W + .1, .9, .06, .03), M(shade(wall, .93)), cx + .1, .45, -3.06, g);
  }
  // v34: the left wall has a real doorway for the warehouse door (staff only). v52: it leads to the corridor; the wall ends behind it, from there on a low wall (join3d.js) lets the kid look in
  const WE = 3.4, WD = WE - LAY.z0, wz = (LAY.z0 + WE) / 2 - .15, dz = DZ, gap = staffOn(p) ? [dz - .74, dz + .74] : null, GH = 2.56, z0 = wz + .1 - (WD + .1) / 2, z1 = wz + .1 + (WD + .1) / 2;
  const zs = (a, b) => gap ? [[a, gap[0]], [gap[1], b]] : [[a, b]];                   // the wall's stretches beside the doorway
  zs(wz - (WD + .5) / 2, 3.45).forEach(([a, b]) => add(RB(.4, 4.6, b - a, .2), M(wall2), -4.3, 2.3, (a + b) / 2, g));
  if (gap) add(RB(.4, 4.6 - GH, gap[1] - gap[0] + .1, .05), M(wall2), -4.3, (4.6 + GH) / 2, dz, g);
  const lwSeg = (a, b, y0, y1) => { const m = new THREE.Mesh(uvPlane(b - a, y1 - y0, [(z1 - b) / (z1 - z0), (y0 - .1) / 4.4, (b - a) / (z1 - z0), (y1 - y0) / 4.4]), wl); m.position.set(-4.095, (y0 + y1) / 2, (a + b) / 2); m.rotation.y = Math.PI / 2; m.receiveShadow = true; g.add(m); };
  zs(z0, z1).forEach(([a, b]) => lwSeg(a, b, .1, 4.5)); if (gap) lwSeg(gap[0], gap[1], GH, 4.5);
  zs(z0, z1).forEach(([a, b]) => add(RB(.06, .9, b - a, .03), M(shade(wall2, .93)), -4.06, .45, (a + b) / 2, g));
  const TH = shopTheme(p); if (TH) {                       // v42: a magic theme covers both walls and the floor, with a few 3D things
    themePlane(g, TH, 'wall', W + .1, 4.4, cx + .1, 2.3, -3.02, 0); themePlane(g, TH, 'wall', WD + .1, 4.4, -4.02, 2.3, wz + .1, 1); themePlane(g, TH, 'floor', W, D, cx + .15, .008, cz + .15);
    TH.hang(g, Array.from({ length: Math.floor(W / .75) }, (_, i) => -3.7 + i * .75), -2.95, 4.5);
    themeCorners(p).forEach(([x, z], n) => TH.corner(grp(x, 0, z, g), n)); }
  if (r.dado && !TH && feat(p, 'room')) dadoBands(g, r.dado, cs, W, WD, cx, wz, gap, !!GF);              // v23: the lower wall the kid chose
  G.whDoor = null; if (staffOn(p)) {                      // v24: the side door to the warehouse, staff only; v52: its two leaves swing (join3d.js)
    const sd = grp(-4.05, 0, DZ, g); sd.rotation.y = Math.PI / 2; signPlane(sd, 1.4, .38, '🏬 ' + t('whT'), '#264653', '#FFFFFF', 0, 2.9, .08); G.whDoor = grp(0, 1.2, .1, sd); G.whDoor.userData.part = true; }
  if (!R3.light) {                                       // v46.2: soft shadows where the walls and the floor meet, a skirting board and a rail
    const xa = -4.1, xb = LAY.x1 + .05, za = -3.08, zb = 3.3, y = .014, H = 4.45, e = .012, L = [[[xa, y, za], [xb, y, za], [0, 0, .75], GF ? .7 : 1], [[xa, y, za], [xa, y, gap ? gap[0] : zb], [.75, 0, 0]]]; if (gap) L.push([[xa, y, gap[1]], [xa, y, zb], [.75, 0, 0]]);
    L.push([[xa + .06, .02, za + e], [xa + .06, H, za + e], [.8, 0, 0], .8], [[xa + e, .02, za + .06], [xa + e, H, za + .06], [0, 0, .8], .8]); LOOK.seams(g, L);
    if (!TH) { const sk = M(shade(wall, 1.08)), sk2 = M(shade(wall2, 1.08)); if (!GF) add(RB(W + .1, .14, .1, .02), sk, cx + .1, .07, -3.04, g); zs(z0, z1).forEach(([a, b]) => add(RB(.1, .14, b - a, .02), sk2, -4.04, .07, (a + b) / 2, g));
      if (!r.dado) { if (!GF) add(RB(W + .1, .07, .1, .02), sk, cx + .1, .92, -3.04, g); zs(z0, z1).forEach(([a, b]) => add(RB(.1, .07, b - a, .02), sk2, -4.04, .92, (a + b) / 2, g)); } }
  }
  // floor with its pattern
  const ftx = floorTex(r.floor || 'wood', fl, fl2); ftx.repeat.set(ftx.repeat.x * kw, ftx.repeat.y * kd);
  const ft = own(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .85, map: ftx }));
  const f = new THREE.Mesh(geo('plfl' + W + 'x' + D, () => new THREE.PlaneGeometry(W, D)), ft); f.rotation.x = -Math.PI / 2; f.position.set(cx + .15, .004, cz + .15); f.receiveShadow = true; g.add(f);
  // v18: the rug is in the layout (buildDecor)
  // window (night blue in the evening) with a white frame
  const arch = new THREE.Shape(); arch.moveTo(-.6, 0); arch.lineTo(-.6, .9); arch.absarc(0, .9, .6, Math.PI, 0, true); arch.lineTo(.6, 0); arch.lineTo(-.6, 0);
  const win = new THREE.Mesh(new THREE.ShapeGeometry(arch), own(new THREE.MeshBasicMaterial({ color: new THREE.Color(eve || p.skin === 'space' ? '#22306B' : '#BFE8FF').multiplyScalar(eve ? 1 : 1.25), transparent: false })));
  win.material.userData.keep = true; win.geometry.userData.own = true; win.position.set(-4.08, 2.9, -1.0); win.rotation.y = Math.PI / 2; g.add(win);
  add(TOR(.6, .07, 10, 32, Math.PI), M('#FFFFFF'), -4.06, 3.8, -1.0, g).rotation.y = Math.PI / 2;
  add(RB(.1, .9, .1, .03), M('#fff'), -4.06, 3.35, -.4, g); add(RB(.1, .9, .1, .03), M('#fff'), -4.06, 3.35, -1.6, g); add(RB(.14, .1, 1.4, .03), M('#fff'), -4.04, 2.88, -1.0, g);
  if (eve) [[-.75, 3.5], [-1.25, 3.2], [-.9, 3.05]].forEach(([z, y]) => add(SPH(.025, 6, 4), GLOW('#FFF7C2'), -4.07, y, z, g));
  // hanging lamps (glow brighter in the evening)
  G.lamps = [[-1.9, 4.6, -1.6], [.3, 4.6, -1.6]].map(([x, y, z]) => { const l = part(grp(x, y, z, g));
    add(geo('lampsh', () => new THREE.SphereGeometry(.3, 20, 10, 0, 6.3, 0, 1.57)), M('#2F3E66', { side: THREE.DoubleSide }), 0, 0, 0, l);
    add(SPH(.12, 12, 8), GLOW(eve ? '#FFD27A' : '#FFE2A0'), 0, -.02, 0, l); add(CYL(.006, .006, 2, 4), M('#2F3E66'), 0, 1, 0, l); return l; });
  return bake(g);
}

/* v52: the corridor, the swing doors, the yard (join3d.js); on the shop's leaf: employees only */
function buildJoin(p, dc) {
  const g = join().build({ x1: LAY.x1, door: staffOn(p), dc, eve: isEve() }), D = g.userData.D[0]; if (!D) return g;
  const eo = plane(.5, .32, tex(392, 248, (q, W, H) => { q.fillStyle = '#FFFFFF'; q.beginPath(); q.roundRect(4, 4, W - 8, H - 8, 26); q.fill(); q.strokeStyle = '#B91C1C'; q.lineWidth = 10; q.stroke();
    q.fillStyle = '#B91C1C'; q.textAlign = 'center'; q.textBaseline = 'middle'; const L = t('empOnly').toUpperCase().split(' '), a = L.length > 1 ? [L.slice(0, -1).join(' '), L[L.length - 1]] : L;
    a.forEach((w, i) => { fitText(q, w, W - 50, 84); q.fillText(w, W / 2, H / 2 + (i - (a.length - 1) / 2) * 92 + 4); }); }), D.L[1]); own(eo.material); eo.position.set(-.36, 1.24, .06); return g;
}
/* ---------- furniture: back shelf, side cabinet, counter, door; coloured by the furniture material (--w1..--w4) ---------- */
function wood(cs) { const a = col(cs.w1 || '#D69A5A'), b = col(cs.w2 || '#8A5527'), c = col(cs.w3 || '#A86A31'), d = col(cs.w4 || '#E8B57A'); return { plank: M(a), frame: M(b), body: M(c), light: M(d) }; }
const woodT = cs => ({ plank: col(cs.w1 || '#D69A5A'), frame: col(cs.w2 || '#8A5527'), body: col(cs.w3 || '#A86A31'), light: col(cs.w4 || '#E8B57A') });
function buildFurniture(p, cs, L) {
  const g = grp(), W = wood(cs), WT3 = woodT(cs), eve = isEve(), P = ROOM.edit ? part : (o => o), th = evtTheme(p), evt = EVT[th] && feat(p, 'room');
  const sh = P(grp(0, 0, 0, g)); G.shelf = sh; place(sh, poseOf(L, 'shelf')); sh.userData.lk = 'shelf';
  if (!kit('WallShelf', sh, { tint: WT3 })) { [1.5, 2.6].forEach(y => add(RB(4.6, .14, .7, .06), W.plank, 0, y, 0, sh));
  [-2.25, 2.25].forEach(x => add(RB(.12, 1.25, .6, .05), W.frame, x, 2.05, -.05, sh)); }
  if (evt) { garland3(sh, [-2.2, 2.52, .37], [2.2, 2.52, .37], th, 7); garland3(sh, [-2.2, 1.42, .37], [2.2, 1.42, .37], th, 7); }
  const side = P(grp(0, 0, 0, g)); G.side = side; place(side, poseOf(L, 'side')); side.userData.lk = 'side';
  sideCab(side, W, WT3);
  if (evt) garland3(side, [.5, 2.05, -1.25], [.5, 2.05, 1.25], th, 3);
  if (dealCorner(p)) { const b = grp(.08, 0, 1.33, side); add(RB(.75, 1.6, .04, .04), M('#E63946'), 0, 1.25, 0, b);     // the deals corner: a tall SALE banner on the cabinet end, a % badge on top
    const tt = plane(.6, 1.4, tex(96, 224, (q, w, h) => { q.translate(w / 2, h / 2); q.rotate(-Math.PI / 2); q.fillStyle = '#fff'; fitText(q, t('saleT'), h - 30, 60); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t('saleT'), 0, 4); }), b); own(tt.material); tt.position.set(0, 1.25, .03);
    add(CYL(.22, .22, .06, 18), M('#FFC300'), 0, 2.45, 0, b).rotation.x = Math.PI / 2; const pc = plane(.3, .3, tex(64, 64, (q, w, h) => { q.fillStyle = '#C1121F'; q.font = '900 44px ' + FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('%', w / 2, h / 2 + 3); }), b); own(pc.material); pc.position.set(0, 2.45, .04); }
  const ct = P(grp(0, 0, 0, g)); G.counter = ct; place(ct, poseOf(L, 'counter')); ct.userData.lk = 'counter';
  if (!kit('Counter', ct, { tint: WT3 })) { add(RB(2.6, 1.1, 1.0, .2), W.body, 0, .55, .25, ct); add(RB(2.8, .14, 1.15, .07), W.light, 0, 1.16, .25, ct);
  if (!R3.light) { [-.84, 0, .84].forEach(x => { add(RB(.74, .7, .05, .05), W.light, x, .56, .745, ct); add(RB(.6, .56, .05, .04), W.body, x, .56, .765, ct); }); add(RB(2.64, .12, 1.05, .03), W.frame, 0, .06, .25, ct); } }   // v46.2: panels and a plinth
  const reg = grp(1.0, 1.23, .25, ct); G.reg = reg;
  if (!kit('Register', reg)) { add(RB(.6, .38, .5, .12), M('#334155'), 0, .19, 0, reg); add(geo('regscr', () => new THREE.BoxGeometry(.32, .12, .02)), GLOW('#9FF2D0'), 0, .27, .26, reg); add(RB(.5, .06, .2, .03), M('#FFC300'), 0, .02, .32, reg); }
  add(RB(1.2, .35, .8, .08), W.frame, -.3, .175, -.8, ct);              // the step the keeper stands on
  [eqOf(p, 'counter'), eqOf(p, 'counter', 1)].filter(Boolean).forEach((d, i) => { const s = grp(-1.15 + i * .55, 1.23, .5, ct); (DESK[d.id] || DESK.counter_gift)(s); });   // desk things
  if (evt) garland3(ct, [-1.35, 1.12, .83], [1.25, 1.12, .83], th, 6);
  if (!R3.light) { LOOK.under(side, .15, 0, .95, 2.9); LOOK.under(ct, 0, .25, 2.75, 1.15); LOOK.under(ct, -.3, -.8, 1.3, .9); if (!ROOM.edit) mergeMapped(g, LOOK.SOFT); }
  if (R3.light) [[sh, 0, .05, 2.6, .9], [side, .15, 0, .9, 2.8], [ct, 0, .25, 2.9, 1.3]].forEach(([o, x, z, w, d]) => { const b = new THREE.Mesh(BLOB, BLOBM); b.rotation.x = -Math.PI / 2; b.scale.set(w, d, 1); b.position.set(x, .011, z); o.add(b); });   // light look: soft shadows under the furniture
  // the door (fixed on the back wall) swings on its hinge
  const dc = col(cs.door || '#14B8A6');
  // v20: the doorway shows the street outside (it used to show the lower wall band when the door opened); white posts and a top frame
  const GF = glassOn(p); if (!GF) { const out = plane(1.3, 2.6, outsideTex(eve), g); own(out.material); out.material.userData.keep = true; out.position.set(3.3, 1.3, -3.02); out.renderOrder = 1; }
  if (!kit('DoorFrame', g, { x: 3.3, z: -3.0, sy: 1.04, tint: { a: shade(dc, 1.5) } })) [[2.6, 1.36, .1, 2.75], [4.0, 1.36, .1, 2.75], [3.3, 2.69, 1.5, .1]].forEach(([x, y, w, h]) => add(RB(w, h, .1, .03), M(shade(dc, 1.5)), x, y, -3.0, g));
  const hinge = part(grp(3.95, 0, -2.97, g)), door = grp(-.65, 0, 0, hinge); G.door = hinge;   // v20: hinged on the right, it opens from left to right into the shop
  const KD = !GF && kit('DoorLeaf', door, { x: .645, sy: 1.075, tint: { a: dc } });
  if (GF) front3().glassDoor(door, dc); else if (!KD) add(RB(1.3, 2.6, .12, .08), M(dc), 0, 1.3, 0, door);
  if (!KD) add(SPH(.07, 10, 8), M('#FFC300'), -.5, 1.25, .1, door);
  if (!GF && !KD) add(RB(.8, .6, .04, .04), M(eve ? '#2B3A75' : '#BFE8FF'), 0, 2.25, .08, door);
  G.doorSign = plane(.8, .32, null, door); G.doorSign.position.set(0, 1.9, .085);
  bake(g); return g;
}
function outsideTex(eve) {                             // v20: what you see through the open door: sky, a pavement, a little tree
  return tex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h * .7); gr.addColorStop(0, eve ? '#1E2A5E' : '#7CC8FF'); gr.addColorStop(1, eve ? '#4B4A8A' : '#D8F1FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = eve ? '#2F3B5C' : '#8FD08A'; g.fillRect(0, h * .62, w, h * .1); g.fillStyle = eve ? '#55607A' : '#CFC6B8'; g.fillRect(0, h * .72, w, h * .28);
    g.strokeStyle = eve ? '#454F69' : '#B5AB9B'; g.lineWidth = 3; for (let y = h * .78; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = eve ? '#263850' : '#3FA34D'; g.beginPath(); g.arc(w * .75, h * .5, 26, 0, 7); g.fill(); g.fillStyle = '#7A4A2A'; g.fillRect(w * .75 - 4, h * .55, 8, h * .1);
    if (eve) { g.fillStyle = '#FFF7C2'; [[20, 30], [90, 50], [50, 80]].forEach(([x, y]) => g.fillRect(x, y, 3, 3)); } });
}
function doorSignTex(open) {
  return tex(256, 102, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 14); g.fill(); g.fillStyle = open ? '#16A34A' : '#DC2626';
    const s = t(open ? 'open' : 'closed').toUpperCase(); fitText(g, s, w - 30, 56); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + 3); });
}

/* ---------- the shop name banner and the wall signs ---------- */
function buildBanner(p, cs) {
  const g = grp(-.9, 3.95, -3.08), kind = p.eq.sign || (tierOf(p).id === 'mega' ? 'gold' : ''), a1 = col(cs.a1 || '#2EC4B6');
  const bg = kind === 'sign_wood' ? '#A16207' : kind === 'sign_neon' ? '#0F172A' : kind === 'gold' ? '#F59E0B' : a1;
  add(RB(2.6, .55, .1, .14), M(bg), 0, 0, 0, g);
  if (kind === 'sign_wood') add(RB(2.7, .62, .06, .16), M('#78350F'), 0, 0, -.03, g);
  const stars = '★'.repeat(Math.min(3, tierIx(p))), txt = (stars ? stars + ' ' : '') + p.shopName + (stars ? ' ' + stars : '');
  const tx = own(plane(2.5, .5, tex(512, 102, (q, w, h) => { q.fillStyle = kind === 'sign_wood' ? '#FEF3C7' : kind === 'gold' ? '#78350F' : '#fff'; fitText(q, txt, w - 30, 48);
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.direction = document.dir === 'rtl' ? 'rtl' : 'ltr'; if (kind === 'sign_neon') { q.shadowColor = a1; q.shadowBlur = 14; } q.fillText(txt, w / 2, h / 2 + 3); }), g).material);
  g.children[g.children.length - 1].position.z = .055;
  bake(g); return g;
}
function wallSignTex(k) {
  const txt = t('sgt_' + k.slice(3)), C = { sg_sale: ['#E63946', '#fff'], sg_disc: ['#7C3AED', '#fff'], sg_new: ['#16A34A', '#fff'], sg_half: ['#FFC300', '#C1121F'] }[k] || ['#E63946', '#fff'];
  return tex(256, 128, (g, w, h) => { g.fillStyle = C[0]; g.beginPath(); if (k === 'sg_half') g.ellipse(w / 2, h / 2, w / 2 - 4, h / 2 - 4, -.12, 0, 7); else g.roundRect(4, 14, w - 8, h - 28, 18); g.fill();
    if (k !== 'sg_half') { g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke(); } g.fillStyle = C[1]; fitText(g, txt, w - 40, 60); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = k === 'sg_half' ? 'ltr' : (document.dir || 'ltr'); g.fillText(txt, w / 2, h / 2 + 3); });
}

/* ---------- toys: small 3D models for categories, desk things, plants, wall things and pets ---------- */
/* v47: the item library (library.js): one painter for each id; a little one's figurine is the thing with its number in LIB_TOD */
let ITEMS = null;
const items3 = () => ITEMS = ITEMS || makeItems({ MD: LOOK.MD, FRIES: LOOK.FRIES, THREE, geo, RB, SPH, CYL, CONE, TOR, M, add, grp });
function LIBI(b, id) { const f = items3()[id]; if (!f) return false; const q = grp(0, 0, 0, b); q.scale.setScalar(1.18); f(q); return true; }
const FIG = (b, x) => LIBI(b, figLib(x.fig));
const plainGood = (b, c, x) => x.fig != null ? FIG(b, x) : (x.lib && LIBI(b, x.lib)) || (TOY[x.cat] || TOY.other)(b, c, x);      // a thing without a photo on a shelf
/* v37: in a Little one's shop and lounge, little kids play on the playground and in the kids corner */
function kidPlay(par, n, at) {
  if (!(typeof isTod === 'function' && isTod(S.cur))) return;
  G.kp = G.kp || [];
  at.slice(0, n).forEach(([x, z, kind], i) => { const lk = Object.assign(personLook(h32('kid' + i + (S.cur && S.cur.id)) + i * 977), { age: 'kid', beard: 'none', pose: kind === 'cheer' ? 'cheer' : 'stand' });
    const k = person(lk); k.scale.setScalar(.55); const b = grp(x, 0, z, par); b.add(k); G.kp.push({ o: k, kind, x, z, ph: i * 1.7 }); });
}
function animKids(T) {
  (G.kp || []).forEach(q => { if (!q.o.parent) return; const t = T + q.ph, o = q.o;
    if (q.kind === 'slide') { const c = (t % 3.2) / 3.2; o.userData.legs.forEach(l => { l.rotation.x = c < .75 ? -1.45 : 0; }); if (c < .35) { o.position.set(0, .55, -.1); o.rotation.y = 0; } else if (c < .75) { const u = (c - .35) / .4; o.position.set(0, .55 - u * .5, -.1 + u * .9); } else o.position.set(0, .03 + Math.abs(Math.sin(t * 6)) * .05, .85); }
    else if (q.kind === 'pit') { o.position.y = .1 + Math.abs(Math.sin(t * 4)) * .18; o.rotation.y = Math.sin(t * .9) * .8; }
    else { o.position.y = Math.abs(Math.sin(t * 5)) * .12; o.rotation.y = t * .7; } });
}
/* v46.2: the free models (look3d.js) stand in for the simple shapes on full graphics */
const LOOK = makeLook({ THREE, geo, RB, M, GLOW, grp, add, shade, tex, light: () => R3.light, RLn: () => RL });
const TOY = {
  toys: (g, c) => { add(SPH(.2, 14, 12), M(c), 0, .18, 0, g); add(SPH(.15, 14, 12), M(c), 0, .45, 0, g); [-1, 1].forEach(s => add(SPH(.06, 8, 6), M(c), s * .11, .57, 0, g)); add(SPH(.06, 8, 6), M('#FFE7C7'), 0, .42, .13, g); },
  books: (g, c) => { [[c, .38], ['#FFD23F', .46], ['#3DDC84', .34], ['#FF4D6D', .42]].forEach(([k, h], i) => add(RB(.1, h, .32, .03), M(k), -.16 + i * .11, h / 2, 0, g)); },
  clothes: (g, c) => { add(RB(.42, .1, .34, .04), M(c), 0, .05, 0, g); add(RB(.42, .1, .34, .04), M(shade(c, 1.2)), 0, .15, 0, g); add(RB(.44, .1, .36, .04), M(c), 0, .25, 0, g); add(RB(.16, .02, .06, .01), M('#fff'), 0, .31, .12, g); },
  food: (g) => { add(CYL(.24, .18, .14, 18), M('#C98B5E'), 0, .07, 0, g); [['#FF4D6D', -.08, 0], ['#FFD23F', .09, .02], ['#3DDC84', 0, -.08], ['#FF8A3D', .01, .1]].forEach(([c, x, z]) => add(SPH(.09, 10, 8), M(c), x, .2, z, g)); },
  art: (g, c) => { add(CYL(.26, .26, .04, 20), M('#E8C9A0'), 0, .06, 0, g).scale.z = .75; ['#FF4D6D', '#FFD23F', '#4D9BFF', '#3DDC84'].forEach((k, i) => add(SPH(.05, 8, 6), M(k), Math.cos(i * 1.2 - 1) * .15, .1, Math.sin(i * 1.2 - 1) * .1, g).scale.y = .5);
    const b = add(CYL(.02, .02, .45, 6), M(c), .08, .26, -.05, g); b.rotation.z = -.6; },
  games: (g, c) => { add(RB(.46, .12, .26, .06), M(c), 0, .1, 0, g); [-1, 1].forEach(s => add(SPH(.1, 10, 8), M(c), s * .19, .1, .03, g).scale.y = .7); add(CYL(.035, .035, .04, 8), M('#fff'), -.15, .17, 0, g); [[.12, 0], [.18, .05], [.18, -.05]].forEach(([x, z], i) => add(SPH(.03, 6, 4), M(['#FFD23F', '#4D9BFF', '#FF4D6D'][i]), x, .17, z, g)); },
  other: (g, c) => { add(RB(.4, .36, .36, .08), M(c), 0, .18, 0, g); add(RB(.08, .38, .38, .02), M('#fff'), 0, .18, 0, g); add(TOR(.07, .03, 6, 12), M('#fff'), 0, .4, 0, g); },
  // v35: cold food (a milk carton and an ice cream cup), electronics (a phone on its stand), luxuries (a jewel box with a diamond)
  cold: (g, c) => { add(RB(.2, .34, .2, .02), M('#FFFFFF'), -.1, .17, 0, g); add(RB(.2, .1, .2, .02), M(c), -.1, .39, 0, g); add(RB(.21, .08, .21, .01), M(c), -.1, .22, 0, g);
    add(CYL(.1, .08, .14, 14), M('#F4A3B5'), .14, .07, .02, g); add(SPH(.1, 12, 10), M('#FFF1D6'), .14, .18, .02, g); add(SPH(.07, 10, 8), M(c), .14, .26, .02, g); },
  elec: (g, c) => { add(RB(.36, .04, .24, .02), M('#334155'), 0, .02, 0, g); const ph = grp(0, .04, -.03, g); ph.rotation.x = -.25;
    add(RB(.3, .5, .045, .04), M('#1F2937'), 0, .25, 0, ph); add(RB(.25, .42, .01, .01), GLOW(c), 0, .26, .026, ph); add(SPH(.015, 6, 4), M('#9CA3AF'), 0, .045, .026, ph); },
  lux: (g, c) => { add(RB(.36, .18, .28, .04), M(c), 0, .09, 0, g); add(RB(.38, .05, .3, .02), M('#D4AF37', { metalness: .8, roughness: .25 }), 0, .2, 0, g);
    const d = add(geo('lxgem', () => new THREE.OctahedronGeometry(.11, 0)), M('#DFF6FF', { metalness: .2, roughness: .05, emissive: '#7DD3FC', emissiveIntensity: .35 }), 0, .34, 0, g); d.scale.y = 1.3; },
};
const DESK = {
  counter_bag: g => { add(RB(.34, .4, .18, .04), M('#FF8FB1'), 0, .2, 0, g); add(TOR(.09, .02, 6, 14, Math.PI), M('#C2185B'), 0, .4, 0, g); },
  counter_candy: g => { add(CYL(.15, .15, .3, 16), M('#EAF6FF', { transparent: true, opacity: .55 }), 0, .15, 0, g); add(CYL(.16, .16, .06, 16), M('#FF4D6D'), 0, .32, 0, g); ['#FF4D6D', '#FFD23F', '#3DDC84', '#4D9BFF'].forEach((k, i) => add(SPH(.055, 8, 6), M(k), Math.cos(i * 1.6) * .07, .08 + (i % 2) * .08, Math.sin(i * 1.6) * .07, g)); },
  counter_gift: g => TOY.other(g, '#FFC300'),
  counter_flowers: g => { add(CYL(.1, .08, .26, 14), M('#7DD3FC'), 0, .13, 0, g); ['#FF4D6D', '#FFD23F', '#F472B6'].forEach((k, i) => { add(CYL(.012, .012, .3, 4), M('#16A34A'), (i - 1) * .06, .38, 0, g); add(SPH(.07, 8, 6), M(k), (i - 1) * .08, .55, 0, g); }); },
  counter_cocoa: g => { add(CYL(.1, .09, .2, 14), M('#F8FAFC'), 0, .1, 0, g); add(CYL(.085, .085, .02, 14), M('#7C4A21'), 0, .2, 0, g); add(TOR(.06, .018, 6, 12), M('#F8FAFC'), .11, .1, 0, g).rotation.y = Math.PI / 2; },
  counter_ice: g => { add(CONE(.08, .26, 12), M('#E8B57A'), 0, .13, 0, g).rotation.x = Math.PI; add(SPH(.1, 10, 8), M('#FFB4C8'), 0, .3, 0, g); add(SPH(.08, 10, 8), M('#FFF4E6'), 0, .4, 0, g); },
  counter_apple: g => { add(SPH(.14, 12, 10), M('#E11D48'), 0, .14, 0, g); add(CYL(.012, .012, .08, 4), M('#7C4A21'), 0, .3, 0, g); add(SPH(.05, 6, 4), M('#16A34A'), .05, .31, 0, g).scale.set(1, .4, .6); },
  counter_lantern: g => lantern(g, '#F59E0B', .9),
};
function lantern(g, c, s) {
  const L = grp(0, 0, 0, g); L.scale.setScalar(s || 1);
  add(CYL(.09, .12, .05, 8), M('#B45309'), 0, .03, 0, L); add(CYL(.1, .1, .22, 8), GLOW('#FFE7A3'), 0, .16, 0, L); add(CYL(.12, .09, .05, 8), M('#B45309'), 0, .29, 0, L); add(CONE(.07, .1, 8), M(c), 0, .36, 0, L); add(TOR(.03, .008, 4, 8), M('#B45309'), 0, .43, 0, L);
  return L;
}
const PLANT = {
  plant_pot: g => { add(CYL(.26, .2, .38, 16), M('#FF8A3D'), 0, .19, 0, g); [[0, .65, 0, .3], [-.18, .55, .05, .2], [.18, .58, -.04, .22], [.05, .5, .18, .18]].forEach(([x, y, z, r]) => add(SPH(r, 12, 10), M('#3DDC84'), x, y, z, g)); },
  plant_cactus: g => { add(CYL(.24, .18, .3, 14), M('#E76F51'), 0, .15, 0, g); add(CAP(.13, .5, 4, 10), M('#2A9D8F'), 0, .62, 0, g); [-1, 1].forEach(s => { const a = add(CAP(.07, .18, 4, 8), M('#2A9D8F'), s * .2, .62 + s * .06, 0, g); }); add(SPH(.05, 6, 4), M('#FF4D6D'), 0, .96, 0, g); },
  plant_sun: g => { add(CYL(.2, .16, .3, 14), M('#4D9BFF'), 0, .15, 0, g); add(CYL(.025, .025, .9, 6), M('#16A34A'), 0, .7, 0, g); const f = grp(0, 1.15, .05, g); f.rotation.x = -.4; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(SPH(.08, 6, 4), M('#FFD23F'), Math.cos(a) * .15, Math.sin(a) * .15, 0, f).scale.set(1, .5, .3); } add(CYL(.1, .1, .05, 14), M('#7C4A21'), 0, 0, .02, f).rotation.x = Math.PI / 2; },
  plant_tulip: g => { add(CYL(.22, .18, .3, 14), M('#F472B6'), 0, .15, 0, g); [['#FF4D6D', -.1], ['#FFD23F', .1], ['#A78BFA', 0]].forEach(([c, x], i) => { add(CYL(.015, .015, .45, 4), M('#16A34A'), x, .5, i === 2 ? .08 : 0, g); add(geo('tulip', () => new THREE.SphereGeometry(.08, 10, 8, 0, 6.3, 0, 2.2)), M(c), x, .76, i === 2 ? .08 : 0, g).rotation.x = Math.PI; }); },
  plant_palm: g => { add(CYL(.3, .24, .35, 14), M('#C98B5E'), 0, .17, 0, g); for (let i = 0; i < 6; i++) add(CYL(.09 - i * .006, .1 - i * .006, .25, 8), M(i % 2 ? '#B07A4F' : '#9A6640'), Math.sin(i * .4) * .05, .45 + i * .24, 0, g);
    for (let i = 0; i < 7; i++) { const l = grp(0, 1.85, 0, g); l.rotation.y = i / 7 * Math.PI * 2; const c = add(CONE(.12, .9, 6), M('#2A9D8F'), 0, 0, .42, l); c.rotation.x = Math.PI / 2 + .45; c.scale.set(1, 1, .25); } },
  plant_blossom: g => { add(CYL(.3, .24, .35, 14), M('#C98B5E'), 0, .17, 0, g); add(CYL(.07, .1, 1.2, 8), M('#8B5A2B'), 0, .9, 0, g); [[0, 1.7, 0, .55], [-.35, 1.5, .1, .38], [.35, 1.55, -.05, .4], [0, 1.45, .35, .35]].forEach(([x, y, z, r]) => add(SPH(r, 14, 10), M('#F9A8D4'), x, y, z, g)); [[.2, 1.95, .2], [-.3, 1.75, .3], [.4, 1.6, .3]].forEach(([x, y, z]) => add(SPH(.07, 6, 4), M('#FFFFFF'), x, y, z, g)); },
};
const KPLANT = { plant_pot: 'PlantMonstera', plant_cactus: 'PlantCactus', plant_palm: 'PlantPalm', plant_sun: 'PlantSun', plant_tulip: 'PlantTulip', plant_blossom: 'PlantBlossom' };
for (const [set, by] of [[PLANT, LOOK.PLANTS], [DESK, LOOK.DESKS]]) for (const k in by) { const was = set[k]; set[k] = g => R3.light ? was(g) : by[k](g); }
for (const [k, any] of [['food', LOOK.ANYF], ['cold', LOOK.ANYC]]) { const was = TOY[k]; TOY[k] = (g, c, x) => R3.light ? was(g, c) : LOOK.goods(g, x, any, hash); }
const EV3 = makeEvent({ THREE, geo, M, GLOW, add, grp, RB, SPH, CYL, CONE, TOR, CAP, lantern }); Object.assign(PLANT, EV3.PLANT); Object.assign(DESK, EV3.DESK); for (const k in KPLANT) { const was = PLANT[k]; PLANT[k] = g => kit(KPLANT[k], g, { s: 1.1 }) || was(g); }   // v46: the prizes of the events
/* the big pine dressed for the event (same choice as the 2D room: winter, ramadan, eid, spring, summer, autumn, party, none) */
function pine(g, th) {
  add(CYL(.3, .25, .4, 16), M('#C1121F'), 0, .2, 0, g);
  [[.95, .9, .75], [.75, .8, 1.35], [.55, .7, 1.9]].forEach(([r, h, y]) => add(CONE(r, h, 24), M('#1B9E5A'), 0, y, 0, g));
  const spots = n => Array.from({ length: n }, (_, i) => { const y = .5 + (i / n) * 1.6, r = .88 - (i / n) * .66, a = i * 2.4; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  const bulbs = []; const lights = cs => spots(16).forEach(([x, y, z], i) => bulbs.push([x * 1.03, y, z * 1.03, cs[i % cs.length]]));
  const balls = cs => spots(12).forEach(([x, y, z], i) => add(SPH(.075, 10, 8), M(cs[i % cs.length], { roughness: .4 }), x * .98, y - .08, z * .98, g));
  const star = c => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .08 : .18, a = i / 10 * Math.PI * 2 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const m = add(geo('star', () => new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false })), GLOW(c), 0, 2.45, -.025, g); return m; };
  const moon = () => { const m = add(TOR(.14, .05, 8, 20, 4.2), GLOW('#FFD23F'), 0, 2.48, 0, g); m.rotation.z = 1.2; return m; };
  const flags = cs => { for (let k = 0; k < 3; k++) { const y = .75 + k * .55, r = .9 - k * .2; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const f = add(CONE(.06, .12, 3), M(cs[(i + k) % cs.length]), Math.cos(a) * r, y, Math.sin(a) * r, g); f.rotation.x = Math.PI; } } };
  const T = {
    winter: () => { balls(['#DC2626', '#FBBF24', '#2563EB', '#E5E7EB']); lights(['#FFE07A', '#FF9C9C', '#9CC8FF']); [[.95, .35], [.75, 1.0], [.55, 1.6]].forEach(([r, y]) => add(TOR(r * .95, .05, 6, 24), M('#FFFFFF'), 0, y, 0, g).rotation.x = Math.PI / 2); star('#FFD23F'); },
    ramadan: () => { spots(7).forEach(([x, y, z], i) => { const l = lantern(g, ['#F59E0B', '#DC2626', '#16A34A'][i % 3], .55); l.position.set(x, y - .15, z); }); lights(['#FFE7A3']); moon(); },
    eid: () => { balls(['#A78BFA', '#FBBF24', '#34D399', '#F472B6']); lights(['#FFE7A3', '#C4B5FD']); moon(); [[-.7, .6], [.75, .4]].forEach(([x, z], i) => { const b = grp(x, 0, z, g); TOY.other(b, i ? '#A78BFA' : '#FBBF24'); }); },
    spring: () => spots(14).forEach(([x, y, z], i) => { for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; add(SPH(.035, 6, 4), M(i % 2 ? '#F9A8D4' : '#FBCFE8'), x + Math.cos(a) * .05, y, z + Math.sin(a) * .05, g); } add(SPH(.025, 6, 4), M('#FACC15'), x, y + .01, z, g); }),
    summer: () => { flags(['#EF4444', '#FBBF24', '#22C55E', '#3B82F6', '#EC4899']); add(SPH(.16, 14, 10), GLOW('#FDE047'), 0, 2.48, 0, g); },
    autumn: () => { spots(14).forEach(([x, y, z], i) => add(SPH(.08, 6, 4), M(['#EA580C', '#DC2626', '#F59E0B', '#92400E'][i % 4]), x, y, z, g).scale.set(1, .35, .6)); lights(['#FDBA74']); const pk = grp(.8, 0, .5, g); add(SPH(.22, 12, 10), M('#F97316'), 0, .18, 0, pk).scale.y = .75; add(CYL(.02, .03, .1, 5), M('#16A34A'), 0, .36, 0, pk); },
    party: () => { balls(['#EF4444', '#3B82F6', '#22C55E', '#FBBF24', '#A855F7']); lights(['#FFFFFF', '#FFE7A3']); star('#F472B6'); [[-.9, 2.2, '#EF4444'], [.95, 2.0, '#3B82F6']].forEach(([x, y, c]) => { add(SPH(.18, 12, 10), M(c, { roughness: .35 }), x, y, 0, g).scale.y = 1.2; add(CYL(.004, .004, 1.1, 3), M('#555'), x, y - .75, 0, g); }); },
    none: () => {},
  };
  (T[th] || T.none)();
  if (bulbs.length) {                                     // all the twinkling lights are one mesh (one draw call)
    const mat = new THREE.MeshBasicMaterial({ color: '#ffffff' }); mat.userData.keep = true;
    const im = new THREE.InstancedMesh(SPH(.045, 8, 6), mat, bulbs.length), m4 = new THREE.Matrix4();
    bulbs.forEach(([x, y, z, c], i) => { im.setMatrixAt(i, m4.makeTranslation(x, y, z)); im.setColorAt(i, new THREE.Color(c)); });
    g.add(im); g.userData.bulbs = { im, cols: bulbs.map(b => new THREE.Color(b[3])), dim: new THREE.Color('#7A6A50') };
  }
}
/* posters: a framed painting drawn with simple shapes */
function posterTex(id) {
  return tex(160, 200, (g, w, h) => { g.fillStyle = '#FFF8EC'; g.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2;
    const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
    const k = id.replace('poster_', '');
    const bg = { star: '#2B2D6E', rocket: '#1E3A8A', rainbow: '#BFE8FF', snow: '#BFDBFE', butterfly: '#DCFCE7', sun: '#7DD3FC', leaf: '#FFEDD5', moon: '#1E2A5A' }[k] || '#FFF8EC';
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (EV3.poster(k, g, w, h, star)) return;
    if (k === 'star') { star(cx, cy, 52, '#FDE047'); star(30, 34, 10, '#fff'); star(130, 160, 8, '#fff'); }
    if (k === 'rocket') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx, cy, 22, 55, 0, 0, 7); g.fill(); g.fillStyle = '#EF4444'; g.beginPath(); g.moveTo(cx - 22, cy + 20); g.lineTo(cx - 40, cy + 60); g.lineTo(cx - 12, cy + 45); g.fill(); g.beginPath(); g.moveTo(cx + 22, cy + 20); g.lineTo(cx + 40, cy + 60); g.lineTo(cx + 12, cy + 45); g.fill(); g.fillStyle = '#38BDF8'; g.beginPath(); g.arc(cx, cy - 10, 10, 0, 7); g.fill(); g.fillStyle = '#FB923C'; g.beginPath(); g.moveTo(cx - 12, cy + 55); g.lineTo(cx, cy + 85); g.lineTo(cx + 12, cy + 55); g.fill(); }
    if (k === 'rainbow') ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy + 50, 70 - i * 10, Math.PI, 0); g.stroke(); });
    if (k === 'snow') { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 55, cy + Math.sin(a) * 55); g.stroke(); } }
    if (k === 'butterfly') { ['#F472B6', '#A78BFA'].forEach((c, i) => { g.fillStyle = c; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(cx + s * 30, cy - 18 + i * 40, 30 - i * 8, 26 - i * 6, s * .5, 0, 7); g.fill(); }); }); g.fillStyle = '#3D3049'; g.fillRect(cx - 4, cy - 45, 8, 90); }
    if (k === 'sun') { g.fillStyle = '#FDE68A'; g.fillRect(0, cy + 30, w, h); g.fillStyle = '#38BDF8'; g.fillRect(0, cy + 10, w, 20); g.fillStyle = '#FACC15'; g.beginPath(); g.arc(cx, cy - 25, 32, 0, 7); g.fill(); }
    if (k === 'leaf') { g.fillStyle = '#EA580C'; g.beginPath(); g.moveTo(cx, cy - 60); g.quadraticCurveTo(cx + 60, cy - 10, cx, cy + 50); g.quadraticCurveTo(cx - 60, cy - 10, cx, cy - 60); g.fill(); g.strokeStyle = '#7C2D12'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy - 50); g.lineTo(cx, cy + 75); g.stroke(); }
    if (k === 'moon') { g.fillStyle = '#FDE047'; g.beginPath(); g.arc(cx, cy, 45, 0, 7); g.fill(); g.fillStyle = bg; g.beginPath(); g.arc(cx + 22, cy - 12, 40, 0, 7); g.fill(); star(cx + 40, cy + 30, 12, '#FDE047'); }
  });
}
const WALLT = {
  clock: g => { add(CYL(.3, .3, .08, 24), M('#FFFFFF'), 0, 0, 0, g).rotation.x = Math.PI / 2; add(TOR(.3, .045, 6, 24), M('#F08A7A'), 0, 0, .03, g); add(RB(.03, .2, .02, .01), M('#334155'), 0, .08, .05, g); add(RB(.15, .03, .02, .01), M('#334155'), .06, 0, .05, g).rotation.z = .3; },
  frame: g => { const A = window.TOD_ART; if (A && A.img) g.scale.setScalar(1.35); add(RB(.7, .55, .05, .03), M('#B45309'), 0, 0, 0, g); const t = plane(.58, .43, A && A.img ? tex(232, 172, (q, w, h) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, w, h); const k = Math.min(w / A.img.width, h / A.img.height), iw = A.img.width * k, ih = A.img.height * k; q.drawImage(A.img, (w - iw) / 2, (h - ih) / 2, iw, ih); }) : tex(116, 86, (q, w, h) => { q.fillStyle = '#9FD4FF'; q.fillRect(0, 0, w, h); q.fillStyle = '#3DDC84'; q.beginPath(); q.moveTo(0, h); q.quadraticCurveTo(w * .3, h * .3, w * .6, h * .8); q.quadraticCurveTo(w * .8, h * .5, w, h); q.fill(); q.fillStyle = '#FDE047'; q.beginPath(); q.arc(w * .8, h * .25, 9, 0, 7); q.fill(); }), g); t.position.z = .03; own(t.material); },
  mirror: g => { add(CYL(.32, .32, .05, 24), M('#F3C46A'), 0, 0, 0, g).rotation.x = Math.PI / 2; const m = add(CYL(.26, .26, .02, 24), M('#D6F0FF', { roughness: .1, metalness: .3 }), 0, 0, .03, g); m.rotation.x = Math.PI / 2; m.scale.z = 1.25; g.children[0].scale.z = 1.25; },
  lights: g => { add(geo('lcord', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.6, 0, 0), new THREE.Vector3(0, -.12, .02), new THREE.Vector3(.6, 0, 0)]), 12, .01, 4)), M('#78350F'), 0, 0, 0, g); [-.4, 0, .4].forEach((x, i) => { const l = lantern(g, ['#F59E0B', '#DC2626', '#16A34A'][i], .55); l.position.set(x, -.38 + (i === 1 ? -.05 : 0), .05); }); },
  lamp: g => { add(CYL(.14, .18, .1, 12), M('#B45309'), 0, .05, 0, g); add(SPH(.13, 12, 8), M('#F59E0B'), 0, .16, 0, g).scale.y = .6; add(CONE(.04, .1, 8), GLOW('#FFD27A'), .12, .26, 0, g); },
  books: g => TOY.books(g, '#4D9BFF'),
  globe: g => { add(CYL(.12, .14, .05, 12), M('#B45309'), 0, .03, 0, g); add(CYL(.015, .015, .15, 4), M('#B45309'), 0, .1, 0, g); add(SPH(.18, 16, 12), M('#38BDF8'), 0, .33, 0, g); [[.08, .38, .12], [-.1, .28, .1], [.05, .25, -.13]].forEach(([x, y, z]) => add(SPH(.08, 8, 6), M('#3DDC84'), x, y, z, g).scale.set(1, .6, .5)); },
};
const STAND = ['clock', 'lamp', 'books', 'globe'].slice(1);   // the lamp, books and globe stand on a little ledge

/* ---------- people (v17): built by people3d.js from a saved look, then baked here like the rest of the room ---------- */
const BLOB = new THREE.CircleGeometry(.5, 20), BLOBM = new THREE.MeshBasicMaterial({ color: '#5a3a20', transparent: true, opacity: .18, depthWrite: false });
function blobOf(o, sx, sz) { if (!R3.light) { const b = LOOK.round(o, sx, sz); b.userData.blob = 1; return; } const b = new THREE.Mesh(BLOB, BLOBM); b.rotation.x = -Math.PI / 2; b.scale.set(sx, sz, 1); b.position.y = .012; o.add(b); }
function person(look, opt) { const k = buildPerson(look, opt); blobOf(k, .8, .6); return k; }      // people and pets get a soft round shadow; the sun's own shadow map stands still on the simpler looks

/* ---------- pets: cat, dog, bunny, turtle; their homes ---------- */
function petModel(id) { const g = buildPet(id); blobOf(g, .8, 1); return g; }
function nestModel(id, g) {
  if (RL) { kit({ pet_dog: 'DogHouse', pet_bunny: 'Hutch', pet_turtle: 'Pond' }[id] || 'PetBed', g, { s: id === 'pet_dog' ? .78 : 1 }); return; }
  if (id === 'pet_dog') { const kn = grp(0, 0, 0, g); add(RB(.9, .7, .8, .12), M('#FFB703'), 0, .35, 0, kn); const rf = add(CYL(.62, .62, .95, 3), M('#E63946'), 0, .88, 0, kn); rf.rotation.x = -Math.PI / 2; rf.scale.set(1, 1, .55); add(RB(.36, .42, .04, .15), M('#6B3F1F'), 0, .3, .41, kn); }
  else if (id === 'pet_bunny') { add(RB(.9, .5, .7, .1), M('#E8B57A'), 0, .25, 0, g); add(RB(.95, .08, .75, .04), M('#B45309'), 0, .52, 0, g); add(RB(.6, .1, .5, .05), M('#FDE68A'), 0, .53, 0, g); }
  else if (id === 'pet_turtle') { add(CYL(.55, .5, .1, 20), M('#94A3B8'), 0, .05, 0, g); add(CYL(.45, .45, .02, 20), M('#38BDF8', { roughness: .2 }), 0, .1, 0, g); [[.4, .2], [-.3, -.35], [.1, .45]].forEach(([x, z]) => add(SPH(.1, 6, 4), M('#CBD5E1'), x, .1, z, g)); }
  else { add(CYL(.55, .5, .14, 20), M('#7C83FD'), 0, .07, 0, g); add(TOR(.5, .12, 8, 24), M('#9AA0FF'), 0, .16, 0, g).rotation.x = Math.PI / 2; }
}

/* ---------- places (metres) and the 2D <-> 3D map used for the pieces the kid moved in the old room ---------- */
const to3 = ([x, y]) => [-3.9 + (x - 14) / 372 * 8.1, -2.3 + (y - 150) / 126 * 5.6];
const to2 = (x, z) => [Math.round(14 + (x + 3.9) / 8.1 * 372), Math.round(150 + (z + 2.3) / 5.6 * 126)];
const DEF3 = { plant: [1.15, -.1], plant2: [-2.5, 3.0], pet: [.3, 2.6], pet2: [-1.4, 2.7], nest: [-3.4, 1.7], nest2: [-2.1, 2.85] };
const SHELF_X = i => -.85 + (-1.65 + (i % 4) * 1.1), SHELF_Y = i => i < 4 ? 2.67 : 1.57;
const SIDE_P = j => [-3.65, .62 + (j >> 1) * .7, -.95 + (j & 1) * 1.2];
/* places customers walk to: the door, a shelf, the queue at the counter */
const DOOR3 = [3.3, -2.75];

/* ---------- a walking grid (0.25 m): what blocks people and pets ---------- */
const GS = .25, GX0 = -4.1, GZ0 = -3.1, NX = 42, NZ = 42;            // v19: the grid of the biggest room (layout.js LNX, LNZ)
let BLOCK = new Uint8Array(NX * NZ), NAV = null;
const nav = () => NAV || (NAV = makeNav({ nx: NX, nz: NZ, gs: GS, x0: GX0, z0: GZ0, block: (i, j) => BLOCK[j * NX + i] }));
/* v52: one walking grid for the shop, the corridor and the warehouse: the helper walks all the way */
const WNX = 45 + NX, WX0 = GX0 - 45 * GS; let NAVW = null, navwB = null;
const navW = () => { if (NAVW && navwB === BLOCK) return NAVW; navwB = BLOCK;
  const T = join().THINGS.slice(), at = (x, z, a, b) => { const [u, v] = W2(x, z); T.push([u - a, v - b, u + a, v + b]); }; for (let i = 0; i < (G.whRacks || 0); i++) at(...RACK_AT(i), .7, .34); (G.whPal || []).forEach(z => at(-3.35, z, .5, .5)); at(.55, 2.0, .5, .45); if (RL) { at(3.4, 2.0, .55, .55); at(3.55, -.6, .35, .5); at(1.0, -2.75, .15, .15); at(3.95, 1.0, .15, .15); }
  const free = (x, z) => { const d1 = Math.abs(z - DZ) < .62, d2 = Math.abs(z - DW) < .62; return x > -4.6 ? d1 : x > COR.x0 ? z > COR.z0 + .15 && z < COR.z1 : x > WHX + 3.95 ? d2 : x > WHX - 3.9 && z > WHZ - 2.95 && z < WHZ + 3; };
  return NAVW = makeNav({ nx: WNX, nz: NZ, gs: GS, x0: WX0, z0: GZ0, block: (i, j) => { const x = WX0 + (i + .5) * GS, z = GZ0 + (j + .5) * GS; if (i >= 45) return i === 45 && LAY.side && Math.abs(z - DZ) < .62 ? 0 : BLOCK[j * NX + i - 45]; return !free(x, z) || T.some(b => x > b[0] && x < b[2] && z > b[1] && z < b[3]); } });
};
const routeW = (a, b) => navW().path(a, b) || [a, b];
function makeGrid(p) { const L = layout(p); BLOCK = layGrid(L.items, L.lay); NAV = null; }   // v18: from the layout (layout.js), the same 25 cm cells

/* ---------- v18: the layout (layout.js keeps the rules; the Arrange screen changes ED.lay) ---------- */
const ED = { on: false, items: null, lay: null, sel: null, undo: [], why: null, view: 0, drag: null };
let LO = null, loKey = '';
function layout(p) {
  layArea(p);                                           // v19: this shop's room size
  if (ED.on && ED.lay) return ED;
  const k = JSON.stringify([layItems(p), p.room.lay || null, p.room.pos, LAY.size, p.room.rugk]);
  if (k !== loKey || !LO) { LO = layOf(p); loKey = k; }
  return LO;
}
const poseOf = (L, k) => layPose(L.items[k], L.lay[k] || LDEF[k] || { x: 0, z: 0, r: 0 });
const place = (o, P) => { o.position.set(P.x, P.y || 0, P.z); o.rotation.y = P.ry; return o; };
const LP = (L, k, lx, lz) => layAt(L.items[k], L.lay[k], lx, lz);                 // a point in a thing's own place -> the room
const keeperAt = L => { const P = poseOf(L, 'counter'), [x, z] = LP(L, 'counter', -.3, -.8); return { x, y: .35, z, ry: P.ry }; };
const cell = (x, z) => [Math.max(0, Math.min(NX - 1, Math.floor((x - GX0) / GS))), Math.max(0, Math.min(NZ - 1, Math.floor((z - GZ0) / GS)))];
function nearFree(i, j) { if (!BLOCK[j * NX + i]) return [i, j]; for (let r = 1; r < 8; r++) for (let a = -r; a <= r; a++) for (const [di, dj] of [[a, -r], [a, r], [-r, a], [r, a]]) { const u = i + di, v = j + dj; if (u > 0 && v > 0 && u < NX - 1 && v < NZ - 1 && !BLOCK[v * NX + u]) return [u, v]; } return [i, j]; }
const route = (a, b, o) => nav().path(a, b, o) || [a, b];                     // v51: keeps half a person away from shelves and counters (walk3d.js)
const plen = P => { let d = 0; for (let i = 1; i < P.length; i++) d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return d; };
function at(P, L) { let d = 0; for (let i = 1; i < P.length; i++) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d + s >= L && s > 0) { const u = (L - d) / s; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; } d += s; } return P[P.length - 1]; }
function along(P, k) { const T = plen(P), L = T * Math.max(0, Math.min(1, k)), p = at(P, L), a = at(P, Math.max(0, L - .06)), b = at(P, Math.min(T, L + .25)); return [p[0], p[1], Math.atan2(b[0] - a[0], b[1] - a[1])]; }      // looks a step ahead, so corners are turned softly
const gait = (k, d) => { const r = Math.min(.4, .4 / Math.max(.1, d)), v = 1 / (1 - r); k = Math.max(0, Math.min(1, k)); return k < r ? v * k * k / (2 * r) : k > 1 - r ? 1 - v * (1 - k) * (1 - k) / (2 * r) : v * (k - r / 2); };      // a walk of d seconds that starts and stops softly

/* ---------- labels: one atlas texture for every price and deal tag; one for product photos ---------- */
function labelAtlas(items) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), cells = [];
  items.forEach((it, i) => { const x = (i % 4) * 128, y = Math.floor(i / 4) * 32; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x + 3, y + 3, 122, 26, 10); g.fill(); g.fillStyle = '#1f2a44'; fitText(g, it, 112, 22, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it, x + 64, y + 17); cells.push([x / 512, 1 - (y + 32) / 512, 128 / 512, 32 / 512]); });
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return { tx, cells, g, c };
}
const uvPlane = (w, h, cellUV) => { const q = new THREE.PlaneGeometry(w, h), uv = q.attributes.uv; const [u, v, du, dv] = cellUV; for (let i = 0; i < uv.count; i++) uv.setXY(i, u + uv.getX(i) * du, v + uv.getY(i) * dv); q.userData.own = true; return q; };
const DEALC = { '2+1': '#7C3AED' };
function dealTex(txt) { return tex(128, 64, (g, w, h) => { g.fillStyle = DEALC[txt] || '#FF4D6D'; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, 18); g.fill(); g.fillStyle = '#fff'; fitText(g, txt, w - 16, 34); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2); }); }

/* ---------- v23: the lower wall band, carpets with patterns, furniture the kid buys, the pet corner ---------- */
const STAR = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * .62 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
const DADO = {          // painters for a 512 x 128 tile that is 0.9 m high and 3.6 m wide; trim = the rail on top
  zel_b: { trim: '#B5542B', p: (g, w, h) => zellige(g, w, h, ['#F7F3EA', '#1D4E89', '#2A9D8F', '#E9C46A', '#C1121F']) },
  zel_g: { trim: '#B5542B', p: (g, w, h) => zellige(g, w, h, ['#FBF6EA', '#2A9D8F', '#E9C46A', '#264653', '#E76F51']) },
  mosaic: { trim: '#0077B6', p: (g, w, h) => { const C = ['#2A9D8F', '#48CAE4', '#90E0EF', '#F4A261', '#FFFFFF', '#0077B6'], s = h / 8; let k = 7; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { k = (k * 1103515245 + 12345) & 0x7fffffff; g.fillStyle = C[k % C.length]; g.fillRect(x + 1, y + 1, s - 2, s - 2); } } },
  stripes: { trim: '#E76F51', p: (g, w, h) => { g.fillStyle = '#FFF1E0'; g.fillRect(0, 0, w, h); g.fillStyle = '#F4A261'; for (let x = 0; x < w; x += h / 3) g.fillRect(x, 0, h / 7, h); } },
  wood: { trim: null, p: (g, w, h, cs) => { g.fillStyle = col(cs.w3 || '#B9773D'); g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += h / 3.2) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 8, 0, 10, h); } } },
  marble: { trim: '#C9B79C', p: (g, w, h) => { g.fillStyle = '#F3F1EE'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,120,130,.35)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); let x = (i * 97) % w, y = 0; g.moveTo(x, y); while (y < h) { x += Math.sin(y * .05 + i) * 12 + 4; y += 10; g.lineTo(x, y); } g.stroke(); } } },
};
function zellige(g, w, h, C) {
  g.fillStyle = C[0]; g.fillRect(0, 0, w, h); const s = h / 2;
  for (let y = 0; y <= h; y += s) for (let x = 0; x <= w; x += s) { STAR(g, x, y, s * .46, C[1]); STAR(g, x, y, s * .26, C[3]); STAR(g, x + s / 2, y + s / 2, s * .2, C[2]); g.fillStyle = C[4]; g.beginPath(); g.arc(x, y, s * .07, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; for (let x = 0; x <= w; x += s / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += s / 2) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
}
function dadoBands(g, id, cs, W, D, cx, cz, gap, glass) {
  const d = DADO[id]; if (!d) return;
  const mk = len => { const t = tex(512, 128, (q, w, h) => d.p(q, w, h, cs)); t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 3.6, 1); return own(new THREE.MeshStandardMaterial({ color: '#fff', roughness: id === 'marble' ? .35 : .6, map: t })); };
  if (!glass) { const b = new THREE.Mesh(geo('pldb' + W, () => new THREE.PlaneGeometry(W + .1, .9)), mk(W + .1)); b.position.set(cx + .1, .45, -3.026); b.receiveShadow = true; g.add(b); }
  const tc = d.trim || col(cs.w2 || '#8A5527'), z0 = cz + .1 - (D + .1) / 2, z1 = cz + .1 + (D + .1) / 2;
  (gap ? [[z0, gap[0]], [gap[1], z1]] : [[z0, z1]]).forEach(([a, c]) => {   // v34: the left wall's band stops at the warehouse doorway
    const l = new THREE.Mesh(uvPlane(c - a, .9, [(z1 - c) / (z1 - z0), 0, (c - a) / (z1 - z0), 1]), mk(D + .1)); l.position.set(-4.026, .45, (a + c) / 2); l.rotation.y = Math.PI / 2; l.receiveShadow = true; g.add(l);
    add(RB(.08, .07, c - a, .02), M(tc), -4.02, .92, (a + c) / 2, g); });
  if (!glass) add(RB(W + .1, .07, .08, .02), M(tc), cx + .1, .92, -3.02, g);
}
function rugTex(k, c) {
  const [, sh, w, d, pat] = k, H = sh === 'r' ? Math.round(512 * d / w) : 512;
  return tex(512, H, (g, W, h) => {
    const dk = shade(c, .6), lt = shade(c, 1.35);
    if (pat === 'rings') { [c, '#F2E8CF', '#E9C46A', '#F2E8CF', lt, '#F2E8CF', dk].forEach((q, i, a) => { g.fillStyle = q; g.beginPath(); g.arc(W / 2, h / 2, W / 2 * (1 - i / a.length), 0, 7); g.fill(); }); return; }
    if (pat === 'stripes') { const C = [c, '#F1FAEE', dk, '#F1FAEE', lt]; for (let i = 0; i < 15; i++) { g.fillStyle = C[i % C.length]; g.fillRect(i * W / 15, 0, W / 15 + 1, h); } return; }
    g.fillStyle = c; g.fillRect(0, 0, W, h); g.fillStyle = '#F2E8CF'; g.fillRect(W * .05, h * .07, W * .9, h * .86); g.fillStyle = c; g.fillRect(W * .08, h * .12, W * .84, h * .76);   // kilim
    for (let i = 0; i < 4; i++) { const cx = W * (.2 + i * .2), cy = h / 2; g.fillStyle = ['#F2E8CF', '#264653', '#E9C46A', '#F2E8CF'][i]; g.beginPath(); g.moveTo(cx, cy - h * .3); g.lineTo(cx + W * .08, cy); g.lineTo(cx, cy + h * .3); g.lineTo(cx - W * .08, cy); g.closePath(); g.fill();
      g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - h * .14); g.lineTo(cx + W * .035, cy); g.lineTo(cx, cy + h * .14); g.lineTo(cx - W * .035, cy); g.fill(); }
    g.fillStyle = '#264653'; for (let x = W * .1; x < W * .9; x += W * .04) { g.beginPath(); g.moveTo(x, h * .12); g.lineTo(x + W * .02, h * .17); g.lineTo(x + W * .04, h * .12); g.fill(); g.beginPath(); g.moveTo(x, h * .88); g.lineTo(x + W * .02, h * .83); g.lineTo(x + W * .04, h * .88); g.fill(); }
  });
}
function rug3(g, p) {
  const k = rugFoot(p), c = p.room.rug;
  if (k[0] === 'oval') { add(CYL(1.5, 1.5, .04, 48), M(c), 0, .02, 0, g).scale.z = .7; add(CYL(1.15, 1.15, .05, 48), M(shade(c, 1.35)), 0, .03, 0, g).scale.z = .7; return; }
  const m = own(new THREE.MeshStandardMaterial({ map: rugTex(k, c), roughness: .95 }));
  const q = new THREE.Mesh(k[1] === 'o' ? geo('rgc' + k[2], () => new THREE.CircleGeometry(k[2] / 2, 48)) : geo('pl' + [k[2], k[3]], () => new THREE.PlaneGeometry(k[2], k[3])), m);
  q.rotation.x = -Math.PI / 2; q.position.y = .02; q.receiveShadow = true; g.add(q);
}
const roofGeo = (w, d) => geo('roof' + [w, d], () => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, d * .42); s.lineTo(-d / 2, 0); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); });
function roof3(par, w, d, y, wall, top) {
  const gb = add(roofGeo(w, d), M(wall), -w / 2, y, 0, par); gb.rotation.y = Math.PI / 2;
  const a = Math.atan2(d * .42, d / 2), L = Math.hypot(d / 2, d * .42) + .12;
  [-1, 1].forEach(s => { const r = add(RB(w + .2, .08, L, .03), M(top), 0, y + d * .21 + .04, s * d / 4, par); r.rotation.x = s * a; });
}
const PC = ['#FF5A5F', '#FFD23F', '#3DDC84', '#4D9BFF', '#FF9F1C', '#7C5CFF', '#FF7AA2', '#2EC4B6'];
function signPlane(par, w, h, txt, bg, fg, x, y, z) {
  const t = plane(w, h, tex(Math.round(w * 400), Math.round(h * 400), (q, W, H) => { if (bg) { q.fillStyle = bg; q.beginPath(); q.roundRect(2, 2, W - 4, H - 4, H * .3); q.fill(); } q.fillStyle = fg; fitText(q, txt, W - 20, H * .7); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, W / 2, H / 2 + 2); }), par);
  own(t.material); t.position.set(x, y, z); t.userData.sign = 1; return t;
}
/* the side cabinet (also the second one bought at Lv 10) */
function sideCab(side, W, T) {
  if (kit('SideCab', side, { tint: T })) return;
  add(RB(.12, 2.3, 2.6, .05), W.frame, -.34, 1.15, 0, side); [-1.3, 1.3].forEach(z => add(RB(.8, 2.3, .1, .04), W.frame, 0, 1.15, z, side)); add(RB(.8, .5, 2.6, .06), W.frame, 0, .25, 0, side);
  [.55, 1.25, 1.95].forEach(y => add(RB(.9, .1, 2.6, .04), W.light, .06, y + .05, 0, side));
}
const FMODEL = {
  side2: (g, W, p, T) => sideCab(g, W, T),
  island: (g, W, p, T) => { if (kit('Island', g, { tint: T })) return; add(RB(2.6, .25, 1.1, .06), W.frame, 0, .125, 0, g); add(RB(2.5, 1.6, .08, .03), W.body, 0, 1.0, 0, g); add(RB(2.7, .1, 1.15, .04), W.plank, 0, 1.85, 0, g);
    [-1.29, 1.29].forEach(x => add(RB(.08, 1.7, 1.1, .03), W.frame, x, .95, 0, g)); [.55, 1.15].forEach(y => [-1, 1].forEach(s => add(RB(2.5, .06, .45, .02), W.light, 0, y, s * .3, g))); },
  fridge: g => { if (kit('Fridge', g)) { RL.glass(g, 1.12, 1.84, .035, 0, 1.24, .435, { door: 1 }); kit('FridgeDoor', g, { x: -.58, y: 1.24, z: .435 }); signPlane(g, 1.0, .26, '❄ ' + t('coldT'), null, '#FFFFFF', 0, 2.36, .464); return; } add(RB(1.3, 2.3, .1, .04), M('#F8FAFC'), 0, 1.15, -.4, g); [-.6, .6].forEach(x => add(RB(.1, 2.3, .9, .04), M('#F8FAFC'), x, 1.15, 0, g)); add(RB(1.3, .3, .9, .06), M('#F8FAFC'), 0, .15, 0, g);
    add(RB(1.3, .35, .92, .06), M('#E63946'), 0, 2.33, 0, g); const bk = plane(1.1, 1.9, null, g); bk.material = GLOW('#CFF4FF'); bk.position.set(0, 1.25, -.34);
    [.35, .95, 1.55].forEach(y => add(RB(1.1, .04, .7, .01), M('#94A3B8'), 0, y, .02, g)); signPlane(g, 1.0, .26, '❄ ' + t('coldT'), null, '#FFFFFF', 0, 2.33, .47); },
  luxc: g => {                                     // v35: the luxury corner: a red carpet, a glass showcase with gold trim, a spotlight
    add(RB(2.0, .02, 1.5, .01), M('#9B1B30'), 0, .012, .05, g); [-1, 1].forEach(s => add(RB(2.0, .025, .08, .01), M('#D4AF37'), 0, .014, .05 + s * .7, g));
    const gold = M('#D4AF37', { metalness: .8, roughness: .25 });
    add(RB(1.6, .85, .62, .04), M('#2B1B2E'), 0, .425, 0, g); add(RB(1.66, .05, .68, .02), gold, 0, .87, 0, g); add(RB(1.66, .05, .68, .02), gold, 0, 1.62, 0, g);
    [[-.8, -.3], [.8, -.3], [-.8, .3], [.8, .3]].forEach(([x, z]) => add(RB(.04, .75, .04, .01), gold, x, 1.245, z, g));
    const gl = add(RB(1.58, .72, .6, .02), own(new THREE.MeshStandardMaterial({ color: '#E8F7FF', transparent: true, opacity: .22, roughness: .05, metalness: .1 })), 0, 1.25, 0, g); gl.material.userData.keep = true;
    add(RB(1.5, .03, .5, .01), M('#F5EBDD'), 0, .9, 0, g);
    add(CYL(.025, .025, 1.5, 8), gold, .95, 2.35, -.45, g); const lm = grp(.95, 3.1, -.45, g); lm.rotation.z = .6; add(CONE(.16, .26, 14), M('#1F2937'), 0, 0, 0, lm); add(SPH(.07, 8, 6), GLOW('#FFF6D5'), 0, -.12, 0, lm);
    const cone = add(geo('lxbeam', () => new THREE.ConeGeometry(.75, 1.9, 24, 1, true)), own(new THREE.MeshBasicMaterial({ color: '#FFF3C4', transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide })), .35, 2.0, -.2, g); cone.rotation.z = .55; cone.material.userData.keep = true;
    signPlane(g, 1.2, .26, '💎 ' + t('luxT'), '#2B1B2E', '#F7D77A', 0, 1.8, .32); },
  stand: (g, W, p, T) => { if (kit('Stand', g, { tint: T })) { for (let i = 0; i < 6; i++) kit('AwningCloth', g, { sx: .325, sz: .86, x: -.8125 + i * .325, y: 2.17, z: -.5, tint: { a: i % 2 ? '#F6F1E6' : '#2A8D7F' } }); return; } add(RB(1.8, .8, .9, .06), W.body, 0, .4, 0, g); add(RB(1.9, .08, 1.0, .03), W.light, 0, .84, 0, g); add(RB(1.8, .46, .42, .04), W.frame, 0, 1.07, -.25, g);
    [-1, 1].forEach(s => add(CYL(.03, .03, 1.3, 8), W.frame, s * .88, 1.5, -.45, g));
    for (let i = 0; i < 5; i++) add(RB(.39, .07, .7, .02), M(i % 2 ? '#FFFFFF' : '#2A9D8F'), -.78 + i * .39, 2.12, -.2, g).rotation.x = .3; },
  basket: g => { if (kit('Basket', g)) { signPlane(g, .62, .3, t('saleT'), '#C9303B', '#FFFFFF', 0, 1.42, -.41); return; } add(CYL(.5, .4, .62, 20), M('#C8A06A'), 0, .31, 0, g); add(TOR(.5, .05, 8, 24), M('#8A5527'), 0, .62, 0, g).rotation.x = Math.PI / 2;
    add(CYL(.02, .02, .8, 6), M('#334155'), 0, 1.0, -.42, g); signPlane(g, .62, .3, t('saleT'), '#E63946', '#FFFFFF', 0, 1.42, -.41); },
  dogh: (g, W, p) => { const KH = kit('DogHouse', g); if (!KH) { add(RB(1.4, 1.1, 1.2, .08), M('#E9C46A'), 0, .55, 0, g); roof3(g, 1.4, 1.2, 1.1, '#E9C46A', '#E63946'); add(RB(.55, .65, .05, .2), M('#6B3F1F'), 0, .36, .61, g); }
    const d = eqOf(p, 'pet') && eqOf(p, 'pet').id === 'pet_dog' ? eqOf(p, 'pet') : eqOf(p, 'pet', 1); signPlane(g, .7, .2, d ? t('d_' + d.id) : '🐾', '#FFFFFF', '#6B3F1F', 0, KH ? 1.0 : .9, KH ? .59 : .62); if (!KH) add(RB(.9, .05, .5, .02), M('#9B5DE5'), 0, .03, .85, g); },
  cattw: g => { if (kit('CatTower', g)) return; add(RB(1.4, .15, 1.1, .05), M('#B08968'), 0, .075, 0, g); [[0, .5, 1.2, .9], [.2, 1.25, .8, .7], [-.15, 1.9, .7, .6]].forEach(([x, y, w, d]) => add(RB(w, .12, d, .04), M('#D4A373'), x, y, 0, g));
    [[0, .25, .5], [.2, .9, .7], [-.15, 1.6, .6]].forEach(([x, y, h]) => add(CYL(.12, .12, h, 12), M('#E9D8A6'), x, y, 0, g)); add(SPH(.08, 10, 8), M('#FF4D6D'), .5, .45, .3, g); add(CYL(.01, .01, .3, 4), M('#999'), .5, .62, .3, g); },
  counter2: (g, W, p, T) => { if (kit('Counter2', g, { tint: T })) { kit('Register', g, { x: -.45, y: 1.152, z: .05, s: .9 }); signPlane(g, .9, .3, '🧾 ' + t('fu_counter2'), '#2A9D8F', '#FFFFFF', .8, 1.95, .32); return; } add(RB(2.0, 1.05, .7, .15), W.body, 0, .525, .1, g); add(RB(2.15, .12, .85, .06), W.light, 0, 1.1, .1, g);     // v24: the second till (helper 2 stands behind it)
    const rg = grp(-.45, 1.16, .05, g); add(RB(.5, .32, .42, .1), M('#334155'), 0, .16, 0, rg); add(geo('regscr', () => new THREE.BoxGeometry(.32, .12, .02)), GLOW('#9FF2D0'), 0, .24, .22, rg); add(RB(.42, .05, .18, .03), M('#FFC300'), 0, .02, .27, rg);
    add(CYL(.02, .02, .7, 6), M('#334155'), .8, 1.5, .3, g); signPlane(g, .9, .3, '🧾 ' + t('fu_counter2'), '#2A9D8F', '#FFFFFF', .8, 1.95, .32); },
  play: g => { if (kit('Playset', g)) { kidPlay(g, 2, [[-.55, -.3, 'slide'], [.55, .2, 'pit']]); return; } const sl = grp(-.55, 0, -.3, g); add(RB(.5, 1.0, .5, .05), M('#4D9BFF'), 0, .5, 0, sl); add(RB(.45, .06, 1.3, .03), M('#FFD23F'), 0, .5, .75, sl).rotation.x = .75;
    for (let i = 0; i < 4; i++) add(RB(.5, .04, .1, .01), M('#2F3E66'), 0, .2 + i * .22, -.28, sl);
    const bp = grp(.55, 0, .2, g); add(TOR(.5, .12, 10, 24), M('#7C5CFF'), 0, .2, 0, bp).rotation.x = Math.PI / 2; add(CYL(.5, .5, .15, 20), M('#3B2A6B'), 0, .08, 0, bp);
    for (let i = 0; i < 20; i++) { const a = i * 2.4, r = .1 + (i % 4) * .09; add(SPH(.075, 8, 6), M(PC[i % 8]), Math.cos(a) * r, .22 + (i % 3) * .03, Math.sin(a) * r, bp); }
    kidPlay(g, 2, [[-.55, -.3, 'slide'], [.55, .2, 'pit']]); },
};
/* where products stand on the furniture, in its own place: pos, turn, toy size s, photo box size bs, price label lip [x, y, z, turn] and label size ls */
const FSLOT = {
  side2: j => { const [a, b, c] = SIDE_P(j); return { pos: [a + 3.7, b, c + .35], ry: Math.PI / 2, s: 1.2, bs: 1.0, lip: [.53, b - .02, c + .45, Math.PI / 2] }; },
  island: j => { const s = j < 6 ? 1 : -1, y = [1.18, .58][(j % 6) >> 0 < 3 ? 0 : 1], x = -.85 + (j % 3) * .85, ry = s > 0 ? 0 : Math.PI; return { pos: [x, y, s * .3], ry, s: .9, bs: .85, lip: [x, y - .05, s * .535, ry] }; },
  fridge: j => { const y = [1.55, .95, .35][(j / 3) | 0], x = -.36 + (j % 3) * .36; return { pos: [x, y + .03, .02], ry: 0, s: .62, bs: .6, lip: [x, y - .045, .385, 0], ls: .62 }; },
  luxc: j => { const x = -.57 + j * .38; return { pos: [x, .92, -.02], ry: 0, s: .7, bs: .55, lip: [x, .62, .315, 0], ls: .6 }; },
  stand: j => { const back = j >= 3, x = -.6 + (j % 3) * .6; return back ? { pos: [x, 1.3, -.25], ry: 0, s: .75, bs: .72, lip: [x, 1.24, -.035, 0], ls: .8 } : { pos: [x, .88, .25], ry: 0, s: .75, bs: .72, lip: [x, .66, .456, 0], ls: .8 }; },
  basket: j => { const x = j % 2 ? .18 : -.18, z = j < 2 ? .14 : -.14; return { pos: [x, .6, z], ry: 0, s: .5, bs: .45, lip: [j % 2 ? .135 : -.135, j < 2 ? .44 : .27, .47, 0], ls: .5 }; },
};
function buildExtra(p, cs, L) {
  const g = grp(), W = wood(cs), P = ROOM.edit ? part : (o => o);
  G.kp = [];
  furnOn(p).forEach(f => { const k = f[0]; if (!L.lay[k] || !FMODEL[k]) return; const o = P(grp(0, 0, 0, g)); o.userData.lk = k; place(o, poseOf(L, k)); FMODEL[k](o, W, p, woodT(cs));
    if (!R3.light) { const b = layBoxR(LFOOT[k].b, 0, 0, 0); LOOK.under(o, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[2] - b[0], b[3] - b[1]); }
    if (R3.light) { const b = layBoxR(LFOOT[k].b, 0, 0, 0), q = new THREE.Mesh(BLOB, BLOBM); q.rotation.x = -Math.PI / 2; q.scale.set(b[2] - b[0] + .2, b[3] - b[1] + .2, 1); q.position.set((b[0] + b[2]) / 2, .011, (b[1] + b[3]) / 2); o.add(q); } });
  if (!R3.light && !ROOM.edit) mergeMapped(g, LOOK.SOFT); bake(g); return g;
}

function buildProducts(p, LO) {
  const g = grp(), L = shelves(), list = [], labels = [], ph = [], P = ROOM.edit ? part : (o => o);
  const gw = P(grp(0, 0, 0, g)), gs = P(grp(0, 0, 0, g)); place(gw, poseOf(LO, 'shelf')); place(gs, poseOf(LO, 'side')); gw.userData.lk = 'shelf'; gs.userData.lk = 'side'; G.prodW = gw; G.prodS = gs;   // v18: products sit in the shelf's and the cabinet's own place
  L.w.slice(0, 8).forEach((x, i) => list.push({ x, pos: [SHELF_X(i) + .85, SHELF_Y(i), .05], ry: 0, s: 1.3, lip: [SHELF_X(i) + .75, SHELF_Y(i) - .07, .37, 0], g: gw }));
  L.m.slice(0, 6).forEach((x, j) => { const [a, b, c] = SIDE_P(j); list.push({ x, pos: [a + 3.7, b, c + .35], ry: Math.PI / 2, s: 1.2, lip: [.53, b - .02, c + .45, Math.PI / 2], side: true, g: gs }); });
  const groups = [gw, gs];
  furnOn(p).forEach(f => { const k = f[0]; if (!f[4] || !L[k] || !LO.lay[k] || !FSLOT[k]) return; const gk = P(grp(0, 0, 0, g)); place(gk, poseOf(LO, k)); gk.userData.lk = k; groups.push(gk);   // v23: the bought furniture
    L[k].slice(0, f[4]).forEach((x, j) => list.push(Object.assign({ x, g: gk, side: true }, FSLOT[k](j)))); });
  const imgs = list.filter(o => o.x.img && o.x.qty > 0);
  const atlas = imgs.length ? document.createElement('canvas') : null; if (atlas) { atlas.width = atlas.height = 1024; }          // v23: 8 x 8 photos (up to 51 places now)
  const aTex = atlas ? new THREE.CanvasTexture(atlas) : null; if (aTex) aTex.colorSpace = THREE.SRGBColorSpace;
  const lab = labelAtlas(list.map(o => money(o.x.price)));
  const labM = own(new THREE.MeshBasicMaterial({ map: lab.tx, transparent: true }));
  const phM = aTex ? own(new THREE.MeshStandardMaterial({ map: aTex, roughness: .7 })) : null;
  const slots = [];
  list.forEach((o, n) => {
    const x = o.x, s = grp(o.pos[0], o.pos[1], o.pos[2], o.g); s.rotation.y = o.ry; s.userData.id = x.id;
    if (x.qty > 0) {
      const k = imgs.indexOf(o), hue = (hash(x.id) % 360), c = '#' + new THREE.Color().setHSL(hue / 360, .65, .62).getHexString();
      if (k >= 0) {                                   // the kid's photo printed on a little box
        const b = grp(0, 0, 0, s); b.scale.setScalar(o.bs || (o.side ? 1.0 : 1.15));
        add(RB(.5, .56, .3, .08), M(c), 0, .28, 0, b); add(RB(.44, .06, .32, .02), M('#FFFFFF'), 0, .58, 0, b);
        const cu = [(k % 8) * .125, 1 - (Math.floor(k / 8) + 1) * .125, .125, .125], f = new THREE.Mesh(uvPlane(.4, .4, cu), phM); f.position.set(0, .3, .155); b.add(f);
        const img = new Image(); img.onload = () => { const q = atlas.getContext('2d'), X = (k % 8) * 128, Y = Math.floor(k / 8) * 128, m = Math.min(img.width, img.height);
          q.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, X, Y, 128, 128); aTex.needsUpdate = true; kick(); }; img.src = photoUrl(x);
      } else { const b = grp(0, 0, 0, s); b.scale.setScalar(o.s); plainGood(b, c, x); }   // v37: a little one's figurines
    }
    if (typeof isTod === 'function' && isTod(S.cur)) { slots.push([x.id, s, o.side]); return; }          // v37: no prices for little ones
    const lb = new THREE.Mesh(uvPlane(.5, .125, lab.cells[n]), labM); lb.position.set(o.lip[0], o.lip[1], o.lip[2]); lb.rotation.y = o.lip[3]; if (o.ls) lb.scale.setScalar(o.ls); o.g.add(lb);
    const d = typeof dealBadge === 'function' && dealBadge(x);
    if (d) { const m = plane(.3, .15, dealTex(d), o.g); own(m.material); if (o.ls) m.scale.setScalar(o.ls); const off = new THREE.Vector3(.42 * (o.ls || 1), 0, .002).applyAxisAngle(new THREE.Vector3(0, 1, 0), o.lip[3]); m.position.set(o.lip[0] + off.x, o.lip[1], o.lip[2] + off.z); m.rotation.y = o.lip[3]; }
    slots.push([x.id, s, o.side]);
  });
  groups.forEach(q => { mergeMapped(q, labM); if (phM) mergeMapped(q, phM); });       // the price labels are one mesh, the photo faces one more (each shelf)
  bake(g); g.userData.slots = slots; return g;
}

/* ---------- decorations: wall things, floor things, desk things, aquarium, parrot, the deals corner, event garlands ---------- */
function garland3(g, a, b, th, n) {
  const E = typeof EVT !== 'undefined' && EVT[th]; if (!E) return;
  const pts = []; for (let i = 0; i <= n * 2; i++) { const k = i / (n * 2), sag = Math.sin(k * n * Math.PI) ** 2 * .1; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag, a[2] + (b[2] - a[2]) * k)); }
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 6, .015, 4), M(E.cord), 0, 0, 0, g).geometry.userData.own = true;
  for (let i = 0; i < n; i++) { const p = pts[i * 2 + 1], c = (E.cols || (Array.isArray(E.drops) ? E.drops : ['#F59E0B']))[i % (E.cols || E.drops).length];
    if (E.drops === 'lantern') { const l = lantern(g, ['#F59E0B', '#DC2626', '#16A34A'][i % 3], .4); l.position.set(p.x, p.y - .2, p.z); }
    else if (E.drops === 'flag') add(CONE(.06, .13, 3), M(c), p.x, p.y - .07, p.z, g).rotation.x = Math.PI;
    else if (E.drops === 'flower') { for (let k = 0; k < 5; k++) { const a2 = k / 5 * Math.PI * 2; add(SPH(.028, 6, 4), M(c), p.x + Math.cos(a2) * .04, p.y - .03 + Math.sin(a2) * .04, p.z + .01, g); } add(SPH(.02, 4, 3), M('#FACC15'), p.x, p.y - .03, p.z + .02, g); }
    else if (E.drops === 'leaf') add(SPH(.06, 6, 4), M(c), p.x, p.y - .05, p.z, g).scale.set(1, .5, .3);
    else add(SPH(.045, 8, 6), M(c, { roughness: .4 }), p.x, p.y - .05, p.z, g);
    if (E.lights) { const q = pts[i * 2]; add(SPH(.025, 6, 4), GLOW(E.lights[i % E.lights.length]), q.x, q.y + .01, q.z, g); } }
}
function buildDecor(p, cs, L) {
  const g = grp(), fl = [], wl = wallLayout(p), eve = isEve(), anchorsOut = {}, P = ROOM.edit ? part : (o => o);
  const at = (k, o) => { o.userData.lk = k; place(o, poseOf(L, k)); return o; };          // v18: every thing stands where the layout says
  // wall things on the back and the left wall
  Object.keys(wl).forEach(i => { const k = wl[i]; if (!L.lay['w:' + k]) return; const w = at('w:' + k, P(grp(0, 0, 0, g))); anchorsOut['w:' + k] = w;
    if (k === 'poster') { const d = eqOf(p, 'poster'); if (!d) return; add(RB(.62, .78, .05, .03), M('#FFFFFF'), 0, 0, 0, w); const t = plane(.52, .66, posterTex(d.id), w); own(t.material); t.position.z = .03; }
    else if (SIGN_K(k)) { const t = plane(k === 'sg_half' ? .8 : .9, k === 'sg_half' ? .5 : .45, wallSignTex(k), w); own(t.material); t.position.z = .01; }
    else if (WALLT[k]) { if (STAND.includes(k)) { add(RB(.6, .06, .3, .02), M(col(cs.w3 || '#A86A31')), 0, -.35, .15, w); const s = grp(0, -.32, .15, w); WALLT[k](s); } else WALLT[k](w); } });
  // floor things: plants, pets' homes (pets themselves walk)
  floorThings(p).forEach(f => { if (f.d.slot === 'pet' && !f.home) return; const lo = L.lay[f.k]; if (!lo) return; const x = lo.x, z = lo.z, o = { k: f.k, x, z, d: f.d, home: f.home, pine: f.d.id === 'plant_pine' }; fl.push(o);
    if (f.home) { const h = at(f.k, P(grp(0, 0, 0, g))); nestModel(f.d.id, h); anchorsOut['f:' + f.k] = h; }
    else if (f.d.slot === 'plant') { const h = at(f.k, P(grp(0, 0, 0, g))); anchorsOut['f:' + f.k] = h; if (!R3.light) LOOK.round(h, .62, .62); if (o.pine) { const tr = part(grp(0, 0, 0, h)); pine(tr, treeTheme(p)); G.tree = tr; } else (PLANT[f.d.id] || PLANT.plant_pot)(h); } });
  // aquarium (front right) and the parrot's cage by the door
  if (p.eq.aqua && L.lay.aqua) { const a = at('aqua', P(grp(0, 0, 0, g))); anchorsOut.aqua = a; const dirty = aquaDirty(p);
    const KA = kit('Aquarium', a, { tint: { a: col(cs.w3 || '#14B8A6') } }); if (KA) RL.water(a, 1.4, .72, .7, 0, 1.13, 0, dirty); else { add(RB(1.5, .7, .8, .08), M(col(cs.w3 || '#14B8A6')), 0, .35, 0, a); add(geo('aqsand', () => new THREE.BoxGeometry(1.4, .1, .7)), M('#F4D58D'), 0, .75, 0, a);
    const gl = new THREE.Mesh(geo('aqglass', () => new THREE.BoxGeometry(1.4, .8, .7)), own(new THREE.MeshStandardMaterial({ color: dirty ? '#7C9A55' : '#38BDF8', roughness: .1, transparent: true, opacity: dirty ? .75 : .5, depthWrite: false }))); gl.position.set(0, 1.1, 0); gl.renderOrder = 3; a.add(gl);
    [[-.45, '#1B9E5A'], [.5, '#3DDC84']].forEach(([x, c]) => add(CONE(.06, .45, 6), M(c), x, 1.0, -.15, a)); }
    G.fish = [0, 1.4, 2.6].map(o => { const f = part(grp(0, 1.1, 0, a)); f.userData.o = o; const h = grp(0, 0, 0, f); h.rotation.y = Math.PI / 2; fish(h, 1 + Math.round(o / 1.3), 1.9); return f; });
    const th = evtTheme(p); if (EVT[th] && feat(p, 'room')) garland3(a, [-.7, .66, .42], [.7, .66, .42], th, 4); } else G.fish = null;
  if (p.eq.cage && L.lay.cage) { const c = at('cage', P(grp(0, 0, 0, g))); anchorsOut.cage = c;
    if (!kit('Cage', c)) { add(CYL(.25, .3, .06, 16), M('#C9A227'), 0, .03, 0, c); add(CYL(.03, .03, 1.7, 6), M('#C9A227'), 0, .88, 0, c);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(CYL(.012, .012, .7, 4), M('#E5B832', { roughness: .4, metalness: .4 }), Math.cos(a) * .3, 2.1, Math.sin(a) * .3, c); }
    add(CYL(.32, .32, .05, 20), M('#C9A227'), 0, 1.75, 0, c); for (let i = 0; i < 6; i++) { const r = add(TOR(.3, .01, 4, 20, Math.PI), M('#E5B832'), 0, 2.45, 0, c); r.rotation.y = i / 6 * Math.PI; } }
    const pr = part(grp(0, 2.0, 0, c)); G.parrot = pr; add(CYL(.015, .015, .5, 8), M('#8B5A2B'), 0, -.12, 0, pr).rotation.z = Math.PI / 2; bake(pr, false); pr.userData.S = bird(grp(0, -.1, 0, pr), 1.5); } else G.parrot = null;
  // the rug (v18: it moves too; it lies under everything)
  if (p.room.rug && L.lay.rug) { const rg = at('rug', P(grp(0, 0, 0, g))); anchorsOut.rug = rg; rug3(rg, p); }      // v23: sizes, shapes and patterns
  bake(g); g.userData.fl = fl; g.userData.anchors = anchorsOut; return g;
}

/* ---------- v24: the warehouse room (its own little room behind the side door) and the helpers in the shop ---------- */
let WHM = false;                                        // the warehouse is on screen (the shop's things wait hidden)
const WHB = { x0: -4, x1: 4, z0: -3, z1: 3 };                 // in the warehouse's own metres; v52: it stands at WHX, WHZ, joined to the shop by the corridor
const W2 = (x, z) => [WHX - x, WHZ + z];                         // the warehouse is drawn as a mirror image
const RACK_AT = i => [-3.0 + (i % 4) * 1.55, i < 4 ? -2.45 : -.2];
function rack3(g, boxes, hue, mf) {
  if (RL) { kit('Rack', g); for (let i = 0; i < boxes; i++) { const lv = (i / 3) | 0, h = i * 7 + (hue.length * 3); kit(['Carton', 'CartonB', 'Carton', 'CartonC', 'Tote'][h % 5], g, { x: -.4 + (i % 3) * .4, y: [.12, .77, 1.42, 2.07][lv], z: ((h * 5) % 7 - 3) * .008, ry: ((h * 3) % 7 - 3) * .02, tint: { tag: hue[i % hue.length], a: hue[i % hue.length] } }); } return; }
  const M = mf || M0;                         // a blue and orange rack with up to 12 boxes (4 levels of 3)
  [[-.62, -.27], [.62, -.27], [-.62, .27], [.62, .27]].forEach(([x, z]) => add(RB(.07, 2.3, .07, .02), M('#1D3A8A'), x, 1.15, z, g));
  [.1, .75, 1.4, 2.05].forEach(y => { add(RB(1.32, .06, .6, .02), M('#9CA3AF'), 0, y, 0, g); [-.29, .29].forEach(z => add(RB(1.32, .07, .05, .02), M('#F4A261'), 0, y + .02, z, g)); });
  for (let i = 0; i < boxes; i++) { const lv = (i / 3) | 0, x = -.42 + (i % 3) * .42, y = [.1, .75, 1.4, 2.05][lv] + .2, c = hue[i % hue.length];
    add(RB(.36, .34, .42, .04), M('#C8A06A'), x, y, 0, g); add(RB(.37, .05, .1, .01), M('#E9D8A6'), x, y + .15, 0, g); add(RB(.12, .1, .01, .01), M(c), x, y + .02, .215, g); }
}
function buildWh(p, cs) {
  const g = grp(), w = p.wh || {}, racks = staffOn(p) ? w.racks | 0 : 0, mx = RACK.max[w.big ? 1 : 0], used = whUsed(p), base = WH_CAP[tierIx(p)];
  g.position.set(WHX, 0, WHZ); g.scale.x = -1;                                       // v34: drawn as a mirror image: the warehouse lies left of the shop, so its door back to the shop is on its right wall
  const fl = RL ? RL.whFloor() : floorTex('tiles', '#D9D4CC', '#C9C3BA'); if (!RL) fl.repeat.set(4, 3);
  add(RB(8.5, .6, 6.5, .3), M('#B8B0A4'), 0, -.3, 0, g);
  const f = new THREE.Mesh(geo('plwhf', () => new THREE.PlaneGeometry(8, 6)), own(new THREE.MeshStandardMaterial({ map: fl, roughness: .9 }))); f.rotation.x = -Math.PI / 2; f.position.y = .004; f.receiveShadow = true; g.add(f);
  if (!R3.light) LOOK.seams(g, [[[-3.98, .012, -2.98], [4, .012, -2.98], [0, 0, .7]], [[-3.98, .012, -2.98], [-3.98, .012, .8], [.7, 0, 0]], [[-3.94, .02, -2.98], [-3.94, 4.1, -2.98], [.7, 0, 0], .8], [[-3.99, .02, -2.94], [-3.99, 4.1, -2.94], [0, 0, .7], .8]]);
  const wt = pattern('panels', '#E8E1D5', 9, 4.4, [5, 1]), wm = own(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9, map: wt }));
  // v27: the back wall has a real opening for the delivery door (x 1.45..4.05, up to 2.75 m), so the truck can be seen behind it
  add(RB(5.7, 4.2, .3, .15), M('#E8E1D5'), -1.4, 2.1, -3.15, g); add(RB(.2, 4.2, .3, .05), M('#E8E1D5'), 4.15, 2.1, -3.15, g); add(RB(2.6, 1.45, .3, .05), M('#E8E1D5'), 2.75, 3.475, -3.15, g);
  [[-3.25, .8], [2.4, 3.25]].forEach(([a, b]) => add(RB(.3, 4.2, b - a, .05), M('#DCD4C6'), -4.15, 2.1, (a + b) / 2, g)); add(RB(.3, 1.6, 1.7, .05), M('#DCD4C6'), -4.15, 3.4, 1.6, g);      // v52: the swing door to the corridor
  const bwA = new THREE.Mesh(uvPlane(5.5, 4.1, [0, 0, 5.5 / 8.1, 1]), wm); bwA.position.set(-1.3, 2.05, -2.995); g.add(bwA);
  const bwC = new THREE.Mesh(uvPlane(2.6, 1.35, [5.5 / 8.1, 2.75 / 4.1, 2.6 / 8.1, 1.35 / 4.1]), wm); bwC.position.set(2.75, 3.425, -2.995); g.add(bwC);
  const eve = isEve();
  if (RL) { [-2.4, .6].forEach(x => kit('HighBay', g, { x, y: 3.25, z: .4 })); for (let i = 0; i < 8; i++) kit('Truss', g, { x: -3.5 + i, y: 4.18, z: -2.86, sz: 1.4 }); kit('Extinguisher', g, { x: 1.18, y: .95, z: -2.99 }); kit('PalletJack', g, { x: 3.4, z: 2.0, ry: .5 }); kit('Stepladder', g, { x: 3.55, z: -.6, ry: -Math.PI / 2, s: .95 }); [[1.0, -2.75], [3.95, 1.0]].forEach(([x, z]) => kit('Bollard', g, { x, z, s: .9 })); }      // v50: the fixtures of a real warehouse
  // the delivery door (back wall, right) with yellow and black stripes and a sign; v27: it rolls up when the truck comes
  const roll = part(grp(2.75, 2.8, -2.95, g)); G.whRoll = roll;
  if (kit('Shutter', roll)) kit('DockFrame', g, { x: 2.75, z: -3.0 }); else { add(RB(2.7, 2.8, .1, .03), M('#1E2A5A'), 0, -1.4, 0, roll); for (let i = 0; i < 9; i++) add(RB(2.6, .04, .04, .01), M('#2C3B78'), 0, -2.55 + i * .3, .06, roll); }
  const st = plane(2.9, .26, tex(512, 46, (q, W, H) => { for (let x = -H; x < W; x += 40) { q.fillStyle = (x / 40) % 2 ? '#1F2937' : '#FACC15'; q.beginPath(); q.moveTo(x, H); q.lineTo(x + 20, 0); q.lineTo(x + 40, 0); q.lineTo(x + 20, H); q.fill(); } }), g); own(st.material); st.position.set(2.75, 2.95, RL ? -2.7 : -2.94); if (RL) st.scale.set(.96, .8, 1);
  signPlane(g, 1.9, .42, '🚚 ' + t('whDeliv'), '#F97316', '#FFFFFF', 2.75, 3.45, -2.93);
  // the swing door to the corridor and the shop (join3d.js draws it); v34: tap it to go back to the shop
  const sd = grp(-3.97, 0, 1.6, g); sd.rotation.y = Math.PI / 2; G.whShopDoor = grp(0, 1.25, .1, sd); G.whShopDoor.userData.part = true; signPlane(sd, 1.3, .36, '🏪 ' + t('shopT'), '#14B8A6', '#FFFFFF', 0, 3.0, .06);
  // pallets with the boxes the warehouse held before the racks (its base size), along the left wall
  const hue = S.products.map(x => '#' + new THREE.Color().setHSL((hash(x.id) % 360) / 360, .65, .6).getHexString()).concat(['#4D9BFF']);
  const inRk = Math.min(used, racks * RACK.box), onBase = Math.min(base, used - inRk), nb = Math.ceil(onBase / 10), np = Math.ceil(base / 40);   // v31: bought racks fill first; the floor only keeps what does not fit (Ak: boxes stayed on the floor)
  const rkHit = (px, pz) => { for (let i = 0; i < racks; i++) { const [x, z] = RACK_AT(i); if (Math.abs(px - x) < 1.12 && Math.abs(pz - z) < .75) return true; } return false; };   // v31: a bought rack stands there
  for (let k = 0, n0 = 0; k < np; k++) { const px = -3.35, pz = -1.6 + k * 1.05; if (pz > 1.0) break; if (rkHit(px, pz)) continue; if (!kit('Pallet', g, { x: px, z: pz })) add(RB(.9, .14, .9, .02), M('#B98C54'), px, .07, pz, g);
    for (let j = 0; j < 4; j++) { const n = n0++; if (n >= nb) break; if (kit(n % 3 === 1 ? 'CartonB' : 'Carton', g, { x: px + (j % 2 ? .21 : -.21), y: .145 + (j >> 1) * .358, z: pz + (j % 2 ? .2 : -.2), s: 1.02, ry: (n % 3 - 1) * .03, tint: { tag: hue[n % hue.length] } })) continue; add(RB(.4, .36, .4, .04), M('#C8A06A'), px + (j % 2 ? .21 : -.21), .32 + (j >> 1) * .38, pz + (j % 2 ? .2 : -.2), g); add(RB(.12, .1, .01, .01), M(hue[n % hue.length]), px + (j % 2 ? .21 : -.21), .32 + (j >> 1) * .38, pz + (j % 2 ? .2 : -.2) + .205, g); } }
  // the racks: bought ones with their boxes (one box = 5 things), the free places as dashed outlines
  let left = inRk;
  for (let i = 0; i < mx; i++) { const [x, z] = RACK_AT(i), r = grp(x, 0, z, g);
    if (i < racks) { const n = Math.min(12, Math.ceil(Math.min(left, RACK.box) / 5)); left -= Math.min(left, RACK.box); rack3(r, n, hue); }
    else { const o = add(geo('plrk', () => new THREE.PlaneGeometry(1.35, .65)), own(new THREE.MeshBasicMaterial({ color: '#14B8A6', transparent: true, opacity: .25, depthWrite: false })), 0, .01, 0, r); o.rotation.x = -Math.PI / 2;
      signPlane(r, .9, .28, '🔒 ' + t('whRackN', { n: i + 1 }), '#5B6B9A', '#FFFFFF', 0, .45, .34).rotation.x = -.6; } }
  // v34: supplies ordered but not here yet: a sign by the delivery door (they used to show as a "New" sign floating over a pallet that was never drawn)
  const coming = (p.inbox || []).reduce((a, o) => a + (o.n | 0), 0);
  if (coming) signPlane(g, 1.7, .34, '⏳ ' + t('whComing', { n: coming }), '#264653', '#FFFFFF', .45, 2.95, -2.93);
  if (staffOn(p) && helperWorks(p, 'h1')) { const tr = grp(.55, 0, 2.0, g); tr.rotation.y = -.5; const KT = kit('Trolley', tr); if (!KT) { add(RB(.8, .06, .5, .02), M('#334155'), 0, .15, 0, tr); add(RB(.05, .9, .05, .02), M('#334155'), -.38, .6, 0, tr); }
    if (KT) kit('Carton', tr, { x: .1, y: .19 }); else { [-.3, .3].forEach(x => add(CYL(.07, .07, .05, 10), M('#111827'), x, .07, .22, tr).rotation.x = Math.PI / 2); add(RB(.4, .36, .4, .04), M('#C8A06A'), .1, .38, 0, tr); } 
    const tb = part(grp(0, 0, 0, tr)); G.whTrolley = tb; [[-.2, .38, 0], [.1, .76, 0]].forEach(([x, y, z]) => { const b = part(grp(x, y, z, tb)); if (!kit('CartonB', b, { y: -.17 })) add(RB(.38, .34, .38, .04), M('#D9B37D'), 0, 0, 0, b); b.visible = false; });   // each its own group, so it can show on its own   // v27: the boxes Sara brings from the truck
    } else G.whTrolley = null;
  G.whTruck = truck3(g, eve); G.whRacks = racks; G.whPal = []; NAVW = null;
  for (let k = 0; k < np; k++) { const pz = -1.6 + k * 1.05; if (pz > 1.0) break; if (!rkHit(-3.35, pz)) G.whPal.push(pz); }   // v34: where Sara can pick a box
  bake(g); g.traverse(o => { if (o.userData.sign) o.scale.x *= -1; });   // v34: the signs read the right way round in the mirrored room
  return g;
}
function helperModel(p, id) {                         // a helper in the shop cap and apron (the shop colour)
  const L = helperLook(p, id); if (!L) return null;
  const own = id === 'tm' && L.hat !== 'none' ? { hat: L.hat, hatc: L.hatc } : null;                                    // v47: a little one dresses the helper: that hat stays on
  const a = col(getComputedStyle(roomEl).getPropertyValue('--a1') || '#F08A7A'), o = person(Object.assign({}, L, own ? { pose: 'stand' } : { hat: 'cap', hatc: '#' + new THREE.Color(a).getHexString(), pose: 'stand' }), { apron: '#' + new THREE.Color(a).getHexString() });
  o.scale.setScalar(.95); o.userData.helper = id; return o;
}
const helpers = new Map();                             // id -> person (in the shop)
function syncHelpers(p, L) {
  const want = {}; if (staffOn(p) && !ROOM.edit) HELPERS.forEach(([id]) => { if (helperWorks(p, id)) want[id] = JSON.stringify([helperLook(p, id), getComputedStyle(roomEl).getPropertyValue('--a1')]); });
  if (typeof todMateOn === 'function' && todMateOn(p) && !ROOM.edit) want.tm = JSON.stringify([helperLook(p, 'tm'), getComputedStyle(roomEl).getPropertyValue('--a1')]);      // v47: the little one's helper
  for (const [id, o] of helpers) if (want[id] !== o.userData.key) { drop(o); helpers.delete(id); }
  for (const id in want) { if (helpers.has(id)) continue; const o = helperModel(p, id); if (!o) continue; o.userData.key = want[id]; scene.add(o); helpers.set(id, o); }
  const h1 = helpers.get('h1'); if (h1) { const [x, z] = LP(L, 'shelf', 1.9, .85), [i, j] = nearFree(...cell(x, z)); h1.userData.home = [GX0 + (i + .5) * GS, GZ0 + (j + .5) * GS, poseOf(L, 'shelf').ry + Math.PI - .5];   // by the shelf, looking at it
    if (!SARA.cur) { h1.position.set(h1.userData.home[0], 0, h1.userData.home[1]); h1.rotation.y = h1.userData.home[2]; } }   // v27: not while she is busy
  const h2 = helpers.get('h2'); if (h2 && L.lay.counter2) { const [x, z] = LP(L, 'counter2', 0, -.75), P = poseOf(L, 'counter2'); h2.position.set(x, .0, z); h2.rotation.y = P.ry; }
  const tm = helpers.get('tm'); if (tm) { tm.userData.home = mateHome(L); if (!MATE.cur) matePark(tm); }
  helpers.forEach(o => { o.visible = !LGM; });
  if (ROOM.edit) { saraFire(SARA.cur); SARA.cur = null; SARA.q.splice(0).forEach(J => J.kind && saraFire({ J })); }
}

/* ---------- v28: the lounge, a room of its own next door (lounge.js runs the game; this draws it and moves the diners) ---------- */
let LGM = false;                                        // the lounge is on screen (the shop's things wait hidden)
const LGB = { x0: -4, x1: 4, z0: -3, z1: 3 }, LGBB = { x0: -4, get x1() { return LGB.x1; }, z0: -3, z1: 6.4 };      // LGBB: with the balcony (small screens keep the tables big enough to tap)
let LG_T3 = [[-2.4, -.25], [.3, -.25], [-2.4, 2.0], [.3, 2.0], [5.3, -.25], [5.3, 2.0]];        // the 4 tables (centres); v30: 2 more on the terrace; v33: the kid moves them (lgdecor.js)
let LGL = { tabs: LG_T3.slice(0, 4), fl: [], wl: [] }, LGTERR = false;                           // v33: the lounge layout now drawn (for the walking paths)
const LG_OUT = [[1.9, -3.95], [2.65, -3.7]], LGD = { a: 0, on: false, t: 0 };       // v46.1: guests come along the pavement; the door: how far it is open (0 to 1), if somebody is at it
const LG_IN = [2.7, -2.75], LG_LANE = [2.2, .85];                     // the door on the back wall, the walkway between the rows
// v29: 4 seats a table: left, right, back, front (families)
const lgSeat = (i, s) => { const [x, z] = LG_T3[i]; return s === 0 ? [x - .78, z, Math.PI / 2] : s === 1 ? [x + .78, z, -Math.PI / 2] : s === 2 ? [x, z - .78, 0] : [x, z + .78, Math.PI]; };
function lgBand(g, id, len, x, z, ry) {                 // the lower wall (zellige) on one stretch of wall
  const d = DADO[id], t = tex(512, 128, (q, w, h) => d.p(q, w, h, {})); t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 3.6, 1);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(len, .9), own(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .6, map: t }))); b.geometry.userData.own = true; b.position.set(x, .45, z); b.rotation.y = ry; b.receiveShadow = true; g.add(b);
  const r = add(RB(ry ? .08 : len, .07, ry ? len : .08, .02), M(d.trim || '#8A5527'), x, .92, z, g); return r;
}
function lgSignSync(p) {                                // the little sign on the door: open, or closed for now
  const s = G.lgSign, o = (typeof isTod === 'function' && isTod(p)) || !!(p.lg.open && !p.lg.done), k = o + S.lang; if (!s || s.userData.k === k) return; s.userData.k = k;
  const old = s.material.map; s.material.map = doorSignTex(o); s.material.needsUpdate = true; if (old) old.dispose();
}
function lgDoorTurn(T) {                                // it swings open when somebody comes or goes, and closes behind them
  const dt = Math.max(0, Math.min(.1, T - LGD.t)); LGD.t = T; LGD.a += ((LGD.on ? 1 : 0) - LGD.a) * (1 - Math.exp(-dt * (LGD.on ? 9 : 4))); if (!LGD.on && LGD.a < .004) LGD.a = 0;
  if (G.lgDoor) G.lgDoor.rotation.y = -LGD.a * 1.25;
}
function buildLounge(p) {
  const g = grp(), eve = isEve(), own0 = p.lg && p.lg.own, terr = !!(own0 && p.lg.terr), dc = lgDec(p);       // v33: the lounge's own decor
  const Q = LGG, X1 = Q.x1, FW = X1 + 4, RW = X1 - 3.25;                                            // v35: the lounge grows to the right (X1), the terrace follows it
  LGL = lgLayOf(dc); LG_T3 = lgTabsAll(LGL, terr).map(a => a.slice()); LGTERR = terr; lgPaths.clear(); LGNAV = null;
  add(RB(FW + .5, .6, 6.5, .3), M('#9C6B43'), (X1 - 4) / 2, -.3, 0, g);
  const fc = LG_FLOORC[dc.floor] || LG_FLOORC.checker, ft = floorTex(dc.floor, fc[0], fc[1]); if (dc.floor === 'checker') ft.repeat.set(FW / 2, 3); else if (FW > 8.5) { ft.wrapS = THREE.RepeatWrapping; ft.repeat.x *= FW / 8; }
  const f = new THREE.Mesh(geo('pllgf' + FW, () => new THREE.PlaneGeometry(FW, 6)), own(new THREE.MeshStandardMaterial({ map: ft, roughness: dc.floor === 'marble' ? .35 : .8 }))); f.rotation.x = -Math.PI / 2; f.position.set((X1 - 4) / 2, .004, 0); f.receiveShadow = true; g.add(f);
  const wc = dc.wc || '#F6E7D0', wc2 = dc.wc ? shade(col(dc.wc), .95) : '#EFD9BA';
  // the back wall with the door opening (x 2.15 .. 3.25, up to 2.5 m); the left wall with two windows
  const LF = lgGlass(p); if (LF) { add(RB(3.25, 4.2, .3, .1), M(wc), -2.4, 2.1, -3.2, g); const o = { slats: dc.wall === 'paint', y: dc.dado ? .96 : 0 }; g.add(RL ? RL.loungeFront(o) : part(bake(river3().front(grp(), o)))); } else add(RB(6.15, 4.2, .3, .1), M(wc), -.925, 2.1, -3.2, g);      // v53: glass from the counter to the door
  if (LF) front3().loungeWall(g, { X1, wc, wc2, eve, fr: LF.fr, C: LF }); else add(RB(RW, 4.2, .3, .1), M(wc), 3.25 + RW / 2, 2.1, -3.2, g);   // v43: glass walls with curtains
  add(RB(1.1, 1.7, .3, .05), M(wc), 2.7, 3.35, -3.2, g);
  if (!LF) add(RB(.3, 4.2, 6.5, .1), M(wc2), -4.2, 2.1, 0, g);
  if (dc.wall !== 'paint') [LF ? [3.2, 4.2, -2.4, 2.1, wc] : [6.15, 4.2, -.925, 2.1, wc], [RW, 4.2, 3.25 + RW / 2, 2.1, wc], [1.1, 1.7, 2.7, 3.35, wc], [6.5, 4.2, 0, 2.1, wc2, 1]].filter((q, i) => !LF || i === 0 || i === 2).concat(LF ? [[RW, .86, 3.25 + RW / 2, 3.76, wc], [6.5, .86, 0, 3.76, wc2, 1]] : []).forEach(([w, h, u, y, c, l]) => {   // v33: wallpaper on the inner faces
    const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), own(new THREE.MeshStandardMaterial({ color: '#fff', roughness: .9, map: pattern(dc.wall, c, w, h, [w / 2.1, h / 2.1]) }))); q.geometry.userData.own = true;
    if (l) { q.position.set(-4.045, y, u); q.rotation.y = Math.PI / 2; } else q.position.set(u, y, -3.045); q.receiveShadow = true; g.add(q); });
  const LT = typeof isTod === 'function' && isTod(p) ? themeOf(dc.th) : null; if (LT) {                        // v42: a magic theme in the lounge
    [[6.15, 4.2, -.925, 2.1], [RW, 4.2, 3.25 + RW / 2, 2.1], [1.1, 1.7, 2.7, 3.35]].forEach(([w, h, u, y]) => themePlane(g, LT, 'wall', w, h, u, y, -3.035, 0)); themePlane(g, LT, 'wall', 6.4, 4.2, -4.035, 2.1, 0, 1);
    themePlane(g, LT, 'floor', FW, 6, (X1 - 4) / 2, .008, 0); LT.hang(g, Array.from({ length: Math.floor(FW / .75) }, (_, i) => -3.6 + i * .75), -2.95, 4.1); }
  if (dc.dado && !LT) { if (LF) lgBand(g, dc.dado, 3.18, -2.4, -3.03, 0); else lgBand(g, dc.dado, 6.1, -.95, -3.03, 0); if (!LF) { lgBand(g, dc.dado, RW, 3.25 + RW / 2, -3.03, 0); lgBand(g, dc.dado, 6, -4.03, 0, Math.PI / 2); } }
  [[2.1, 1.3, .1, 2.6], [3.3, 1.3, .1, 2.6], [2.7, 2.55, 1.3, .12]].forEach(([x, y, w, h]) => add(RB(w, h, .2, .03), M('#2A9D8F'), x, y, -3.05, g));
  const lf = part(grp(2.15, 0, -3.05, g)), leaf = grp(.55, 0, 0, lf); leaf.scale.set(.82, .93, 1); front3().glassDoor(leaf, '#2A9D8F'); add(SPH(.06, 10, 8), M('#FFC300'), .95, 1.2, .1, lf);       // v46.1: a glass door that opens for the guests (it always stood open)
  G.lgDoor = lf; lf.rotation.y = -LGD.a * 1.25; G.lgSign = own0 ? plane(.66, .26, null, lf) : null; if (G.lgSign) { G.lgSign.position.set(.55, 1.72, .09); lgSignSync(p); }
  add(RB(1.1, .02, .7, .01), M('#7A4A2A'), 2.7, .015, -2.55, g);                                     // the doormat
  signPlane(g, 1.6, .42, '🍽️ ' + t('lgT'), '#E76F51', '#FFFFFF', 2.7, 2.95, -3.02);
  if (!own0) { const s = signPlane(g, 1.5, .5, t('lgSaleSign'), '#E63946', '#FFFFFF', 2.7, 1.55, -2.9); s.rotation.z = -.08; }
  (LF ? [] : [-2.9, -1.2]).forEach(z => { const w = grp(-4.03, 1.9, z + .9, g); w.rotation.y = Math.PI / 2;                                   // windows on the left wall
    add(geo('pllgw', () => new THREE.PlaneGeometry(1.3, 1.3)), own(new THREE.MeshBasicMaterial({ color: eve ? '#3B4A8C' : '#BDE6FF' })), 0, 0, .01, w);
    [[0, .69, 1.5, .1], [0, -.69, 1.6, .14], [-.7, 0, .1, 1.45], [.7, 0, .1, 1.45], [0, 0, .06, 1.3]].forEach(([x, y, ww, hh]) => add(RB(ww, hh, .1, .02), M('#FFFFFF'), x, y, .04, w)); });
  if (!R3.light) { const y = .012, k = LF ? .6 : 1; LOOK.seams(g, [[[-4.04, y, -3.04], [X1, y, -3.04], [0, 0, .7]], [[-4.04, y, -3.04], [-4.04, y, 3], [.7, 0, 0], k], [[-3.98, .02, -3.03], [-3.98, 4.15, -3.03], [.7, 0, 0], .8], [[-4.03, .02, -2.98], [-4.03, 4.15, -2.98], [0, 0, .7], .8]]); LOOK.under(g, -2.3, -2.15, 2.9, .8); }
  // the counter with the pastry window and the drinks machine; shelves with cups behind it
  const c = grp(-2.3, 0, -2.15, g); G.lgCounter = c;
  if (!kit('Bar', c)) { add(RB(2.9, 1.0, .7, .06), M('#8B5A33'), 0, .5, 0, c); add(RB(3.0, .08, .8, .03), M('#F2E8CF'), 0, 1.04, 0, c); add(RB(2.7, .7, .04, .02), M('#A9744A'), 0, .5, .36, c); }
  const pv = grp(.65, 1.08, 0, c); add(RB(1.3, .04, .62, .02), M('#FFFFFF'), 0, .02, 0, pv);
  if (kit('Case', pv)) RL.glass(pv, 1.28, .53, .59, 0, .3, 0); else { const gw = add(RB(1.3, .55, .62, .04), own(new THREE.MeshStandardMaterial({ color: '#DFF6FF', transparent: true, opacity: .28, roughness: .05 })), 0, .3, 0, pv); gw.material.userData.keep = true; }
  if (!R3.light) LOOK.pastries(pv);
  else [[-.4, '#E9B872', 'cr'], [-.05, '#F4A3B5', 'ck'], [.3, '#7B4B2A', 'ck'], [.45, '#E9B872', 'cr']].forEach(([x, cl, k], i) => { if (k === 'cr') { const o = add(CAP(.07, .16, 3, 8), M(cl), x, .12, i % 2 ? .12 : -.08, pv); o.rotation.z = Math.PI / 2; } else { add(CYL(.14, .14, .14, 14), M(cl), x, .1, -.05, pv); add(CYL(.145, .145, .03, 14), M('#FFFFFF'), x, .18, -.05, pv); add(SPH(.035, 8, 6), M('#E63946'), x, .21, -.05, pv); } });
  const mc = grp(-.75, 1.08, -.05, c); if (kit('Espresso', mc)) kit('Grinder', c, { x: -1.24, y: 1.08, z: -.08 }); else { add(RB(.7, .62, .45, .06), M('#C1121F'), 0, .31, 0, mc); add(RB(.6, .1, .3, .03), M('#D1D5DB', { metalness: .6, roughness: .3 }), 0, .66, 0, mc);
  [-.15, .15].forEach(x => { add(CYL(.035, .035, .12, 8), M('#9CA3AF', { metalness: .7, roughness: .3 }), x, .2, .25, mc); add(CYL(.06, .05, .1, 12), M('#FFFFFF'), x, .07, .26, mc); });
  [[-1.25, '#F4A261'], [-1.05, '#2A9D8F']].forEach(([x, cl]) => { add(CYL(.09, .09, .3, 12), own(new THREE.MeshStandardMaterial({ color: cl, transparent: true, opacity: .75 })), x, 1.23, .05, c).material.userData.keep = true; add(CYL(.095, .095, .04, 12), M('#9CA3AF'), x, 1.4, .05, c); }); }
  [1.75, 2.35].forEach(y => { if (kit('Shelf', g, { x: -2.3, y, z: -2.85 })) { for (let i = 0; i < 10; i++) { const x = -3.45 + i * .255, k = (i * 3 + (y > 2 ? 1 : 0)) % 4, C1 = ['#F2EEE4', '#D9A441', '#2F8478', '#B8543E']; kit(['Mug', 'Tin', 'Bottle', 'Bag'][k], g, { x, y: y + .026, z: -2.86, ry: (i % 3 - 1) * .5 + (k ? 0 : .8), tint: { a: k === 0 ? C1[(i >> 1) % 4] : k === 1 ? ['#B98A3E', '#8E9AA3'][i % 2] : ['#2E6B4F', '#7A3B22', '#3B5B7A'][i % 3] } }); } return; } add(RB(2.6, .06, .32, .02), M('#8B5A33'), -2.3, y, -2.85, g); for (let i = 0; i < 7; i++) { const x = -3.4 + i * .37, k = (i + y * 10) % 3 | 0; if (k === 0) { add(CYL(.08, .065, .14, 12), M(['#FFFFFF', '#E9C46A', '#2A9D8F'][i % 3]), x, y + .1, -2.85, g); } else if (k === 1) add(CYL(.07, .07, .22, 10), M(['#F4A261', '#E76F51', '#90BE6D'][i % 3]), x, y + .14, -2.85, g); else add(RB(.22, .2, .16, .03), M('#C8A06A'), x, y + .13, -2.85, g); } });
  // the tables with two chairs each, a lamp above each
  if (terr) front3().terrace(g, { x: X1 + .125, w: Q.tw - .25, k: dc.ter, eve });                      // v30 (v35: it moves and grows with the lounge; v46.1: closed to the street)
  const party = typeof lgPartyOn === 'function' && lgPartyOn(p), th = party ? 'birthday' : evtTheme(p);       // v36: the party day dresses the room (and the piano)
  G.lgTabs = LG_T3.map(([x, z], i) => { const tb = part(grp(x, 0, z, g)), cl = dc.cloth || ['#FFFFFF', '#FDE2E4', '#E0F2F1', '#FFF3C4', '#FFFFFF', '#FFF3C4'][i % 6];
    const KTB = kit('Table', tb); if (KTB) { const K = (party && lgPartyTabs().includes(i)) ? 'party' : (dc.cov || [])[i]; if (K) RL.cloth(tb, coverTex(K, cl), coverTex(K, cl, 1)); else if (dc.cloth) RL.cloth(tb, null, null, dc.cloth); kit('Vase', tb, { x: .18, y: K || dc.cloth ? .812 : .79, z: -.18 }); } else {
    if (!R3.light) LOOK.MD('Table_RoundSmall', tb, { h: .78, tint: { Wood: '#A06A3C' } }); else { add(CYL(.06, .08, .72, 10), M('#5B3A23'), 0, .38, 0, tb); add(CYL(.3, .32, .04, 16), M('#5B3A23'), 0, .02, 0, tb); }
    add(CYL(.56, .56, .06, 24), M('#B7794A'), 0, .76, 0, tb); { const K = (party && lgPartyTabs().includes(i)) ? 'party' : (dc.cov || [])[i]; if (K) { add(CYL(.64, .64, .02, 32), own(new THREE.MeshStandardMaterial({ map: coverTex(K, cl), roughness: .85 })), 0, .8, 0, tb); add(CYL(.645, .6, .14, 32, 1, true), own(new THREE.MeshStandardMaterial({ map: coverTex(K, cl, 1), roughness: .85, side: THREE.DoubleSide })), 0, .74, 0, tb); } else add(CYL(.6, .6, .02, 24), M(cl), 0, .8, 0, tb); }   // v36: table covers add(CYL(.06, .08, .72, 10), M('#5B3A23'), 0, .38, 0, tb); add(CYL(.3, .32, .04, 16), M('#5B3A23'), 0, .02, 0, tb);
    add(CYL(.05, .05, .1, 8), M('#FFFFFF'), .18, .86, -.18, tb); add(SPH(.06, 8, 6), M('#E63946'), .18, .95, -.18, tb); }               // a little flower in a vase
    if (!(party && lgPartyTabs().includes(i) && !p.lg.tables[i])) [0, 1, 2, 3].forEach(s => { const [cx, cz, cr] = lgSeat(i, s), ch = grp(cx - x, 0, cz - z, tb); ch.rotation.y = cr - Math.PI / 2; if (kit(RL && i < Q.nIn ? 'SoftChair' : 'Chair', ch, { tint: { cush: dc.cloth || ['#B8543E', '#2F6F73', '#C08A2E', '#5B4B8A', '#2F6F73', '#B8543E'][i % 6], pipe: shade(dc.cloth || ['#B8543E', '#2F6F73', '#C08A2E', '#5B4B8A', '#2F6F73', '#B8543E'][i % 6], .6) } })) return;
      if (!R3.light) { LOOK.MD('Chair_2', ch, { h: 1.08, ry: Math.PI / 2, tint: { Wood_Dark: '#A06A3C', Cushin: dc.cloth || '#F4E3C8' } }); return; }
      add(RB(.46, .07, .46, .03), M('#C98B4F'), 0, .46, 0, ch); add(RB(.07, .55, .46, .03), M('#8B5A33'), -.22, .78, 0, ch);
      [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]].forEach(([a, b]) => add(CYL(.025, .025, .44, 6), M('#5B3A23'), a, .22, b, ch)); });
    if (i >= Q.nIn && kit('Parasol', tb, { tint: { b: (i - Q.nIn) % 2 ? '#2A8D7F' : '#C9553D' } })) { /* made in Blender */ } else if (i >= Q.nIn) { add(CYL(.03, .03, 1.6, 8), M('#F2E8CF'), 0, 1.6, 0, tb); const pc = (i - Q.nIn) % 2 ? '#2A9D8F' : '#E76F51';   // v30: a parasol over the terrace tables
      for (let k = 0; k < 8; k++) { const sg = add(geo('lgpar' + k, () => new THREE.ConeGeometry(1.15, .42, 3, 1, true, k * Math.PI / 4, Math.PI / 4)), M(k % 2 ? '#FFFFFF' : pc, { side: THREE.DoubleSide }), 0, 2.55, 0, tb); sg.castShadow = true; } add(SPH(.06, 8, 6), M(pc), 0, 2.78, 0, tb); }
    else if (RL && kit('LampRattan', tb, { y: 3.6 })) { /* a basket lamp */ } else if (kit('TableLamp', tb, { y: 3.12 })) { /* a brass lamp with a milky ball */ }
    else if (!R3.light) LOOK.MD('Light_Ceiling1', tb, { h: .95, y: 3.25, tint: { Grey: '#E9C46A', LightMetal: '#5B5F6B' }, glow: '#FFE8A8' });
    else { const lmp = grp(0, 3.95, 0, tb); add(CYL(.01, .01, .5, 4), M('#374151'), 0, .25, 0, lmp); add(CONE(.28, .25, 16), M('#E9C46A'), 0, -.05, 0, lmp); add(SPH(.08, 8, 6), GLOW('#FFE8A8'), 0, -.17, 0, lmp); }
    if (!R3.light) LOOK.round(tb, 1.2, 1.2);
    tb.userData.plates = part(grp(0, 0, 0, tb)); tb.visible = !lgOff(LG_T3[i]); return tb; });
  // v33: the plants and the wall things the kid bought for the lounge (each moves on the Arrange screen)
  G.lgParty = party; G.lgPfin = dc.pfin; if (party) lgPartyDeco(g, p);
  G.kp = [];
  G.lgFl = dc.fl.map(o => { const pl = part(grp(o.x, 0, o.z, g)); if (!R3.light && !isFun(o.id)) LOOK.round(pl, .62, .62); pl.rotation.y = isFun(o.id) ? lgFunRot(o) : (o.r | 0) * Math.PI / 2; if (isFun(o.id)) { pl.userData.fun = o.id; FUN3[o.id](grp(0, 0, 0, pl), dc, th); return pl; } if (o.id === 'plant_pot') lgPot(pl); else if (o.id === 'plant_pine') pine(pl, 'none'); else (PLANT[o.id] || PLANT.plant_pot)(pl); return pl; });
  G.lgWl = dc.wl.map(o => { const w = part(grp(0, 0, 0, g)); lgWallPose(w, o); if (STAND.includes(o.id)) { add(RB(.6, .06, .3, .02), M('#A86A31'), 0, -.35, .15, w); WALLT[o.id](grp(0, -.32, .15, w)); } else WALLT[o.id](w); return w; });
  G.lgBoard = null; bake(g); return g;
}
/* ---------- v36: the lounge's fun things, the table covers, the party ---------- */
const COVTX = new Map();
function coverTex(kind, base, side) {
  const k = kind + base + (side ? 's' : ''); if (COVTX.has(k)) return COVTX.get(k);
  const a = kind === 'check' || kind === 'lace' || kind === 'party' ? '#FFFFFF' : kind === 'stripe' ? '#FFF3C4' : kind === 'flower' ? (base && base !== '#FFFFFF' ? base : '#E0F2F1') : base;
  const tx = tex(256, side ? 64 : 256, (q, W, H) => {
    q.fillStyle = a; q.fillRect(0, 0, W, H);
    if (kind === 'check') { q.fillStyle = base && base !== '#FFFFFF' && base !== '#FFF3C4' ? shade(col(base), .8) : '#E63946'; for (let y = 0; y < H; y += 32) for (let x = 0; x < W; x += 32) if (((x + y) / 32) % 2) q.fillRect(x, y, 32, 32); q.globalAlpha = .45; for (let y = 0; y < H; y += 32) q.fillRect(0, y, W, 16); q.globalAlpha = 1; }
    if (kind === 'stripe') { q.fillStyle = '#2A9D8F'; for (let x = 0; x < W; x += 40) q.fillRect(x, 0, 20, H); }
    if (kind === 'lace') { q.strokeStyle = '#D6D3D1'; q.fillStyle = '#D6D3D1'; q.lineWidth = 3; for (let r = 20; r < 128; r += 22) { q.beginPath(); q.arc(W / 2, H / 2, r, 0, Math.PI * 2); q.stroke(); } for (let n = 0; n < 24; n++) { const an = n / 24 * Math.PI * 2; q.beginPath(); q.arc(W / 2 + Math.cos(an) * 116, H / 2 + Math.sin(an) * 116, 8, 0, Math.PI * 2); q.fill(); } if (side) for (let x = 0; x < W; x += 16) { q.beginPath(); q.arc(x + 8, H, 9, Math.PI, 0); q.fill(); } }
    if (kind === 'flower') { const cs = ['#F472B6', '#9B5DE5', '#FF8A3D', '#E63946']; for (let n = 0; n < 26; n++) { const x = (n * 97) % W, y = (n * 57) % H; q.fillStyle = cs[n % 4]; for (let pp = 0; pp < 5; pp++) { const an = pp / 5 * Math.PI * 2; q.beginPath(); q.arc(x + Math.cos(an) * 7, y + Math.sin(an) * 7, 6, 0, Math.PI * 2); q.fill(); } q.fillStyle = '#FFD23F'; q.beginPath(); q.arc(x, y, 4, 0, Math.PI * 2); q.fill(); } }
    if (kind === 'party') { const cs = ['#FF4D6D', '#FFD23F', '#4D9BFF', '#3DDC84', '#9B5DE5']; for (let n = 0; n < 60; n++) { q.fillStyle = cs[n % 5]; q.save(); q.translate((n * 71) % W, (n * 43) % H); q.rotate(n); q.fillRect(-6, -3, 12, 6); q.restore(); } }
  });
  tx.userData = { keep: 1 }; COVTX.set(k, tx); return tx;
}
const PIANO_C = { black: ['#16161D', .25, .15], white: ['#F5F5F4', .3, .05], red: ['#9B111E', .25, .15], wood: ['#7A4A2A', .55, 0], blue: ['#9CC9E8', .35, .05], pink: ['#F4B6C8', .35, .05] };
const LGFISH = [[-.4, 1.35], [.3, 1.18], [.55, 1.5], [-.05, 1.58], [-.6, 1.2]];
const FUN3 = {
  fun_aqua: a => {                                   // a long aquarium on a cabinet
    if (kit('Aquarium2', a)) { RL.water(a, 1.8, .85, .5, 0, 1.31, 0); LGFISH.forEach(([x, y], k) => { const f = part(grp(x, y, k % 2 ? .08 : -.05, a)); f.rotation.y = k % 2 ? -Math.PI / 2 : Math.PI / 2; fish(f, k % 3 + 1, 1.7); }); return; }
    add(RB(1.9, .8, .6, .06), M('#5B3A23'), 0, .4, 0, a); add(RB(1.95, .06, .65, .02), M('#C98B4F'), 0, .82, 0, a); add(RB(1.8, .08, .5, .01), M('#F4D58D'), 0, .89, 0, a);
    const gl = new THREE.Mesh(geo('lgaqg', () => new THREE.BoxGeometry(1.8, .9, .5)), own(new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: .1, transparent: true, opacity: .42, depthWrite: false }))); gl.position.set(0, 1.3, 0); gl.renderOrder = 3; gl.material.userData.keep = true; a.add(gl);
    add(RB(1.84, .06, .54, .02), M('#1F2937'), 0, 1.78, 0, a);
    [[-.7, '#1B9E5A', .5], [-.55, '#3DDC84', .35], [.65, '#2D6A4F', .55], [.2, '#E76F51', .2]].forEach(([x, c, h]) => add(CONE(.06, h, 6), M(c), x, .93 + h / 2, -.1, a));
    add(SPH(.12, 10, 8), M('#9CA3AF'), .35, .95, .05, a).scale.y = .6; add(SPH(.08, 8, 6), M('#F4A3B5'), -.2, .95, .1, a);
    LGFISH.forEach(([x, y], k) => { const f = part(grp(x, y, k % 2 ? .08 : -.05, a)); f.rotation.y = k % 2 ? -Math.PI / 2 : Math.PI / 2; fish(f, k % 3 + 1, 1.7); });
  },
  fun_piano: (pn, dc, th) => {                       // an upright piano: its finish, a stool, dressed for the season or the party
    const F = PIANO_C[dc.pfin] || PIANO_C.black, body = M(F[0], { roughness: F[1], metalness: F[2] }), gold = M('#D4AF37', { metalness: .8, roughness: .25 });
    add(RB(1.55, 1.3, .55, .04), body, 0, .65, -.05, pn); add(RB(1.62, .06, .62, .02), body, 0, 1.33, -.05, pn); add(RB(1.55, .5, .08, .02), body, 0, .27, .26, pn); add(RB(1.5, .07, .34, .02), body, 0, .74, .38, pn);
    add(RB(1.42, .03, .26, .005), M('#FAFAF7', { roughness: .4 }), 0, .79, .42, pn);
    for (let k = 0; k <= 26; k++) add(RB(.004, .031, .26, .001), M('#C9C9C2'), -.71 + k * .0546, .791, .42, pn);
    for (let k = 0; k < 26; k++) { const m = k % 7; if (m === 2 || m === 6) continue; add(RB(.03, .03, .15, .005), M('#0B0B0F', { roughness: .3 }), -.71 + (k + 1) * .0546, .815, .37, pn); }
    [-.78, .78].forEach(x => add(RB(.07, .34, .4, .02), body, x, .77, .25, pn));
    add(RB(.8, .45, .03, .01), body, 0, 1.08, .2, pn).rotation.x = -.18;
    const sh = plane(.32, .4, tex(96, 120, (q, W, H) => { q.fillStyle = '#FFFDF5'; q.fillRect(0, 0, W, H); q.strokeStyle = '#555'; q.lineWidth = 1; for (let l = 0; l < 4; l++) for (let r = 0; r < 5; r++) { q.beginPath(); q.moveTo(8, 18 + l * 26 + r * 3); q.lineTo(W - 8, 18 + l * 26 + r * 3); q.stroke(); } q.fillStyle = '#222'; for (let n = 0; n < 14; n++) { q.beginPath(); q.arc(14 + (n * 11) % (W - 24), 20 + ((n / 4) | 0) * 26 + (n % 3) * 3, 2.5, 0, Math.PI * 2); q.fill(); } }), pn); own(sh.material); sh.position.set(-.18, 1.1, .225); sh.rotation.x = -.18;
    [-.12, 0, .12].forEach(x => add(RB(.05, .02, .1, .005), gold, x, .06, .32, pn)); add(RB(.28, .02, .02, .005), gold, 0, .55, .31, pn);
    const st = grp(0, 0, .95, pn); add(RB(.7, .1, .38, .04), body, 0, .5, 0, st); add(RB(.66, .05, .34, .03), M('#2B2B33', { roughness: .9 }), 0, .57, 0, st);
    [[-.3, -.15], [.3, -.15], [-.3, .15], [.3, .15]].forEach(([x, z]) => add(RB(.05, .45, .05, .01), body, x, .23, z, st));
    const top = grp(0, 1.36, -.05, pn), ev = th === 'birthday' ? 'party' : th;
    if (EVT[ev]) garland3(pn, [-.78, 1.3, .28], [.78, 1.3, .28], ev, 5);
    if (th === 'winter') { const t2 = grp(.5, 0, 0, top); add(CONE(.18, .45, 10), M('#166534'), 0, .3, 0, t2); add(CONE(.13, .3, 10), M('#15803D'), 0, .5, 0, t2); add(SPH(.035, 6, 4), M('#FBBF24'), 0, .67, 0, t2); add(CYL(.04, .05, .08, 8), M('#7A4A2A'), 0, .04, 0, t2);
      [['#DC2626', -.45], ['#2563EB', -.25]].forEach(([c, x]) => { add(RB(.16, .14, .16, .02), M(c), x, .07, 0, top); add(RB(.17, .02, .04, .005), M('#FBBF24'), x, .1, 0, top); add(RB(.04, .02, .17, .005), M('#FBBF24'), x, .1, 0, top); }); }
    else if (th === 'ramadan' || th === 'eid') { const l = lantern(top, '#F59E0B', .7); l.position.set(-.45, .1, 0); const m = add(TOR(.13, .03, 8, 20, Math.PI * 1.3), M('#FDE68A', { emissive: '#FBBF24', emissiveIntensity: .5 }), .45, .3, 0, top); m.rotation.z = .6; add(CYL(.07, .09, .1, 12), M('#B45309'), .05, .05, 0, top); }
    else if (th === 'spring') { add(CYL(.08, .06, .22, 12), M('#93C5FD'), -.4, .11, 0, top); for (let k = 0; k < 6; k++) { const a2 = k / 6 * Math.PI * 2; add(CYL(.006, .006, .25, 4), M('#16A34A'), -.4 + Math.cos(a2) * .03, .32, Math.sin(a2) * .03, top); add(SPH(.04, 8, 6), M(['#F9A8D4', '#FDE68A', '#FFFFFF'][k % 3]), -.4 + Math.cos(a2) * .06, .46, Math.sin(a2) * .06, top); } }
    else if (th === 'autumn') { add(SPH(.12, 10, 8), M('#EA580C'), -.4, .1, 0, top).scale.y = .8; add(CYL(.015, .015, .06, 4), M('#166534'), -.4, .21, 0, top); [['#F59E0B', .3], ['#DC2626', .45]].forEach(([c, x]) => add(SPH(.08, 6, 4), M(c), x, .03, .05, top).scale.set(1, .25, .6)); }
    else if (th === 'birthday') { const cs = ['#FF4D6D', '#FFD23F', '#4D9BFF', '#3DDC84']; for (let b2 = 0; b2 < 4; b2++) { const x = -.55 + b2 * .08, y = .55 + (b2 % 2) * .18; add(CYL(.004, .004, y, 4), M('#FFFFFF'), x, y / 2, 0, top); add(SPH(.13, 12, 10), M(cs[b2], { roughness: .3 }), x + (b2 - 1.5) * .05, y + .1, 0, top).scale.y = 1.2; } }
    else { add(CYL(.06, .08, .3, 10), gold, .5, .15, 0, top); add(SPH(.09, 10, 8), GLOW('#FFE8A8'), .5, .36, 0, top); }      // a little lamp
  },
  fun_juke: j => {                                   // a jukebox with lights
    add(RB(.9, 1.3, .55, .1), M('#C1121F'), 0, .65, 0, j); add(CYL(.45, .45, .55, 24, 1, false, 0, Math.PI), M('#C1121F'), 0, 1.3, 0, j).rotation.x = Math.PI / 2;
    add(CYL(.38, .38, .02, 24), GLOW('#FFD166'), 0, 1.3, .28, j).rotation.x = Math.PI / 2; add(RB(.6, .35, .02, .01), GLOW('#9FF2D0'), 0, .95, .28, j);
    [-.3, -.15, 0, .15, .3].forEach((x, k) => add(RB(.08, .5, .02, .01), GLOW(['#FF4D6D', '#FFD23F', '#3DDC84', '#4D9BFF', '#9B5DE5'][k]), x, .45, .28, j));
    add(RB(.95, .1, .6, .02), M('#D4AF37', { metalness: .7, roughness: .3 }), 0, .05, 0, j);
  },
  fun_kids: k => {                                   // a soft mat, blocks, a little slide, a toy box
    const mt = plane(1.6, 1.4, tex(256, 224, (q, W, H) => { const cs = ['#FFD23F', '#4D9BFF', '#FF4D6D', '#3DDC84']; for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) { q.fillStyle = cs[(x + y) % 4]; q.fillRect(x * W / 5, y * H / 4, W / 5, H / 4); } }), k); own(mt.material); mt.rotation.x = -Math.PI / 2; mt.position.y = .015;
    [['#FF4D6D', -.45, .25], ['#FFD23F', -.25, .3], ['#4D9BFF', -.35, .05]].forEach(([c, x, z], n) => add(RB(.2, .2, .2, .03), M(c), x, .1 + (n === 1 ? .2 : 0), z, k));
    const sl = grp(.4, 0, -.25, k); add(RB(.35, .6, .35, .05), M('#9B5DE5'), 0, .3, 0, sl); add(RB(.3, .05, .8, .02), M('#3DDC84'), 0, .3, .5, sl).rotation.x = .6;
    add(RB(.5, .35, .32, .05), M('#F4A261'), -.45, .175, -.45, k); add(SPH(.12, 12, 10), M('#FF8A3D'), .1, .12, .45, k);
    kidPlay(k, 2, [[-.15, .2, 'cheer'], [.4, -.25, 'slide']]);
  },
};
function lgPartyDeco(g, p) {                         // the birthday: a cake and balloons on the first table, presents on the second, a banner
  const P = ptNow(p) || {}, cs = ['#FF4D6D', '#FFD23F', '#4D9BFF', '#3DDC84', '#9B5DE5', '#FF9F1C'], PT = lgPartyTabs(), T2 = P.pkg === 'simple' ? null : LG_T3[PT[1]];   // v44: the cake, the balloons and the guests are alive (party3d.js)
  if (T2) { const pg = grp(T2[0], 0, T2[1], g); [[-.3, .2], [.2, -.25], [.25, .25]].forEach(([x, z], n) => { const gb = grp(x, .83, z, pg); add(RB(.2, .14, .2, .02), M(cs[n + 1]), 0, .07, 0, gb); add(RB(.04, .15, .21, .01), M('#FFFFFF'), 0, .07, 0, gb); add(RB(.21, .15, .04, .01), M('#FFFFFF'), 0, .07, 0, gb); }); }
  const bn = grp(.45, 3.15, -3.0, g);
  for (let k = 0; k < 19; k++) { const u = k / 18, f = add(CONE(.13, .28, 3), M(cs[k % 6]), -4.2 + u * 5.9, .55 - Math.sin((u * 2 % 1) * Math.PI) * .28, .05, bn); f.rotation.z = Math.PI; f.scale.z = .3; }
  const sgn = plane(2.6, .42, tex(780, 126, (q, W, H) => { q.fillStyle = '#FFFFFF'; q.beginPath(); q.roundRect(4, 4, W - 8, H - 8, 40); q.fill(); q.fillStyle = '#E63946'; const s2 = '🎂 ' + t('lgBanner', { k: P.kid }); fitText(q, s2, W - 40, 64); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s2, W / 2, H / 2 + 4); }), bn); own(sgn.material); sgn.position.set(0, .3, .02); sgn.userData.sign = 1;
}
/* v44: the guests, the cake and the balloons of the party going on; the lights go down and the camera comes closer during the show */
let PLB = null, PCF = 0, PNF = 0;
const camSide = () => LGM ? yawT : .5;
function syncParty(p) {
  const P = typeof ptNow === 'function' && !(typeof S !== 'undefined' && S.lgArr) ? ptNow(p) : null, tb = P && lgPartyTabs().filter(i => LG_T3[i]);
  if (!P || !tb.length) { if (PARTY3) PARTY3.sync(null); return; }
  const fl = LGL.fl || [], busy = (p.lg.tables || []).map((x, i) => i), in0 = tb[0] < LGG.nIn;
  party3().sync({ id: P.id || P.kid, n: P.n, age: ptCandles(P), pkg: P.pkg, tabs: tb.map(i => LG_T3[i]), front: camSide(), seed: PEOPLE.hash ? PEOPLE.hash(P.kid + '') : String(P.kid).length * 7 + (P.age | 0), lay: [LG_T3, fl], look: s => PEOPLE.randomLook(s, true),
    box: in0 ? { x0: -4, x1: Math.min(LGG.x1, LGB.x1), z0: -3, z1: 3 } : { x0: LGG.x1, x1: LGB.x1, z0: -3, z1: 3 },
    clear: (x, z) => busy.every(i => !LG_T3[i] || lgOff(LG_T3[i]) || Math.hypot(LG_T3[i][0] - x, LG_T3[i][1] - z) > (tb.includes(i) ? .85 : 1.2)) && !(z < -1.55 && x < .5) && fl.every(q => { if (lgOff(q)) return true; if (isFun(q.id)) { const b = lgFunBox(q, .3); return x < b[0] || x > b[2] || z < b[1] || z > b[3]; } return Math.hypot(q.x - x, q.z - z) > .6; }) });
}
function animParty(T) {
  if (!LGM || !PLB) return; const sh = !!S.ptShow, t = sh ? ptT() : -1;
  if (PARTY3) PARTY3.anim(T, { t, blow: PT.blow });
  const d = PARTY3 ? PARTY3.X.dim : 0; if (d > 0 || PLB.d) { hemi.intensity = PLB[0] * (1 - d * .78); sun.intensity = PLB[1] * (1 - d * .9); lampL.intensity = PLB[2] * (1 - d * .8); PLB.d = d > 0; }
}
const lgPiano3 = () => (G.lgFl || []).find(o => o.userData.fun === 'fun_piano' && o.visible);
/* the camera comes to the cake during the show, and to the piano during a lesson */
const _cp = new THREE.Vector3(), _cl = new THREE.Vector3();
function camNear(dt) {                                    // the same speed on fast and slow phones
  if (!LGM) { PCF = PNF = 0; return; } const st = (v, on) => { const q = v + ((on ? 1 : 0) - v) * (reduce() ? 1 : 1 - Math.exp(-dt * 3.2)); return on ? (q > .995 ? 1 : q) : q < .004 ? 0 : q; };
  PCF = st(PCF, !!S.ptShow && PARTY3 && PARTY3.X.on); const pn = lgPiano3(); PNF = pn ? st(PNF, !!S.piano) : 0; const f = Math.max(PCF, PNF); if (!f) return;
  const th = Math.tan(cam.fov * Math.PI / 360), a = yawT, wide = cam.aspect > 1;
  if (PCF >= PNF && PARTY3 && PARTY3.X.at) { const [x, z] = PARTY3.X.at, D = Math.max(1.95 / th, 2.1 / (th * cam.aspect)) * 1.05; _cl.set(x + .05, 1.35, z - .1); _cp.set(x + Math.sin(a) * D * .92, 1.35 + D * .4, z + Math.cos(a) * D * .92); }
  else if (pn) { const ry = pn.rotation.y, D = Math.max(1.35 / th, 1.5 / (th * cam.aspect)), q = ry + (Math.cos(ry) > .3 ? .28 : Math.sin(ry) > .3 ? -.35 : 0); _cl.set(pn.position.x, wide ? (S.piano && !S.piano.song ? .55 : .2) : .35, pn.position.z); _cp.set(pn.position.x + Math.sin(q) * D * .9, _cl.y + D * .42, pn.position.z + Math.cos(q) * D * .9); if (_cp.x < -3.6 || _cp.z < -2.7) { PNF = 0; return; } }
  else return;
  const e = f * f * (3 - 2 * f), c0 = cam.position.clone(), dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), l0 = c0.clone().addScaledVector(dir, c0.distanceTo(_cl));
  cam.view = null; cam.position.copy(c0.lerp(_cp, e)); cam.lookAt(l0.lerp(_cl, e)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
const camMoving = () => LGM && ((PCF > 0 && PCF < 1) || (PNF > 0 && PNF < 1) || (!!S.ptShow !== PCF > 0) || (!!S.piano !== PNF > 0 && !!lgPiano3()));
function lgPot(pl) { if (kit('PlantMonstera', pl, { s: 1.15, tint: { pot: '#C9553D' } })) return; if (!R3.light) { LOOK.MD('Houseplant_5', pl, { w: 1.1, tint: { Black: '#E76F51' } }); return; } add(CYL(.24, .2, .4, 14), M('#E76F51'), 0, .2, 0, pl); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(SPH(.22, 10, 8), M(i % 2 ? '#2D6A4F' : '#40916C'), Math.cos(a) * .18, .62 + (i % 3) * .14, Math.sin(a) * .18, pl); } }
function lgWallPose(w, o) { if (o.w === 'l') { w.position.set(-4.02, LG_WY, o.u); w.rotation.y = Math.PI / 2; } else { w.position.set(o.u, LG_WY, -3.02); w.rotation.y = 0; } }
/* the menu board above the counter: the meal time and its dishes with prices (drawn again when the meal time or a price changes) */
function buildLgBoard(p) {
  const g = grp(-2.3, 3.05, -3.0), lg = p.lg || {}, m = typeof lgMeal === 'function' ? lgMeal(Math.min(lg.t || 0, LG_DAY - 1)) : null, mid = m ? m.id : 'bk';
  const ds = typeof lgMenuFor === 'function' && lg.menu ? lgMenuFor(p, mid).slice(0, 5) : [];
  add(RB(2.5, 1.3, .08, .04), M('#5B3A23'), 0, 0, 0, g);
  const b = plane(2.3, 1.12, tex(690, 336, (q, W, H) => { q.fillStyle = '#1F3B2D'; q.fillRect(0, 0, W, H); q.fillStyle = '#FFFFFF'; q.textBaseline = 'middle';
    const ttl = (m ? m.e : '🍳') + ' ' + t('lgm_' + mid); fitText(q, ttl, W - 40, 52); q.textAlign = 'center'; q.fillText(ttl, W / 2, 40);
    q.strokeStyle = 'rgba(255,255,255,.5)'; q.setLineDash([10, 8]); q.lineWidth = 3; q.beginPath(); q.moveTo(30, 74); q.lineTo(W - 30, 74); q.stroke(); q.setLineDash([]);
    const rtl = document.dir === 'rtl';
    ds.forEach((d, i) => { const y = 108 + i * 50, nm = d[1] + ' ' + t('lgd_' + d[0]), pr = money(lgPrice(p, d[0])); q.font = '600 30px ' + FONT; q.textAlign = rtl ? 'right' : 'left'; q.fillText(nm, rtl ? W - 34 : 34, y); q.textAlign = rtl ? 'left' : 'right'; q.fillStyle = '#FFD166'; q.font = '800 30px ' + FONT; q.fillText(pr, rtl ? 34 : W - 34, y); q.fillStyle = '#FFFFFF'; }); }), g);
  own(b.material); b.position.z = .045; return g;
}
/* plates on a table while the diners eat (and the empty plates with the bill) */
function lgPlates(tb, x) {
  const P = tb.userData.plates, k = x && (x.st === 'eat' || x.st === 'bill') ? x.st + x.want.join() : '';
  if (P.userData.k === k) return; P.userData.k = k; P.children.slice().forEach(c => { P.remove(c); if (c.material && c.material.map && c.material.userData.own) { c.material.map.dispose(); c.material.dispose(); } });
  if (!k) return;
  x.want.slice(0, 6).forEach((d, j) => { const a = (j / Math.max(1, Math.min(6, x.want.length))) * Math.PI * 2 + .6, px = Math.cos(a) * .33, pz = Math.sin(a) * .33;
    add(CYL(.15, .12, .03, 16), M('#FFFFFF'), px, .83, pz, P);
    if (x.st === 'eat' && !R3.light && LOOK.dish(P, d, px, .845, pz, j)) return;
    if (x.st === 'eat') { const e = plane(.26, .26, tex(96, 96, (q, w, h) => { q.font = '76px ' + FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText((lgDish(d) || ['', '🍽️'])[1], w / 2, h / 2 + 4); }), P); own(e.material); e.position.set(px, .98, pz); e.rotation.y = .5; } });
  if (x.st === 'bill') { add(RB(.16, .01, .24, .005), M('#FFFFFF'), .05, .83, .05, P); add(RB(.1, .012, .02, .005), M('#E63946'), .05, .84, .0, P); }
}
const diners = new Map();                              // group id -> { ps, ti, ph: 'walk' | 'sit' | 'leave', t0, paths }
function dinerLook(x, k) {
  const L = personLook(hash(x.id + ':' + k), x.kind === 'couple' || x.kind === 'grand' ? (k % 2 ? 'm' : 'f') : ''), K = LG_KINDS[x.kind] || {};
  L.age = x.kind === 'family' ? (k === 0 || (k === 1 && x.n > 3) ? 'adult' : 'kid') : x.kind === 'couple' || x.kind === 'grand' || x.kind === 'worker' ? (x.kind === 'grand' ? 'grand' : 'adult') : K.age || L.age; L.pose = 'stand';
  if (L.age === 'kid' || L.age === 'teen') L.beard = 'none'; if (L.hat === 'cap') L.hat = 'none';
  return L;
}
let LGNAV = null;
const lgNav = () => { if (!LGNAV) { const g = lgGrid(LGL, LGTERR); LGNAV = makeNav({ nx: g.nx, nz: g.nz, gs: LG_STEP, x0: g.x0, z0: g.z0, block: (i, j) => g.b[j * g.nx + i] }); } return LGNAV; };
function lgWay(a, ti, to) {                               // v51: from a to the side of the table that is nearest to its chair (or to the waiter's place), a body's width away from the furniture
  const T = LG_T3[ti]; if (!T) return [a, to]; const N = lgNav(), L = lgRing(T).filter(q => N.dist(...q) > .1).sort((p, q) => Math.hypot(p[0] - to[0], p[1] - to[1]) - Math.hypot(q[0] - to[0], q[1] - to[1]));
  for (const q of L) { const P = N.path(a, q); if (P) return P.concat([to]); } return [a, to];
}
const lgPaths = new Map();                              // v33: the ways from the door to each chair (found on the grid in lgdecor.js; kept until the layout changes)
function lgPath(i, s, out) {
  const k = i + ':' + s; let P = lgPaths.get(k);
  if (!P) { const [sx, sz] = lgSeat(i, s); P = lgWay(LG_IN, i, [sx, sz]); P = lgNav().round(LG_OUT.concat([LG_IN], P.length > 24 ? P.slice(12) : P.slice(-1))); lgPaths.set(k, P); }
  return out ? P.slice().reverse() : P;
}
function syncDiners(p) {
  const T = (p.lg && p.lg.tables) || [], want = new Map(); T.forEach((x, i) => { if (x) want.set(x.id, [x, i]); });
  for (const [id, d] of diners) if (!want.has(id)) { if (d.ph === 'leave' && LGM && !reduce()) { d.gone = true; continue; } d.ps.forEach(drop); diners.delete(id); }      // v46.1: their table is free already, but they walk on to the door (they used to vanish on the way)
  const now = performance.now();
  for (const [id, [x, i]] of want) {
    if (!LG_T3[i] || !(G.lgTabs && G.lgTabs[i])) continue;       // v46.1: a table that is not drawn yet (the lounge has just grown): the next drawing brings them
    let d = diners.get(id);
    if (!d) { d = { ps: [], ms: [], ti: i, ph: x.st === 'in' ? 'walk' : 'sit', t0: now }; for (let k = 0; k < x.n; k++) { const o = person(dinerLook(x, k)); scene.add(o); d.ps.push(o); } diners.set(id, d);
      if (d.ph === 'sit') d.ps.forEach((o, k) => lgSit(o, i, k)); }
    if (x.st === 'out' && d.ph !== 'leave') { d.ph = 'leave'; d.t0 = now; d.mad = x.mad; d.ms = []; }
    d.x = x; lgPlates(G.lgTabs[i], x);
  }
  diners.forEach(d => d.ps.forEach(o => { o.visible = LGM; }));
  syncLgStaff(p); syncScoot(p);
}
function lgSit(o, i, k) {
  const [x, z, ry] = lgSeat(i, k % LG_SEATS), U = o.userData; o.position.set(x, .48 - .52 * U.body.scale.y, z); o.rotation.y = ry;
  U.legs.forEach(l => l.rotation.x = -1.45); U.arms.forEach((a, n) => { a.rotation.x = -.95; a.rotation.z = (n ? 1 : -1) * .1; }); U.body.position.y = 0;
}
/* v30: the lounge helpers: the cook behind the counter (stirs while a dish is on), the waiter walks to a table and back */
const lgStaff3 = new Map(), LG_HOME = { w1: [1.45, -1.65, 0], c1: [-3.3, -2.72, 0] };
let LGW = null;
function syncLgStaff(p) {
  const want = new Set(); if (p.lg && p.lg.own && typeof LG_STAFF !== 'undefined') LG_STAFF.forEach(([id]) => { if (lgWorks(p, id)) want.add(id); });
  const tod = typeof todMateOn === 'function' && todMateOn(p), tk = tod ? JSON.stringify(lgStaffLook(p, 'w1')) : ''; if (tod) want.add('w1');      // v47: the little one's waiter
  for (const [id, o] of lgStaff3) if (!want.has(id) || (tod && o.userData.tk !== tk)) { drop(o); lgStaff3.delete(id); if (id === 'w1') LGW = null; }
  want.forEach(id => { let o = lgStaff3.get(id);
    if (!o) { const L = lgStaffLook(p, id); if (!L) return; o = person(L, { apron: id === 'c1' ? '#FFFFFF' : tod ? '#9B5DE5' : '#1F2937' }); o.userData.tk = tk; scene.add(o); lgStaff3.set(id, o); const H = LG_HOME[id]; o.position.set(H[0], 0, H[1]); o.rotation.y = H[2]; }
    o.visible = LGM; });
}
R3.lgW = i => { const tb = LG_T3[i], H = LG_HOME.w1; if (!tb || !lgStaff3.has('w1')) return;     // v33: the waiter finds the way round the tables too
  const d = Math.hypot(H[0] - tb[0], H[1] - tb[1]) || 1, P = lgWay([H[0], H[1]], i, [tb[0] + (H[0] - tb[0]) / d * .95, tb[1] + (H[1] - tb[1]) / d * .95]); P.pop();
  LGW = { i, t0: performance.now(), P }; kick(); };
/* v47: a little one's waiter brings the dish the child tapped (J.dish), or wipes a table (J.wipe); J.cb is called at the table */
const LGQ = [];
R3.lgMate = J => {
  if (reduce() || !R3.on || !LGM || !lgStaff3.has('w1') || !LG_T3[J.i] || S.lgArr || LGQ.length >= 6) return false;
  LGQ.push(J); kick(); return true;
};
R3.lgMateStop = key => { for (let i = LGQ.length - 1; i >= 0; i--) if (LGQ[i].key === key) LGQ.splice(i, 1); if (LGW && LGW.J && LGW.J.key === key) LGW.J.done = 1; };
R3.lgMateState = () => { const o = lgStaff3.get('w1'); return { on: !!o, vis: !!o && o.visible, q: LGQ.length, i: LGW ? LGW.i : -1, dish: !!(o && o.userData.tray && o.userData.tray.visible), x: o ? +o.position.x.toFixed(2) : null, z: o ? +o.position.z.toFixed(2) : null }; };
function lgTray(o, id) {                                  // the plate with the dish in the waiter's hands
  const U = o.userData; if ((U.trayK || '') !== id) { U.trayK = id; if (U.tray) { drop(U.tray); U.tray = null; } if (id) { const g = U.tray = part(grp(0, .82, .46, U.body)); add(CYL(.24, .19, .03, 20), M('#FFFFFF'), 0, 0, 0, g); const q = grp(0, .02, 0, g); q.scale.setScalar(1.35); if (!LOOK.dish(q, id, 0, 0, 0, .4)) { const e = plane(.26, .26, tex(96, 96, (c, w, h) => { c.font = '76px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText((lgDish(id) || ['', '🍽️'])[1], w / 2, h / 2 + 4); }), q); own(e.material); e.position.y = .16; } } }
  if (id) U.arms.forEach((a, i) => { a.rotation.x = -1.2; a.rotation.z = (i ? 1 : -1) * .04; });
}
function walkPose(o) { const U = o.userData; U.legs.forEach(l => { l.rotation.x = 0; }); U.arms.forEach((a, n) => { a.rotation.x = 0; a.rotation.z = (n ? 1 : -1) * .12; }); U.body.position.y = 0; }      // v51: the steps come from the real speed (kawaii.js)
function animLgStaff(now, T) {
  const C = lgStaff3.get('c1'); if (C) { const U = C.userData, on = S.cur && S.cur.lg && S.cur.lg.ck; U.arms.forEach((a, n) => { a.rotation.x = on ? -1.1 + Math.sin(T * 6 + n * Math.PI) * .3 : 0; a.rotation.z = (n ? 1 : -1) * .08; }); blink(U, T, 11); }
  const W = lgStaff3.get('w1'); if (!W) return; const U = W.userData, H = LG_HOME.w1;
  if (LGQ.length && (!LGW || (LGW.J && LGW.J.done))) { const J = LGQ.shift(), tb = LG_T3[J.i], at = [W.position.x, W.position.z], d = Math.hypot(at[0] - tb[0], at[1] - tb[1]) || 1, P = d > 1.3 ? lgWay(at, J.i, [tb[0] + (at[0] - tb[0]) / d * .95, tb[1] + (at[1] - tb[1]) / d * .95]) : [at, at]; if (P.length > 2) P.pop(); LGW = { i: J.i, t0: now, P, J }; }
  if (LGW && LGW.J && animLgMate(W, now, T)) return;
  if (!LGW) { W.position.set(H[0], 0, H[1]); W.rotation.y = H[2]; rest(W); blink(U, T, 13); return; }
  const len = plen(LGW.P), go = len / WALK, el = (now - LGW.t0) / 1000;
  if (el < go) { const [x, z, ry] = along(LGW.P, gait(el / go, go)); W.position.set(x, 0, z); W.rotation.y = ry; walkPose(W, T); }
  else if (el < go + 1.3) { const tb = LG_T3[LGW.i], e = LGW.P[LGW.P.length - 1]; W.position.set(e[0], 0, e[1]); W.rotation.y = Math.atan2(tb[0] - e[0], tb[1] - e[1]); rest(W); U.arms[1].rotation.x = -1.3; }
  else if (el < go * 2 + 1.3) { const [x, z, ry] = along(LGW.P.slice().reverse(), gait((el - go - 1.3) / go, go)); W.position.set(x, 0, z); W.rotation.y = ry; walkPose(W, T); }
  else { LGW = null; rest(W); W.position.set(H[0], 0, H[1]); W.rotation.y = H[2]; }
  blink(U, T, 13);
}
function animLgMate(W, now, T) {                          // false: the work is over and the waiter is home
  const J = LGW.J, U = W.userData, H = LG_HOME.w1, tb = LG_T3[LGW.i], sp = WALK * 1.5, go = Math.max(.2, plen(LGW.P) / sp), at = J.wipe ? 2.0 : .9, el = (now - LGW.t0) / 1000, dish = J.dish && !J.done ? J.dish : '';
  const fire = () => { if (!J.done) { J.done = 1; try { J.cb && J.cb(); } catch (e) { console.error(e); } } };
  if (!tb || S.lgArr) { fire(); LGW = null; lgTray(W, ''); return false; }
  if (J.done && !LGW.B) { const Q = lgWay([H[0], H[1]], LGW.i, [W.position.x, W.position.z]); Q.pop(); LGW.B = [now, [[W.position.x, W.position.z]].concat(Q.reverse())]; }
  if (!J.done) {
    if (el < go) { const [x, z, ry] = along(LGW.P, gait(el / go, go)); W.position.set(x, 0, z); if (plen(LGW.P) > .1) W.rotation.y = ry; walkPose(W, T); lgTray(W, dish); }
    else { const e = LGW.P[LGW.P.length - 1], k = (el - go) / at; W.position.set(e[0], 0, e[1]); W.rotation.y = Math.atan2(tb[0] - e[0], tb[1] - e[1]); rest(W); lgTray(W, dish); if (J.wipe) matePose(W, { act: 'scrub', low: 1 }, Math.min(1, k), T); if (k >= (J.wipe ? .9 : .6)) { fire(); lgTray(W, ''); } }
    blink(U, T, 13); return true;
  }
  const b = (now - LGW.B[0]) / 1000, back = Math.max(.2, plen(LGW.B[1]) / sp);
  if (U.sponge) U.sponge.visible = false; lgTray(W, '');
  if (b < 1.1) { matePose(W, { act: 'cheer' }, b / 1.1, T); return true; }
  if (b < 1.1 + back) { const [x, z, ry] = along(LGW.B[1], gait((b - 1.1) / back, back)); W.position.set(x, 0, z); W.rotation.y = ry; U.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * .12; }); walkPose(W, T); blink(U, T, 13); return true; }
  LGW = null; return false;
}
/* v49: the delivery scooter, its rider, the phone on the counter */
let SCO = null;
const scoot = () => SCO = SCO || makeScoot({ THREE, geo, grp, add, part, drop, M, RB, CYL, TOR, SPH, signPlane, person, personLook, along, gait, plen, WALK, walkPose, rest, blink, bagMesh, bake: g => bake(g), scene: () => scene });
function syncScoot(p) { if (!(p.lg && p.lg.own) || typeof dlOf !== 'function') { if (SCO) SCO.clear(); return; } const x = dlOf(p); if (!x && !SCO && !dlOn(p)) return; scoot().sync(x, LGM && !S.lgArr, reduce()); }
R3.dlState = () => SCO ? SCO.state() : { on: false };
function animDiners(now, T, dt) {
  if (!LGM) return;
  CROWD.length = 0; for (const d of diners.values()) d.ms.forEach((m, k) => { if (m.P && d.ps[k].visible) CROWD.push(m); }); { const W = lgStaff3.get('w1'); if (W && W.visible) CROWD.push({ id: 0, x: W.position.x, z: W.position.z, v: LGW ? 1 : 0, yaw: W.rotation.y }); }
  animLgStaff(now, T); LGD.on = false; if (S.cur && S.cur.lg) lgSignSync(S.cur);
  for (const [id, d] of diners) {
    const x = d.x;
    d.ps.forEach((o, k) => { const U = o.userData, delay = k * 700, el = (now - d.t0 - delay) / 1000;
      if (d.ph === 'sit' || (d.ph === 'walk' && d.done && d.done[k])) { lgSit(o, d.ti, k);
        if (x && x.st === 'eat') { U.arms[k % 2 ? 1 : 0].rotation.x = -1.2 + Math.sin(T * 5 + k) * .35; }
        if (U.head) U.head.rotation.y = Math.sin(T * .7 + k * 2) * .3; blink(U, T, k + 5); return; }
      if (el < 0) { o.visible = d.ph === 'leave'; if (d.ph === 'leave') lgSit(o, d.ti, k); else o.position.set(LG_OUT[0][0], 0, LG_OUT[0][1]); return; }
      let m = d.ms[k]; if (!m) { const P = lgPath(d.ti, k % LG_SEATS, d.ph === 'leave'); m = d.ms[k] = new Mover(lgNav(), P[0][0], P[0][1], d.ph === 'leave' ? o.rotation.y : Math.atan2(P[1][0] - P[0][0], P[1][1] - P[0][1])); m.end = 1; m.to = P[P.length - 1]; m.vmax = d.mad ? 2 : WALK; m.set(P); if (el > 1.5 && d.ph === 'walk') { m.s = Math.min(m.L, (el - .6) * WALK); } }
      o.visible = true; walkOn(m, dt);
      if (!m.P) { if (d.ph === 'walk') { (d.done = d.done || {})[k] = 1; lgSit(o, d.ti, k); } else { o.visible = false; (d.off = d.off || {})[k] = 1; } return; }
      o.position.set(m.x, 0, m.z); o.rotation.y = m.yaw; if (m.z < -1.9 && Math.abs(m.x - LG_IN[0]) < .95) LGD.on = true;
      rest(o); U.body.position.y = 0; if (U.head) U.head.rotation.y = d.mad ? Math.sin(T * 12) * .2 : 0; blink(U, T, k);
    });
    if (d.gone && d.off && Object.keys(d.off).length >= d.ps.length) { d.ps.forEach(drop); diners.delete(id); continue; }
    if (d.ph === 'walk' && d.done && Object.keys(d.done).length >= d.ps.length) d.ph = 'sit';
  }
  if (SCO && SCO.anim(now, T, -14, (LGG.terr ? LGG.tx1 : LGG.x1) + 4)) LGD.on = true;
  lgDoorTurn(T);
}
R3.lgBind = () => { if (!roomEl || !LGM) return; for (let i = anchors.length - 1; i >= 0; i--) if (!anchors[i].el.isConnected) anchors.splice(i, 1);
  roomEl.querySelectorAll('.lgtab').forEach(el => { const tb = G.lgTabs && G.lgTabs[+el.dataset.t]; if (tb) { el.classList.add('a3'); anchors.push({ el, o: tb, hw: 1.05, hh: .55, oy: .55, big: true }); } });
  roomEl.querySelectorAll('.lgfunb').forEach(el => { const o = (G.lgFl || []).find(q => q.userData.fun === 'fun_' + el.dataset.v && q.visible); if (o) { el.classList.add('a3'); anchors.push({ el, o, hw: .75, hh: .65, oy: .75 }); } });   // v36.3: tap the piano or the jukebox
  if (S.cur) syncDiners(S.cur);
  { const el = roomEl.querySelector('.dlb'), x = S.cur && dlOf(S.cur), o = el && x && SCO && (['bill', 'out'].includes(x.st) || (x.tod && x.st === 'come') ? SCO.rider() : SCO.desk()); if (o) { el.classList.add('a3'); anchors.push(o === SCO.desk() ? { el, o, hw: .5, hh: .3, oy: .2, big: false } : { el, o, hw: .45, hh: .95, oy: 1.05 }); } }      // v49: tap the phone or the rider
  if (typeof window.todLgBind === 'function') window.todLgBind(roomEl, el => { const o = lgStaff3.get('w1'); if (o) { el.classList.add('a3'); anchors.push({ el, o, hw: .4, hh: .9, oy: 1.0 }); } });      // v47: tap the waiter
  need = 2; kick(); };

/* ---------- v27: the running ads on a chalk sign by the door, the stars on a little board on the counter ---------- */
function buildSigns(p, L) {
  const g = grp(); G.adSign = null; G.starBoard = null; if (ROOM.edit) return g;          // not while the kid arranges the shop
  const act = adsOn(p) ? adsActive(p, gameDay(p)) : [];
  if (act.length) {
    const s = grp(LAY.x1 - .4, 0, -1.95, g); s.rotation.y = .5; G.adSign = s;
    [[-1, .3], [1, -.3]].forEach(([k, z]) => { const b = grp(0, 0, z * .5, s); b.rotation.x = k * .2; b.rotation.y = k < 0 ? 0 : Math.PI;
      add(RB(.92, 1.2, .05, .02), M('#8B5E34'), 0, .64, 0, b);
      const fc = plane(.82, 1.08, tex(240, 316, (q, W, H) => { q.fillStyle = '#1F3B2D'; q.fillRect(0, 0, W, H); q.textAlign = 'center'; q.textBaseline = 'middle';
        q.font = '96px ' + FONT; q.fillText('📣', W / 2, 78); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 4; q.setLineDash([10, 8]); q.beginPath(); q.moveTo(24, 146); q.lineTo(W - 24, 146); q.stroke(); q.setLineDash([]);
        const em = act.slice(0, 4).map(a => (adOf(a.id) || [0, '📣'])[1]), n = em.length, sz = n > 2 ? 64 : 84; q.font = sz + 'px ' + FONT;
        em.forEach((e, i) => { const c = n > 2 ? i % 2 : 0, r = n > 2 ? (i / 2) | 0 : i, cols = n > 2 ? 2 : 1, rows = Math.ceil(n / cols); q.fillText(e, cols > 1 ? W * (.3 + .4 * c) : W / 2, 160 + (H - 160) * (r + .5) / rows); }); }), b); own(fc.material); fc.position.set(0, .66, .03); });
  }
  if (adsOn(p) && rvCount(p) > 0) {
    const P = poseOf(L, 'counter'), [x, z] = LP(L, 'counter', .3, .12), b = grp(x, 1.23, z, g); b.rotation.y = P.ry; G.starBoard = b;
    const e = grp(0, 0, 0, b); e.rotation.x = -.22; add(RB(.84, .6, .04, .02), M('#8B5E34'), 0, .32, 0, e); add(RB(.05, .4, .05, .01), M('#8B5E34'), 0, .19, -.15, b);
    const r = round1(p.rr || 4), fc = plane(.76, .52, tex(280, 190, (q, W, H) => { q.fillStyle = '#FFFBEB'; q.fillRect(0, 0, W, H); q.textAlign = 'center'; q.textBaseline = 'middle';
      q.fillStyle = '#92400E'; fitText(q, t('rvBoard'), W - 20, 30); q.fillText(t('rvBoard'), W / 2, 28);
      q.fillStyle = '#1F2A44'; fitText(q, r.toFixed(1), 120, 64); q.fillText(r.toFixed(1), W / 2, 86);
      for (let i = 0; i < 5; i++) { const cx = W / 2 + (i - 2) * 44, f = Math.max(0, Math.min(1, r - i)); STAR(q, cx, 150, 19, '#E5E7EB'); if (f > 0) { q.save(); q.beginPath(); q.rect(cx - 20, 125, 40 * f, 50); q.clip(); STAR(q, cx, 150, 19, '#F59E0B'); q.restore(); } } }), e); own(fc.material); fc.position.set(0, .32, .025);
  }
  bake(g); return g;
}

/* ---------- v27: Sara (helper 1) at work. In the shop she fetches a box through the side door and fills the low shelf, or takes a parcel
   from the counter out to the warehouse; in the warehouse the truck comes: she unloads new supplies onto her trolley or loads the parcels. ---------- */
const SARA = { q: [], cur: null, door: 0 }, WT = { q: [], cur: null, beep: 0 };
const WALK = 1.5;                                        // metres a second
function legsB(start) {                                  // a little plan of walks and stops
  const B = { L: [], at: [start[0], start[1]], c: '' };
  B.go = P => { const Q = [B.at.slice()].concat(P), l = B.L[B.L.length - 1]; if (l && l.P && l.c === B.c) { l.P = l.P.concat(P); l.d = Math.max(.25, plen(l.P) / WALK); } else B.L.push({ P: Q, d: Math.max(.25, plen(Q) / WALK), c: B.c }); B.at = P[P.length - 1].slice(); return B; };
  B.stay = (d, ry, act, box, on) => { B.L.push({ s: [B.at[0], B.at[1], ry], d, c: B.c, act, box, on }); return B; };
  B.carry = c => { B.c = c; return B; };
  return B;
}
const legSum = L => L.reduce((a, l) => a + l.d, 0);
function carryBox(o, kind) {                             // the box in her arms (made once; red tape = a parcel for a customer)
  const U = o.userData; carryToy(o, kind && kind[0] === '#' ? kind : ''); if (kind && kind[0] === '#') kind = ''; if (!kind && !U.box) return;
  if (!U.box) { U.box = part(grp(0, .84, .42, U.body)); add(RB(.5, .34, .36, .04), M('#C8A06A'), 0, 0, 0, U.box); add(RB(.51, .05, .1, .01), M('#E9D8A6'), 0, .17, 0, U.box); U.tag = add(RB(.16, .11, .01, .01), M('#4D9BFF'), 0, 0, .185, U.box); }
  U.box.visible = !!kind; if (kind) U.tag.material = M(kind === 'ship' ? '#E63946' : '#4D9BFF');
}
function playLeg(o, leg, k, T) {
  const U = o.userData;
  if (leg.P) { const [x, z, ry] = along(leg.P, gait(k, leg.d)); o.position.set(x, 0, z); o.rotation.y = ry; }
  else { o.position.set(leg.s[0], 0, leg.s[1]); o.rotation.y = leg.s[2]; }
  let box = leg.c; if (leg.act === 'pick') box = k > .45 ? leg.box : ''; else if (leg.act === 'put') box = k < .55 ? leg.box : '';
  carryBox(o, box);
  if (leg.act === 'cheer' || leg.act === 'scrub') { matePose(o, leg, k, T); return; }
  const reach = leg.act ? Math.sin(Math.min(1, k) * Math.PI) : 0;
  U.legs.forEach(l => { l.rotation.x = 0; });
  U.arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (box ? .04 : .12); a.rotation.x = box ? -1.15 - reach * .35 : -reach * 1.1; });
  U.body.position.y = 0;
  if (U.head) { U.head.rotation.y = 0; U.head.rotation.x = leg.act ? .25 * reach : 0; }
  blink(U, T, 3);
}
function rest(o) {                                       // back to standing still
  const U = o.userData; carryBox(o, ''); U.legs.forEach(l => l.rotation.x = 0); U.arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * .12; }); if (U.head) U.head.rotation.x = 0;
}
/* ---------- v47: the little one's helper in the shop (todhelp.js says what to do): fetches the toy the child pointed at and gives it to the
   visitor, scrubs the fish tank, wipes paw prints; then a little cheer, and back behind the second till ---------- */
const MATE = { q: [], cur: null }, MWALK = 1.5;            // MWALK: how much faster than the others (little ones do not like to wait)
function carryToy(o, kind) {                              // '#3x2' = two of figurine 3 in the arms
  const U = o.userData; if ((U.toyK || '') === kind) return; U.toyK = kind; if (U.toy) { drop(U.toy); U.toy = null; } if (!kind) return;
  const [f, n] = kind.slice(1).split('x').map(Number), g = U.toy = part(grp(0, .8, .5, U.body)); for (let i = 0; i < n; i++) { const b = grp((i - (n - 1) / 2) * .34, 0, 0, g); b.scale.setScalar(n > 1 ? .7 : .95); FIG(b, { fig: f }); } bake(g);
}
function matePose(o, leg, k, T) {
  const U = o.userData, up = Math.min(1, k * 6, (1 - k) * 6); U.legs.forEach(l => l.rotation.x = 0); carryBox(o, '');
  if (leg.act === 'cheer') { U.arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * (.12 + up * (2.35 + Math.sin(T * 12) * .15)); }); U.body.position.y = Math.abs(Math.sin(k * Math.PI * 3)) * .12 * up; if (U.head) U.head.rotation.x = 0; }
  else { U.arms.forEach((a, i) => { a.rotation.x = -(leg.low ? .75 : 1.35) * up + Math.sin(T * 11 + i * 2) * .22 * up; a.rotation.z = Math.cos(T * 11 + i) * .22 * up; }); U.body.position.y = 0; if (U.head) U.head.rotation.x = (leg.low ? .4 : .12) * up;
    if (!U.sponge) { U.sponge = part(grp(0, -.52, .06, U.arms[1])); add(RB(.2, .11, .15, .03), M('#FFD23F'), 0, 0, 0, U.sponge); add(RB(.2, .04, .15, .015), M('#3DDC84'), 0, .07, 0, U.sponge); } }
  if (U.sponge) U.sponge.visible = leg.act === 'scrub';
  blink(U, T, 3);
}
function mateHome(L) {
  if (L.lay.counter2) { const [x, z] = LP(L, 'counter2', 0, -.75); return { x, z, ry: poseOf(L, 'counter2').ry, q: freeAt(...LP(L, 'counter2', 0, -.95)) }; }
  const [x, z] = freeAt(...LP(L, 'shelf', 1.9, .85)); return { x, z, ry: poseOf(L, 'shelf').ry + .4, q: [x, z] };
}
function matePark(o) { const H = o.userData.home; if (!H) return; o.position.set(H.x, 0, H.z); o.rotation.y = H.ry; rest(o); if (o.userData.sponge) o.userData.sponge.visible = false; }
const cutPath = (P, d) => { P = P.slice(); while (P.length > 1 && d > 0) { const a = P[P.length - 2], b = P[P.length - 1], s = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= d) { P.pop(); d -= s; } else { P[P.length - 1] = [b[0] + (a[0] - b[0]) * d / s, b[1] + (a[1] - b[1]) * d / s]; d = 0; } } return P; };
function matePlan(J, o) {
  const H = o.userData.home, L = layout(S.cur), far = Math.hypot(o.position.x - H.x, o.position.z - H.z) > .3, B = legsB([o.position.x, o.position.z]); if (!far) B.go([H.q]);
  const walk = (to, cut) => { const P = cutPath(route(B.at, to).slice(1), cut || 0); if (P.length) B.go(P); }, look = (x, z) => Math.atan2(x - B.at[0], z - B.at[1]);
  if (J.kind === 'give') {
    const s = ((G._prod && G._prod.userData.slots) || []).find(q => q[0] === J.pid), w = [...people.keys()].find(q => q.c.id === J.cid); if (!s || !w) return null;
    const v = new THREE.Vector3(); s[1].getWorldPosition(v); walk(freeAt(v.x, v.z)); const it = '#' + J.fig + 'x' + (J.n || 1);
    B.stay(.7, look(v.x, v.z), 'pick', it); B.carry(it); const [qp] = queueSpot(w.k); walk(qp, .85); B.carry(''); B.stay(.9, look(qp[0], qp[1]), 'put', it); B.L[B.L.length - 1].fire = .5;
  } else {
    const at = J.kind === 'aqua' ? L.lay.aqua && [poseOf(L, 'aqua').x, poseOf(L, 'aqua').z] : [J.x, J.z]; if (!at) return null;
    walk(freeAt(...(J.kind === 'aqua' ? LP(L, 'aqua', 0, 1.0) : at)), J.kind === 'aqua' ? 0 : .5); B.stay(J.kind === 'aqua' ? 2.6 : 1.9, look(at[0], at[1]), 'scrub'); const l = B.L[B.L.length - 1]; l.fire = .9; l.low = J.kind !== 'aqua';
  }
  B.stay(1.1, 0, 'cheer'); walk(H.q); if (Math.hypot(H.q[0] - H.x, H.q[1] - H.z) > .05) B.go([[H.x, H.z]]); B.stay(.01, H.ry);
  B.L.forEach(l => { if (l.P) l.d /= MWALK; }); return B.L;
}
const mateFire = J => { if (J && !J.done) { J.done = 1; try { J.cb && J.cb(); } catch (e) { console.error(e); } } };
R3.mate = J => {                                          // true: the helper goes; J.cb is called once when the work is done
  if (reduce() || !R3.on || !helpers.has('tm') || WHM || LGM || ROOM.edit || ED.on || MATE.q.length >= 4) return false;
  MATE.q.push(J); kick(); return true;
};
R3.mateStop = key => { MATE.q = MATE.q.filter(J => J.key !== key); const C = MATE.cur; if (C && C.J.key === key && !C.J.done) { C.J.done = 1; C.back = 1; } };      // the child was faster: the helper walks home
R3.mateState = () => { const o = helpers.get('tm'); return { on: !!o, vis: !!o && o.visible, q: MATE.q.length, cur: MATE.cur && MATE.cur.J.kind, toy: (o && o.userData.toyK) || '', x: o ? +o.position.x.toFixed(2) : null, z: o ? +o.position.z.toFixed(2) : null, home: o && o.userData.home ? [o.userData.home.x, o.userData.home.z] : null }; };
function animMate(now, T) {
  const o = helpers.get('tm');
  if (!o || WHM || LGM || ROOM.edit || ED.on) { if (MATE.cur) { mateFire(MATE.cur.J); MATE.cur = null; if (o) matePark(o); } MATE.q.splice(0).forEach(mateFire); return; }      // the shop is not on the screen: the work is simply done
  if (MATE.cur && MATE.cur.back) { MATE.cur = null; rest(o); const J = { kind: 'home', done: 1 }, H = o.userData.home, B = legsB([o.position.x, o.position.z]), P = route(B.at, H.q).slice(1); if (P.length) B.go(P); B.go([[H.x, H.z]]); B.stay(.01, H.ry); B.L.forEach(l => { if (l.P) l.d /= MWALK; }); if (!MATE.q.length) MATE.cur = { J, L: B.L, t0: now }; if (o.userData.sponge) o.userData.sponge.visible = false; }
  if (MATE.q.length && (!MATE.cur || MATE.cur.J.done)) {      // a new wish does not wait until the helper is home again
    const J = MATE.q.shift(), L = matePlan(J, o); if (!L) mateFire(J); else MATE.cur = { J, L, t0: now }; if (o.userData.sponge) o.userData.sponge.visible = false;
  }
  const C = MATE.cur; if (!C) return; let t = (now - C.t0) / 1000, a = 0;
  for (const l of C.L) { if (l.fire && t >= a + l.d * l.fire) mateFire(C.J); a += l.d; }
  const r = runLegs(C, t); if (!r) { mateFire(C.J); MATE.cur = null; matePark(o); return; }
  playLeg(o, r[0], r[1], T); o.visible = true;
  if (r[0].act === 'scrub' && C.J.fx && now > (C.fxT || 0)) { C.fxT = now + 420; C.J.fx(); }
}
R3.mateBusy = () => !!MATE.cur;
const runLegs = (C, t) => { let a = 0; for (const l of C.L) { if (t < a + l.d) return [l, (t - a) / l.d]; a += l.d; } return null; };
const freeAt = (x, z) => { const q = nav().near(x, z, .3); if (q) return q; const [i, j] = nearFree(...cell(x, z)); return [GX0 + (i + .5) * GS, GZ0 + (j + .5) * GS]; };
const WH_T = [2.75, -2.25], WH_S = [-2.45, -.55], WH_H = [.9, 1.45];        // in the warehouse: at the lorry door, by the parcels, by the trolley
function saraPlan(kind, o, J) {                          // v52: she really walks: through the swing doors and the corridor to the warehouse and back
  const H = o.userData.home; if (!H || !S.cur) return null;
  const L = layout(S.cur), B = legsB([o.position.x, o.position.z]), walk = to => { const P = routeW(B.at, to).slice(1); if (P.length && Math.hypot(to[0] - B.at[0], to[1] - B.at[1]) > .05) B.go(P); }, inW = q => walk(W2(...q)), P = poseOf(L, 'shelf');
  const box = () => { const n = WT.vn = (WT.vn || 0) + 1, rk = []; for (let i = 1; i < Math.min(4, G.whRacks || 0); i++) rk.push(i);      // from a rack or from a pallet
    if (rk.length && n % 2) { const [x, z] = RACK_AT(rk[n % rk.length]); inW([x, z + .78]); B.stay(1.0, Math.PI, 'pick', 'fill'); } else { const Q = G.whPal || []; inW([-2.45, Q.length ? Q[n % Q.length] : -.55]); B.stay(1.0, Math.PI / 2, 'pick', 'fill'); } B.carry('fill'); };
  if (kind === 'tidy') {                                 // v34: between jobs she brings a box from the warehouse and tidies the wall shelf
    box(); walk(freeAt(...LP(L, 'shelf', -.9, .85))); B.carry(''); B.stay(1.8, P.ry + Math.PI, 'put', 'fill');
  } else if (kind === 'fill') {
    const s = J && J.pid && ((G._prod && G._prod.userData.slots) || []).find(q => q[0] === J.pid), v = s && s[1].getWorldPosition(new THREE.Vector3());      // v48: to the very shelf that runs low
    if (J) { walk([COR.x0 + 1.1, 3.55]); B.stay(.7, -Math.PI / 2, 'pick', 'fill'); B.carry('fill'); } else box();                                             // customers wait: from the boxes that stand ready in the corridor
    const [sp, face] = v ? [freeAt(v.x, v.z), 0] : [freeAt(...LP(L, 'side', 1.05, 0)), poseOf(L, 'side').ry - Math.PI / 2];
    walk(sp); B.carry(''); B.stay(1.6, v ? Math.atan2(v.x - B.at[0], v.z - B.at[1]) : face, 'put', 'fill'); B.L[B.L.length - 1].fire = .6;
  } else if (kind === 'ship') {
    walk(freeAt(...LP(L, 'counter', -1.0, 1.15))); B.stay(1.3, poseOf(L, 'counter').ry + Math.PI, 'pick', 'ship'); B.carry('ship'); inW(WH_S); B.carry(''); B.stay(1.0, Math.PI / 2, 'put', 'ship');
  }
  walk([H[0], H[1]]); B.stay(.01, H[2]); return B.L;
}
/* the lorry comes: she waits by the door, then unloads new supplies onto her trolley, or loads the parcels */
function lorryPlan(kind, o) {
  const H = o.userData.home, B = legsB([o.position.x, o.position.z]), go = q => { const P = routeW(B.at, W2(...q)).slice(1); if (P.length) B.go(P); }, HW = W2(...WH_H), tb = W2(.55, 2.0), toTb = Math.atan2(tb[0] - HW[0], tb[1] - HW[1]);
  go(kind === 'load' ? WH_S : WH_H); const d0 = legSum(B.L); B.stay(Math.max(.1, 5 - d0), kind === 'load' ? Math.PI / 2 : toTb); const c = legSum(B.L);
  if (kind === 'unload') for (let i = 0; i < 2; i++) { go(WH_T); B.stay(.8, Math.PI, 'pick', 'fill'); B.carry('fill'); go(WH_H); B.carry(''); B.stay(.7, toTb, 'put', 'fill', 'tb' + i); }
  else { B.stay(.8, Math.PI / 2, 'pick', 'ship'); B.carry('ship'); go(WH_T); B.carry(''); B.stay(.8, Math.PI, 'put', 'ship', 'pc'); }
  const d = legSum(B.L); const P = routeW(B.at, [H[0], H[1]]).slice(1); B.go(P); B.stay(.01, H[2]); return { L: B.L, c, d };
}
/* 'fill' or 'ship'; v48: J = { pid, rate, cb }: which product, how fast she walks, what happens when she is at the shelf. true = she will do it */
R3.sara = (kind, J) => {
  if (reduce() || SARA.q.length >= 3 || (J && (!R3.on || !helpers.has('h1')))) return false;
  if (J && SARA.cur && SARA.cur.kind === 'tidy') SARA.cut = 1;      // real work first: she turns round where she is
  SARA.q.push(J ? Object.assign({ kind }, J) : kind); kick(); return true;
};
const saraFire = C => { if (C && C.J && !C.fired) { C.fired = 1; try { C.J.cb && C.J.cb(); } catch (e) { console.error(e); } } };
const crewAdam = { on: false }; R3.adamWork = on => { crewAdam.on = !!on; if (on) kick(); };
function animAdam(T) { const o = helpers.get('h2'); if (!o || !o.visible) return; const U = o.userData; if (crewAdam.on) { U.arms.forEach((a, i) => { a.rotation.x = -.95 + Math.sin(T * 11 + i * 2) * .16; a.rotation.z = (i ? 1 : -1) * -.12; }); U.head.rotation.x = .16; U.busy = 1; } else if (U.busy) { U.busy = 0; rest(o); U.head.rotation.x = 0; } blink(U, T, 5); }
function animSara(now, T, dt) {
  const o = helpers.get('h1'), can = o && !LGM && !ROOM.edit && !ED.on && o.userData.home;
  if (WHM && WT.q.length && !WT.cur && SARA.cur && ['tidy', 'load', 'unload'].includes(SARA.cur.kind)) SARA.cut = 1;      // the next lorry: she comes from where she is
  if (SARA.cut) { SARA.cut = 0; if (SARA.cur && !SARA.cur.J) { SARA.cur = null; if (o) rest(o); } }
  if (!SARA.cur && !SARA.q.length && can && !reduce()) {   // v34: she is never just standing: every half minute or so she goes for a box (sooner while the kid is in the warehouse)
    if (WHM && WT.q.length) { const kind = WT.q.shift(), Q = lorryPlan(kind, o); SARA.cur = { kind, L: Q.L, rate: 1, t0: now }; WT.cur = { kind, t0: now, c: Q.c, d: Q.d, done: {} }; }
    else if (WHM) { if (now > (WT.next || (WT.next = now + 1200))) { SARA.q.push('tidy'); WT.next = now + 4000 + Math.random() * 5000; } }
    else if (!SARA.next) SARA.next = now + 9000; else if (now > SARA.next) { SARA.q.push('tidy'); SARA.next = now + 22000 + Math.random() * 16000; }
  }
  if (!WHM) WT.next = 0;
  if (!SARA.cur && SARA.q.length && can) { const q = SARA.q.shift(), J = q.kind ? q : null, kind = J ? J.kind : q, L = saraPlan(kind, o, J); if (L) SARA.cur = { kind, L, J, rate: (J && J.rate) || 1, t0: now }; else saraFire({ J }); }
  if (SARA.cur) {
    const C = SARA.cur, ct = (now - C.t0) / 1000 * (C.rate || 1), r = o && runLegs(C, ct);
    if (C.J) { let a = 0; for (const l of C.L) { if (l.fire && ct >= a + l.d * l.fire) saraFire(C); a += l.d; } }
    if (!o || !r) { saraFire(C); SARA.cur = null; SARA.next = Math.max(SARA.next || 0, now + 15000); if (WHM) WT.next = now + 4000 + Math.random() * 5000; if (o) { rest(o); const H = o.userData.home; if (H) { o.position.set(H[0], 0, H[1]); o.rotation.y = H[2]; } } }
    else { playLeg(o, r[0], r[1], T); o.visible = !LGM; const on = r[0].on, W = WT.cur; if (on && r[1] > .55 && W && !W.done[on]) { W.done[on] = 1; if (on === 'pc') G.whTruck.userData.pc.visible = true; else if (G.whTrolley) { const x = G.whTrolley.children[+on.slice(2)]; if (x) x.visible = true; } } }
  }
  const D = (G._join && G._join.userData.D) || []; D.forEach((d, i) => { if (!d) return; const x = i ? WHX + 4.12 : -4.3, z = i ? DW : DZ, by = !!o && o.visible && Math.hypot(o.position.x - x, o.position.z - z) < 1.05; d.open(by, o && o.position.x > x ? 1 : -1, dt); });
  SARA.door = D[0] ? Math.min(1, Math.abs(D[0].a) / 1.35) : 0;
}

/* the truck: its back comes to the opening of the warehouse */
function truck3(g, eve) {
  const T = part(grp(2.75, 0, -9.5, g)); T.visible = false;            // the origin is the middle of its back, on the ground
  if (kit('Truck', T)) [[-.55, .75, -.4], [0, .75, -.45], [.55, .75, -.4], [-.3, 1.12, -.45], [-.6, .75, -.95]].forEach(([x, y, z], i) => kit(i % 2 ? 'CartonB' : 'Carton', T, { x, y, z })); else {
  add(RB(2.0, .3, 4.7, .05), M('#1F2937'), 0, .5, -2.35, T);
  add(RB(2.2, 2.1, 3.0, .08), M('#F8FAFC'), 0, 1.72, -1.55, T); add(RB(2.22, .26, 3.02, .02), M('#F97316'), 0, 1.3, -1.55, T);
  add(RB(2.1, 1.55, 1.45, .22), M('#2563EB'), 0, 1.3, -3.8, T); add(RB(1.9, .55, .05, .05), M('#93C5FD'), 0, 1.7, -4.52, T);
  [-.6, -2.45, -3.85].forEach(z => [-1, 1].forEach(sx => { add(CYL(.42, .42, .3, 14), M('#111827'), sx * 1.0, .42, z, T).rotation.z = Math.PI / 2; }));
  add(RB(1.96, 1.9, .03, .02), M('#7A6650'), 0, 1.7, -.04, T); add(RB(1.6, .05, .05, .01), GLOW('#FFF3C4'), 0, 2.58, -.08, T);   // inside the box, with its little light
  [[-.55, .85], [0, .85], [.5, .85], [-.3, 1.25], [.3, 1.25]].forEach(([x, y]) => add(RB(.4, .36, .3, .04), M('#C8A06A'), x, y, -.18, T));
    [[-1.08, 1.7, .1, 2.1], [1.08, 1.7, .1, 2.1], [0, 2.74, 2.26, .12], [0, .62, 2.26, .14]].forEach(([x, y, w, h]) => add(RB(w, h, .12, .03), M('#CBD5E1'), x, y, 0, T));
  add(RB(2.2, .18, .28, .04), M('#111827'), 0, .5, .08, T); }                                         // the bumper
  const pc = part(grp(.55, 1.25, -.18, T)); pc.visible = false; if (!kit('Carton', pc, { y: -.17 })) { add(RB(.4, .34, .3, .04), M('#C8A06A'), 0, 0, 0, pc); add(RB(.14, .1, .01, .01), M('#E63946'), 0, 0, .155, pc); }
  const sh = part(grp(0, 2.68, .03, T)); add(RB(2.06, 1.98, .04, .02), M('#E2E8F0'), 0, -.99, 0, sh); for (let i = 0; i < 6; i++) add(RB(2.0, .03, .02, .01), M('#94A3B8'), 0, -.2 - i * .32, .03, sh);
  const lit = c => eve ? GLOW(c) : M(c);
  [-1, 1].forEach(sx => { add(RB(.22, .14, .05, .02), lit('#EF4444'), sx * .9, .85, .09, T); add(RB(.12, .1, .05, .02), lit('#FDE68A'), sx * .62, .85, .09, T); add(SPH(.08, 10, 8), lit('#F59E0B'), sx * .85, 2.86, -.25, T); });
  T.userData.sh = sh; T.userData.pc = pc; return T;
}
R3.whEv = kind => { if (reduce() || WT.q.length >= 3) return; WT.q.push(kind); kick(); };          // 'unload' (supplies came) or 'load' (a parcel goes out)
function animWh(now, T) {                                // the lorry at the loading door: it stands there while the kid is in the shop, and comes and goes while the kid is in the warehouse
  const tr = G.whTruck, C = WT.cur; if (!tr || !G.whRoll) return;
  if (!C) { tr.visible = !WHM; tr.position.z = -3.5; tr.userData.sh.scale.y = 1; G.whRoll.scale.y = 1; return; }
  const t = (now - C.t0) / 1000, a = 1.2, b = a + 3.2, c = C.c, d = C.d, e = d + .6, f = e + 3.0, g2 = f + 1.2, ease = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
  if (t > g2) { WT.cur = null; WT.next = now + 4000; tr.userData.pc.visible = false; if (G.whTrolley) G.whTrolley.children.forEach(x => x.visible = false); return; }
  G.whRoll.scale.y = 1 - .94 * (t < a ? ease(t / a) : t < f ? 1 : 1 - ease(cl((t - f) / 1.2)));
  const zr = -3.05, far = -5.6; tr.visible = t > a * .5 && t < f + 1;
  tr.position.z = t < b ? far + (zr - far) * ease(cl((t - a) / (b - a))) : t < e ? zr : zr + (far - zr) * ease(cl((t - e) / (f - e)));
  tr.userData.sh.scale.y = t < c - .6 ? 1 : t < c ? 1 - .94 * (t - c + .6) / .6 : t < d ? .06 : t < e ? .06 + .94 * (t - d) / .6 : 1;
  if (t > a && t < b && WHM && WT.beep < now && typeof sfx !== 'undefined' && sfx.backup) { sfx.backup(); WT.beep = now + 650; }
}
R3.saraState = () => { const o = helpers.get('h1'), D = (G._join && G._join.userData.D) || [], x = o ? o.position.x : 0, in2 = !!o && o.visible && x < WHX + 4.1; return { q: SARA.q.map(q => q.kind || q), cur: SARA.cur && SARA.cur.kind, door: +SARA.door.toFixed(2), leaf: D[0] ? +D[0].a.toFixed(2) : null, leaf2: D[1] ? +D[1].a.toFixed(2) : null, vis: !!o && o.visible, box: !!(o && o.userData.box && o.userData.box.visible), x: o ? +x.toFixed(2) : null, z: o ? +o.position.z.toFixed(2) : null,
  wq: WT.q.slice(), wcur: WT.cur && WT.cur.kind, truck: !!(G.whTruck && G.whTruck.visible), tz: G.whTruck ? +G.whTruck.position.z.toFixed(2) : null, roll: G.whRoll ? +G.whRoll.scale.y.toFixed(2) : null, pc: !!(G.whTruck && G.whTruck.userData.pc.visible), tb: G.whTrolley ? G.whTrolley.children.filter(x => x.visible).length : 0,
  in: in2, wx: in2 ? +(WHX - x).toFixed(2) : null, wz: in2 ? +(o.position.z - WHZ).toFixed(2) : null, clear: o ? +navW().dist(x, o.position.z).toFixed(2) : null, ad: !!G.adSign, stars: !!G.starBoard }; };   // for the tests
R3.queueSpot = k => queueSpot(k);

/* ---------- the keeper, customers, VIP and pets (kept between renders) ---------- */
let keeper = null, keeperKey = '';
const people = new Map();                              // walker -> { o, path }
const pets = new Map();                                // key -> { o, el, at, path, t0, dur, wait, nap, id }
function mascotTex(id) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const img = new Image(); img.onload = () => { g.drawImage(img, 10, 10, 76, 76); t.needsUpdate = true; kick(); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(mas(id, 96).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  return t;
}
function syncKeeper(p, cs) {
  const k = [p.mascot, cs.a1, R3.light, JSON.stringify(p.keeper || null)].join('|'); if (k === keeperKey && keeper) return;
  drop(keeper); keeperKey = k;
  const K = keeperLook(p, col(cs.a1 || '#F08A7A'));        // the kid's look; with the shop uniform: shop cap (mascot badge) and apron
  const pose = K.look.pose; K.look.pose = 'stand';            // v22: the chosen pose is the keeper's greeting, played now and then
  keeper = person(K.look, Object.assign({ badge: K.look.hat === 'cap' ? mascotTex(p.mascot) : null }, K.opt)); keeper.userData.pose = pose;
  keeper.scale.setScalar(1.05); keeper.userData.lk = 'counter'; scene.add(keeper);
}

/* ---------- sync the scene with the profile; only what changed is rebuilt ---------- */
function sig(o) { return JSON.stringify(o); }
let useZ = 0;                                            // how far to the front the shop's floor is in use
let CSS0 = null; const FOGL = new THREE.Fog('#F0DDB8', 30, 125), FOGD = new THREE.Fog('#C9DBE8', 38, 120), FOGE = new THREE.Fog('#2A2C52', 38, 130);
function sync() {
  const p = S.cur; if (!p || !roomEl) return;
  const cs0 = getComputedStyle(roomEl), cs = {}; ['--a1', '--wall', '--wall2', '--floor', '--floor2', '--door', '--w1', '--w2', '--w3', '--w4'].forEach(k => cs[k.slice(2)] = cs0.getPropertyValue(k).trim());
  const eve = isEve(), r = p.room;
  WHM = roomEl.dataset.mode === 'wh'; LGM = roomEl.dataset.mode === 'lounge';
  const SHOP = ['shell', 'furn', 'extra', 'banner', 'prod', 'decor', 'signs'];
  SHOP.concat('wh', 'join', 'block', 'face').forEach(k => { if (G['_' + k]) G['_' + k].visible = !LGM; }); if (WHM && CSS0) Object.assign(cs, CSS0); else if (!LGM) CSS0 = Object.assign({}, cs); if (G.vip) G.vip.visible = !LGM;      // the warehouse's page has no shop colours of its own
  if (G._lgc) G._lgc.visible = LGM; if (G._lg) G._lg.visible = LGM; if (G._lgb) G._lgb.visible = LGM; diners.forEach(d => d.ps.forEach(o => { o.visible = LGM; })); lgStaff3.forEach(o => { o.visible = LGM; });
  if (PARTY3 && !LGM) PARTY3.sync(null); if (!LGM) RVW.k = '';
  if (WHM || LGM) ST.on = false; if (G._street) G._street.visible = false; ST.ps.forEach(q => { q.o.visible = false; });
  if (LGM) {                                            // v28: the lounge
    const lq = p.lg ? (lgDec(p), LGG) : lgGeo(null), lm = p.lg && typeof lgMeal === 'function' ? lgMeal(Math.min(p.lg.t || 0, LG_DAY - 1)) : null, eve = LGE = isEve() || !!(lm && lm.id === 'dinner'); LGB.x1 = lq.terr ? lq.tx1 : lq.x1;                 // v30: the camera takes in the terrace (v35: and the bigger lounge); v29: dinner is in the evening light
    cam.far = 190; scene.fog = eve ? FOGE : FOGL; if (RL) RL.gold(!eve); const lc = sig([!!RL, eve, LGB.x1, S.lang, R3.light, p.lg && p.lg.own, p.lg && p.lg.day]);
    if (built.lgc !== lc || !G._lgc) { if (G._lgc) G._lgc.userData.live.free(); drop(G._lgc); G._lgc = buildLgCity(eve); G._lgc.userData.pk = 'lgc'; scene.add(G._lgc); built.lgc = lc; RN.shadowMap.needsUpdate = true; }
    const ls = sig([window.TOD_ART && TOD_ART.id, p.lg && p.lg.own, p.lg && p.lg.terr, p.lg && p.lg.sz, isEve(), S.lang, R3.light, p.lg && lgDec(p), typeof lgPartyOn === 'function' && p.lg && lgPartyOn(p) && [lgPartyTabs(), lgPartyTabs().map(i => !!p.lg.tables[i])], evtTheme(p)]);           // v33: and its decor
    if (built.lg !== ls || !G._lg) { drop(G._lg); diners.forEach(d => d.ps.forEach(drop)); diners.clear(); G._lg = buildLounge(p); G._lg.userData.pk = 'lg'; scene.add(G._lg); built.lg = ls; RN.shadowMap.needsUpdate = true; R3.lastChanged = ['lg']; }
    const bs = sig([lm && lm.id, p.lg && p.lg.menu, S.lang, curCode(), document.dir]);
    if (built.lgb !== bs || !G._lgb) { drop(G._lgb); G._lgb = buildLgBoard(p); scene.add(G._lgb); built.lgb = bs; }
    G._lg.visible = true; G._lgb.visible = true; scene.background = bgNow();
    lightUp(eve ? 'dinner' : RL && RVW.k === 'road' ? 'street' : 'day', eve ? 10 : 3, 9);
    syncKeeper(p, cs); keeper.position.set(-2.0, 0, -2.72); keeper.rotation.y = 0; keeper.visible = true;
    for (const [, q] of pets) q.o.visible = false; helpers.forEach(o => { o.visible = false; });
    syncDiners(p); syncWalkBy(p, true); syncParty(p);
    PLB = [hemi.intensity, sun.intensity, lampL.intensity];
    return true;
  }
  const L = layout(p), SH = shelves(); useZ = Math.min(LAY.z1, Math.max(LAY.x1 - 1, ...Object.keys(L.lay).map(k => { const b = layBox(L.items[k], L.lay[k]); return b ? b[3] + .3 : 0; })));
  const F = glassOn(p), dc = col(cs.door || '#14B8A6'), parts = {
    wh: sig([p.wh, cs.door, eve, staffOn(p), whUsed(p), whCap(p), tierIx(p), (p.inbox || []).length, S.products.map(x => x.id), helperWorks(p, 'h1'), S.lang, R3.light]),      // v52: always there, next door
    join: sig([LAY.x1, staffOn(p), dc, eve, R3.light, S.lang]), block: sig([LAY.x1, eve, R3.light]),
    shell: sig([cs.wall, cs.wall2, cs.floor, cs.floor2, r.wall, r.floor, eve, p.skin, R3.light, LAY.size, r.dado, shopTheme(p) && [r.th, themeCorners(p)], glassOn(p) && glassOn(p).fr, r.dado === 'wood' && [cs.w2, cs.w3], feat(p, 'room'), staffOn(p), S.lang, staffOn(p) && cs.door]),
    furn: sig([!!glassOn(p), cs.w1, cs.w2, cs.w3, cs.w4, cs.door, eve, R3.light, L.lay.shelf, L.lay.side, L.lay.counter, evtTheme(p), feat(p, 'room'), dealCorner(p), p.eq.counter, p.eq2.counter, S.lang, ROOM.edit]),
    banner: sig([p.shopName, p.eq.sign, tierOf(p).id, tierIx(p), cs.a1]),
    extra: sig([furnOn(p).map(f => [f[0], L.lay[f[0]]]), cs.w1, cs.w2, cs.w3, cs.w4, R3.light, ROOM.edit, S.lang, p.eq.pet, p.eq2.pet]),
    prod: sig([[].concat(...Object.keys(SH).filter(k => k !== 's').map(k => SH[k].map(x => k))), furnOn(p).map(f => L.lay[f[0]]), [].concat(...Object.keys(SH).filter(k => k !== 's').map(k => SH[k])).map(x => [x.id, x.qty > 0, x.lib, x.fig, !!x.img, x.img && photoUrl(x), x.price, x.cat, typeof dealBadge === 'function' && dealBadge(x), money(x.price)]), R3.light, L.lay.shelf, L.lay.side, ROOM.edit]),
    signs: sig([adsOn(p) && adsActive(p, gameDay(p)).map(a => a.id), adsOn(p) && rvCount(p) > 0 && round1(p.rr || 4), S.lang, L.lay.counter, LAY.x1, R3.light, ROOM.edit]),
    decor: sig([window.TOD_ART && TOD_ART.id, wallLayout(p), p.eq, p.eq2, p.homes, r.items, r.rug, r.rugk, treeTheme(p), aquaDirty(p), cs.w3, feat(p, 'room'), R3.light, document.dir, Object.keys(L.lay).filter(k => !['shelf', 'side', 'counter'].includes(k)).map(k => [k, L.lay[k]]), ROOM.edit]),
  };
  if (RL) parts.face = sig([!!F, LAY.x1, F && F.aw && col(p.awn || cs.a1), eve]);
  if (ST.on && !glassOn(p)) ST.on = false;
  if (ST.on) parts.street = sig([frontOf(p), frontGoods(p).map(x => [x.id, x.cat, x.lib, x.fig, !!x.img, x.img && photoUrl(x)]), p.awn, cs.a1, cs.wall, p.shopName, eve, LAY.size, R3.light, Object.keys(L.lay).map(k => L.lay[k])]);
  const B = { wh: () => buildWh(p, cs), join: () => buildJoin(p, dc), block: () => RL ? RL.block({ RN, scene, x0: LAY.x0, x1: LAY.x1 + .1, eve }) : front3().block({ x1: LAY.x1, eve }), face: () => join().face({ x0: LAY.x0, x1: LAY.x1 + .1, aw: F && F.aw ? col(p.awn || cs.a1) : '' }), street: () => buildStreet(p, cs), shell: () => buildShell(p, cs), furn: () => buildFurniture(p, cs, L), extra: () => buildExtra(p, cs, L), banner: () => buildBanner(p, cs), prod: () => buildProducts(p, L), decor: () => buildDecor(p, cs, L), signs: () => buildSigns(p, L) };
  let changed = false; R3.lastChanged = [];
  for (const k in parts) if (built[k] !== parts[k]) { R3.lastChanged.push(k); if (G['_' + k] && G['_' + k].userData.live && G['_' + k].userData.live.free) G['_' + k].userData.live.free(); drop(G['_' + k]); G['_' + k] = B[k](); G['_' + k].userData.pk = k; scene.add(G['_' + k]); built[k] = parts[k]; changed = true; }
  scene.background = bgNow();
  const opn = p.open !== false && !ROOM.edit;                 // v18: the shop is closed while the kid arranges it
  G.doorSign.material.map = G._dsOpen === opn && G.doorSign.material.map ? G.doorSign.material.map : (G._dsOpen = opn, doorSignTex(opn)); G.doorSign.material.needsUpdate = true;
  lightUp(eve ? 'night' : ST.on && RL ? 'street' : 'day', eve ? 12 : 3, eve ? 9 : 7); cam.far = RL ? 170 : 80; scene.fog = RL ? eve ? FOGE : FOGD : null; if (RL) RL.gold(false);
  if (p.open === false && !WHM) { hemi.intensity *= .7; sun.intensity *= .6; if (probe) probe.intensity *= .7; }
  syncKeeper(p, cs); place(keeper, keeperAt(L)); keeper.visible = true;
  if (changed) { makeGrid(p); RN.shadowMap.needsUpdate = true; }
  G._join.userData.end.visible = !WHM; if (G._street) G._street.visible = ST.on; G._wh.children.forEach(c => { if (c !== G.whTruck && !c.isLight) c.visible = !ST.on; }); if (G.lamps) G.lamps.forEach(l => { l.visible = !ST.on; });
  syncPets(p); syncHelpers(p, L); syncWalkBy(p, false);
  return changed;
}
function syncPets(p) {
  const want = new Map(); floorThings(p).filter(f => !f.home && f.d.slot === 'pet').forEach(f => want.set(f.k, f));
  for (const [k, q] of pets) if (!want.has(k) || q.id !== want.get(k).d.id) { drop(q.o); pets.delete(k); }
  for (const [, q] of pets) { q.o.visible = !ROOM.edit && !LGM; if (ROOM.edit) q.path = null; }          // v18: pets wait outside while the kid arranges
  for (const [k, f] of want) { if (pets.has(k)) continue; const o = petModel(f.d.id); let st = p.room.pos[k] ? to3(p.room.pos[k]) : DEF3[k]; { const [i, j] = nearFree(...cell(st[0], st[1])); st = [GX0 + (i + .5) * GS, GZ0 + (j + .5) * GS]; } o.position.set(st[0], 0, st[1]); o.visible = !ROOM.edit; scene.add(o); pets.set(k, { o, id: f.d.id, path: null, wait: performance.now() + 800 + Math.random() * 2000, nap: false }); }
}

/* ---------- tap areas: room.js buttons sit on the 3D things ---------- */
function bindAnchors() {
  anchors.length = 0; if (!roomEl) return;
  const A = (el, o, hw, hh, oy, extra) => { if (el && o) { el.classList.add('a3'); anchors.push({ el, o, hw, hh, oy: oy || 0, ex: extra, big: hw > .7 }); } };
  const slots = (G._prod && G._prod.userData.slots) || [];
  roomEl.querySelectorAll('.rprod[data-id]').forEach(el => { const s = slots.find(q => q[0] === el.dataset.id); if (s) A(el, s[1], .3, .38, .3); const x = S.products.find(q => q.id === el.dataset.id); el.classList.toggle('low', !!x && x.qty > 0 && x.qty <= 2); });
  const an = (G._decor && G._decor.userData.anchors) || {};
  roomEl.querySelectorAll('.rdec').forEach(el => { const k = el.dataset.k;
    if (el.classList.contains('pet')) { const q = pets.get(k); if (q) { q.el = el; A(el, q.o, .4, .45, .4); } }
    else if (el.classList.contains('wall')) A(el, an['w:' + k], .4, .38, 0);
    else A(el, an['f:' + k], .55, el.classList.contains('pine') ? 1.3 : .6, el.classList.contains('pine') ? 1.3 : .5); });
  A(roomEl.querySelector('.aqbox'), an.aqua, .75, .45, 1.1); A(roomEl.querySelector('.pcage'), an.cage, .35, .6, 2.1);
  A(roomEl.querySelector('.rkeeper'), keeper, .45, .7, 1.4); A(roomEl.querySelector('.rcounter'), G.counter, 1.3, .55, .6, { dz: .25 });
  A(roomEl.querySelector('.whdoor:not(.whsdoor)'), G.whDoor, .75, 1.25, 0);                     // v24: the side door to the warehouse
  if (WHM) A(roomEl.querySelector('.whsdoor'), G.whShopDoor, .75, 1.25, 0);                     // v34: in the warehouse, the door back to the shop
  A(roomEl.querySelector('.rhelper'), helpers.get('h1'), .4, .9, 1.0);                          // v27: tap Sara for her day
  A(roomEl.querySelector('.radam'), helpers.get('h2'), .4, .75, 1.25);                          // v48: tap Adam: his day, or the bill he asks about
  A(roomEl.querySelector('.radsign'), G.adSign, .5, .65, .65); A(roomEl.querySelector('.rstars'), G.starBoard, .42, .32, .32);
  A(roomEl.querySelector('.rsign'), G._banner, 1.3, .3, 0); A(roomEl.querySelector('.signhit'), G.doorSign, .4, .18, 0);
  const vip = roomEl.querySelector('.rvip'); if (vip) { const v = typeof vipNow === 'function' && vipNow(S.cur), vid = v ? v.id : 'x';
    if (G.vip && G.vipId !== vid) { drop(G.vip); G.vip = null; }
    if (!G.vip) { G.vipId = vid; G.vip = person(lookFor({ id: 'vip_' + vid }), { crown: true }); scene.add(G.vip); } { const L = layout(S.cur), [x, z] = LP(L, 'counter', 2.0, 1.6); G.vip.position.set(x, 0, z); G.vip.rotation.y = poseOf(L, 'counter').ry - 2.6; } G.vip.visible = !ROOM.edit; A(vip, G.vip, .45, .9, 1.0); } else if (G.vip) G.vip.visible = false;
  roomEl.querySelectorAll('.ledge,.nail').forEach(el => el.classList.add('a3h'));
  if (typeof window.todBind === 'function') window.todBind(roomEl, (el, x, z, hw, hh) => A(el, spotObj(x, z), hw, hh, 0), el => A(el, helpers.get('tm'), .4, .9, 1.0));   // v38: a little one's paw prints and spots
}
/* v38: an empty point on the floor for a tap area (kept in the scene, one per place) */
const SPOT = new Map();
function spotObj(x, z) { const k = x.toFixed(2) + ',' + z.toFixed(2); let o = SPOT.get(k); if (!o || o.parent !== scene) { o = new THREE.Object3D(); o.position.set(x, 0, z); scene.add(o); SPOT.set(k, o); } return o; }
R3.freeSpots = (n, seed) => {                         // free floor places in the shop where nothing stands (for paw prints)
  let h = (seed >>> 0) || 7; const r = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return (h % 10000) / 10000; }, out = [];
  for (let t = 0; t < 400 && out.length < n; t++) { const x = LAY.x0 + .6 + r() * (LAY.x1 - LAY.x0 - 1.2), z = LAY.z0 + .9 + r() * (LAY.z1 - LAY.z0 - 1.3), [a, b] = cell(x, z);
    if (!BLOCK[b * NX + a] && out.every(q => Math.hypot(q[0] - x, q[1] - z) > 1.1) && Math.hypot(x - DOOR3[0], z - DOOR3[1]) > 1.2) out.push([+x.toFixed(2), +z.toFixed(2)]); }
  return out;
};
/* v38: pictures of the toy figurines (a visitor shows one in a bubble; the toy basket) */
R3.libSnap = id => window.PEOPLE && PEOPLE.snapObj && items3()[id] ? PEOPLE.snapObj('lib' + id, () => { const b = new THREE.Group(), g = new THREE.Group(); b.add(g); LIBI(g, id); g.updateMatrixWorld(true); const q = new THREE.Box3().setFromObject(g, true), w = q.max.x - q.min.x + (q.max.z - q.min.z) * .12, h = q.max.y - q.min.y, k = Math.min(1.5, .74 / Math.max(w, h, .01)); g.scale.setScalar(k); g.position.set(-(q.min.x + q.max.x) / 2 * k, .325 - (q.min.y + q.max.y) / 2 * k, -(q.min.z + q.max.z) / 2 * k); return b; }, { w: 132, h: 132, cam: [0, .85, 2.05], at: [0, .325, 0], fov: 24 }) : null;
R3.figSnap = f => R3.libSnap(figLib(f));
const _v = new THREE.Vector3(), _b = new THREE.Box2();
function placeAnchors() {
  const w = roomEl.clientWidth, h = roomEl.clientHeight;
  for (const a of anchors) {
    if (!a.el.isConnected) continue; a.o.updateMatrixWorld();
    _b.makeEmpty(); const dz = (a.ex && a.ex.dz) || 0;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { _v.set(sx * a.hw, a.oy + sy * a.hh, dz + sz * a.hw * .6); a.o.localToWorld(_v); _v.project(cam); _b.expandByPoint({ x: (_v.x + 1) / 2 * w, y: (1 - _v.y) / 2 * h }); }
    const k = [_b.min.x, _b.min.y, _b.max.x - _b.min.x, _b.max.y - _b.min.y].map(v => Math.round(v * 2) / 2), key = k.join();
    if (a.key !== key) { a.key = key; const s = a.el.style; s.left = k[0] + 'px'; s.top = k[1] + 'px'; s.width = k[2] + 'px'; s.height = k[3] + 'px'; }
    const hid = a.o.visible === false; if (a.el.hidden !== hid) a.el.hidden = hid;
    _v.set(0, a.oy, 0); a.o.localToWorld(_v); const z = String(10 + Math.max(0, Math.min(45, Math.round(45 - (_v.distanceTo(cam.position) - camAt + 6.4) * 4))) + (a.big ? 0 : 1));   // nearer things are tapped first
    if (a.el.style.zIndex !== z) a.el.style.zIndex = z;
  }
}

/* ---------- customers walking: door -> a shelf -> the counter -> the door, timed by room.js (ROOM.walkers) ---------- */
const stand = (x, z) => nav().near(x, z, .3) || [x, z];              // a place to stand: the body does not touch the shelf
function shelfSpot(k) {                                // v18: in front of the shelf or the cabinet, wherever they stand now
  const L = layout(S.cur), fu = furnOn(S.cur).filter(f => f[4] && L.lay[f[0]]).map(f => f[0]), n = 3 + fu.length;   // v23: and the bought furniture
  if (fu.length && k % n >= 3) { const q = fu[k % n - 3], f = LFOOT[q], [x, z] = LP(L, q, f.reach[0], f.reach[1]), c = poseOf(L, q); return [stand(x, z), Math.atan2(c.x - x, c.z - z)]; }
  const mid = k % (fu.length ? n : 3) === 2;
  if (mid) return [stand(...LP(L, 'side', 1.05, 0)), poseOf(L, 'side').ry - Math.PI / 2];
  const i = k % 4; return [stand(...LP(L, 'shelf', -1.65 + i * 1.1, .75)), poseOf(L, 'shelf').ry + Math.PI];
}
const queueSpot = k => { const L = layout(S.cur);
  if (k % 2 && L.lay.counter2 && ((staffOn(S.cur) && helperWorks(S.cur, 'h2')) || (typeof todMateOn === 'function' && todMateOn(S.cur)))) return [LP(L, 'counter2', -.1, 1.05), poseOf(L, 'counter2').ry + Math.PI];   // v27: Adam's till takes every second customer
  return [LP(L, 'counter', ...[[.35, 1.35], [1.3, 1.55]][k % 2]), poseOf(L, 'counter').ry + Math.PI]; };
/* v49: a real queue: live customers line up behind each other at their till, and step forward when somebody has paid */
const till2 = k => !!(k % 2 && layout(S.cur).lay.counter2 && staffOn(S.cur) && helperWorks(S.cur, 'h2'));
const lineOn = w => w.live && w.live.qn && ['walk', 'wait', 'paying', 'ask', 'thx'].includes(w.live.st);
const linePos = w => ROOM.walkers.filter(q => q !== w && lineOn(q) && q.live.qn < w.live.qn && till2(q.k) === till2(w.k)).length;
function lineSpot(w, n) {
  const L = layout(S.cur), two = till2(w.k), id = two ? 'counter2' : 'counter', ry = poseOf(L, id).ry + Math.PI; let at = null;
  for (let u = 1.35 + n * .82, k = 0; k < 6 && !at; k++) { const [x, z] = LP(L, id, (two ? -.1 : .35) + [0, .5, -.5, .9, -.9, 1.3][k], two ? u - .3 : u), [i, j] = cell(x, z); if (i > 0 && j > 0 && i < NX - 1 && j < NZ - 1 && !BLOCK[j * NX + i]) at = [x, z]; }
  return [at || freeAt(...LP(L, id, two ? -.1 : .35, 1.35 + n * .82)), ry];
}
function lineStep(w, q) {                               // their place in the queue (0 = at the till)
  const n = linePos(w); if (q.slot === n) return; [q.qp, q.qf] = lineSpot(w, n); q.slot = n;
}
R3.linePos = w => { const q = people.get(w); return q ? { n: lineOn(w) ? linePos(w) : -1, two: till2(w.k), x: +q.o.position.x.toFixed(2), z: +q.o.position.z.toFixed(2), bsk: !!(q.bsk && q.bsk.visible), bag: !!q.bag } : null; };      // for the tests
let BSKM = null;
function basketMesh(w) {                                // the shopping basket on their arm; what they took lies in it
  BSKM = BSKM || { b: new THREE.CylinderGeometry(.21, .15, .17, 4, 1, true), f: new THREE.BoxGeometry(.21, .012, .21), r: new THREE.TorusGeometry(.2, .014, 6, 4), h: new THREE.TorusGeometry(.17, .013, 6, 14, Math.PI), i: new THREE.BoxGeometry(.11, .13, .1), m: new THREE.MeshStandardMaterial({ color: '#E63946', roughness: .6, side: THREE.DoubleSide }), d: new THREE.MeshStandardMaterial({ color: '#7F1D28', roughness: .6 }) };
  const B = BSKM, g = new THREE.Group(), me = (geo0, m, x, y, z) => { const o = new THREE.Mesh(geo0, m); o.position.set(x, y, z); g.add(o); return o; };
  me(B.b, B.m, 0, -.2, 0).rotation.y = Math.PI / 4; me(B.f, B.m, 0, -.28, 0); const rim = me(B.r, B.d, 0, -.115, 0); rim.rotation.set(Math.PI / 2, 0, Math.PI / 4); me(B.h, B.d, 0, -.11, 0);
  g.userData.its = grp(0, -.2, 0, g); w.live.P.lines.slice(0, 3).forEach((l, i) => { const b = new THREE.Mesh(B.i, M('#' + new THREE.Color().setHSL((hash(l.x.id) % 360) / 360, .65, .62).getHexString())); b.position.set([-.05, .06, 0][i], .03 + (i === 2 ? .05 : 0), [.03, -.03, .05][i]); b.rotation.y = i * .7 + .3; g.userData.its.add(b); });
  g.userData.its.visible = false; g.position.set(0, -.42, .06); return g;
}
R3.kids = () => (G.kp || []).filter(q => { let o = q.o; while (o.parent) o = o.parent; return o === scene; }).length;
R3.relook = cid => {                                   // v37: a visitor was dressed up: draw them again with the new look, where they stand
  for (const [w, q] of people) { if (!w.c || w.c.id !== cid) continue;
    const o2 = person(lookFor(w.c)); o2.position.copy(q.o.position); o2.rotation.copy(q.o.rotation); o2.scale.copy(q.o.scale); o2.userData.tall = q.o.userData.tall;
    scene.remove(q.o); scene.add(o2); anchors.forEach(a => { if (a.o === q.o) a.o = o2; }); q.o = o2; }
  need = Math.max(need, 2); kick(); return true;
};
let BAGG = null;
function bagMesh() {
  if (!BAGG) BAGG = { b: new THREE.BoxGeometry(.3, .34, .14), h: new THREE.TorusGeometry(.08, .012, 6, 12, Math.PI), m: new THREE.MeshStandardMaterial({ color: '#F59E0B', roughness: .8 }), m2: new THREE.MeshStandardMaterial({ color: '#7C2D12', roughness: .6 }) };
  const g = new THREE.Group(), b = new THREE.Mesh(BAGG.b, BAGG.m), h = new THREE.Mesh(BAGG.h, BAGG.m2); b.position.y = -.17; h.position.y = -.03; g.add(b, h); g.position.set(0, -.5, .05); g.userData.keep = 1; return g;
}
R3.walker = (w, el) => {
  let q = people.get(w); if (!q) { const c = w.c, lk = lookFor(c), o = person(lk); o.scale.setScalar(.85 + (hash(c.id) % 15) / 100); o.userData.tall = { teen: 1.14, adult: 1.3, grand: 1.22 }[lk.age] || 1; o.visible = false; scene.add(o);
    let [sp, face] = shelfSpot(w.k); const [qp, qf] = queueSpot(w.k);
    const ls = w.live && w.live.pid && ((G._prod && G._prod.userData.slots) || []).find(z => z[0] === w.live.pid);   // v41: a live customer walks to the very thing they want
    if (ls) { const v = new THREE.Vector3(); ls[1].getWorldPosition(v); sp = freeAt(v.x, v.z); face = Math.atan2(v.x - sp[0], v.z - sp[1]); }
    q = { o, sp, face, qp, qf, w, st: -1, m: new Mover(nav(), DOOR3[0], DOOR3[1], 0) }; people.set(w, q); }
  const f = q.o.userData.tall || 1; q.el = el; el.classList.add('a3'); anchors.push({ el, o: q.o, hw: .4, hh: .9 * f, oy: 1.0 * f }); kick();   // v22: grown-ups are taller
};
/* v51: everybody walks by themselves (walk3d.js): the clock of room.js and live.js only says where they should be by when. Three stages: to the shelf, to the till, to the door */
const CROWD = [], HELPW = new Map(), leaving = q => q.st === 2 && q.m.P && q.m.left > .1;
function crowd(dt) {                                    // whoever stands or walks in the shop, for keeping a distance
  CROWD.length = 0; for (const q of people.values()) if (q.o.visible) CROWD.push(q.m);
  for (const [id, o] of helpers) { if (!o.visible) { HELPW.delete(id); continue; } let c = HELPW.get(id); const x = o.position.x, z = o.position.z; if (!c) HELPW.set(id, c = { id: 0, x, z, v: 0, yaw: 0 }); c.v = Math.hypot(x - c.x, z - c.z) / Math.max(dt, .001); c.x = x; c.z = z; c.yaw = o.rotation.y; CROWD.push(c); }
}
function offAnchor(o) { const i = anchors.findIndex(a => a.o === o); if (i >= 0) anchors.splice(i, 1); }
function walkOn(m, dt) { for (let t = dt; t > 0; t -= .04) m.step(Math.min(.04, t), CROWD); }      // small steps also when the pictures come slowly
function animPeople(now, T, dt) {
  crowd(dt); let door = false; const off = ROOM.edit || ED.on || WHM || LGM;
  for (const [w, q] of people) {
    const o = q.o, U = o.userData, m = q.m, gone = !ROOM.walkers.includes(w);
    if (gone && (off || !leaving(q) || (q.late = (q.late || 0) + dt) > 9)) { drop(o); people.delete(w); offAnchor(o); continue; }      // their time is over: they still walk out of the door
    if (gone && !q.out) { q.out = 1; offAnchor(o); }
    const k = gone ? 1 : Math.min(1, (now - w.t0) / w.dur), lv = w.live, line = !gone && !!(lv && lineOn(w)), no = lv && lv.no; if (m.nav !== nav()) { m.nav = nav(); q.to = null; }
    if (line) lineStep(w, q);
    const st = k < (no ? .6 : .44) ? 0 : k < .78 && !no ? 1 : 2, t0 = [0, .44, no ? .6 : .78][st], t1 = [no ? .3 : .26, .6, 1][st], to = [q.sp, q.qp, DOOR3][st], face = [q.face, q.qf, null][st], jump = q.st < 0 || now - q.last > 1200, new1 = q.st !== st || q.to !== to; q.last = now;
    if (jump) { const from = st === 0 ? DOOR3 : st === 1 || no ? q.sp : q.qp, f = (k - t0) / (t1 - t0); m.x = from[0]; m.z = from[1]; m.yaw = st ? m.yaw : 0; m.go(to, 1, face); if (m.P) { m.s = m.L * Math.max(0, Math.min(1, f)); const [x, z] = m.at(m.s); m.x = x; m.z = z; if (f >= 1) { m.P = null; m.yaw = face == null ? m.yaw : face; } } }      // the shop was drawn anew: go on from there
    else if (new1) m.go(to, 1, face);
    q.st = st; q.to = to; m.pri = st === 2 ? 1 : 0;                                       // who leaves goes first
    if (lv && lv.hold) m.v = 0;                                                           // v49: they asked something and wait for the answer
    else { const tl = (t1 - k) * w.dur / 1000 - .4; if (m.P) m.vmax = gone ? 1.7 : st === 1 && k >= t1 - .01 ? 1.2 : Math.max(.85, Math.min(HURRY, m.left / Math.max(.3, tl))); walkOn(m, dt); }
    o.position.set(m.x, 0, m.z); o.rotation.y = m.yaw; const walking = m.v > .15;
    if (Math.hypot(m.x - DOOR3[0], m.z - DOOR3[1]) < 1.1 && !off) door = true;
    U.arms.forEach((a, i) => { a.rotation.x = 0; a.rotation.z = (i ? 1 : -1) * .12; }); U.body.position.y = 0;
    if (!gone && st === 2 && k < t0 + .08) { U.arms[1].rotation.z = 2.6 + Math.sin(T * 12) * .3; }       // waves goodbye
    U.head.rotation.x = st === 0 && !walking ? -.15 + Math.sin(T * 2) * .05 : 0;
    blink(U, T, w.k);
    if (lv && !lv.no) { if (!q.bsk && !w.bag) { q.bsk = basketMesh(w); U.arms[0].add(q.bsk); } if (q.bsk) { q.bsk.visible = !w.bag; q.bsk.userData.its.visible = lv.st !== 'in'; U.arms[0].rotation.x = -.35; q.bsk.rotation.x = .35; } }      // v49: a basket, until they have paid
    if (w.bag && !q.bag) { q.bag = bagMesh(); U.arms[1].add(q.bag); }                     // v41: served: they leave with a shopping bag
    o.visible = !off && !(st === 2 && !m.P) && k > .002;                                 // while arranging, the shop is empty
  }
  G.atDoor = door;
}
const blink = (U, T, s) => { U.eyes.scale.y = ((T + s * .7) % 3.4) < .12 ? .15 : 1; };

/* ---------- pets wander on the walking grid and nap at home ---------- */
function animPets(now, dt, T) {
  const homes = (G._decor && G._decor.userData.fl) || [];
  for (const [k, q] of pets) {
    const o = q.o, U = o.userData;
    if (ROOM.edit || reduce()) { q.path = null; }
    else if (!q.path && now > q.wait) {
      const home = homes.find(f => f.k === (k === 'pet2' ? 'nest2' : 'nest'));
      let to; q.nap = false;
      if (home && Math.random() < .22) { to = [home.x, home.z + .1]; q.nap = true; }
      else for (let i = 0; i < 20; i++) { const x = -3.6 + Math.random() * (LAY.x1 - .8 + 3.6), z = -1.6 + Math.random() * (LAY.z1 - .2 + 1.6), [a, b] = cell(x, z); if (!BLOCK[b * NX + a] && Math.hypot(x - o.position.x, z - o.position.z) > 1) { to = [x, z]; break; } }
      if (to) { q.path = route([o.position.x, o.position.z], to, { rs: [.24, .12, .04], end: q.nap }); q.len = plen(q.path); q.t = 0; }
      if (q.el) { q.el.classList.add('walk'); q.el.classList.remove('nap'); }
    }
    if (q.path) { const s0 = Math.sin(o.rotation.y), c0 = Math.cos(o.rotation.y), inWay = (q.held || 0) < 2.5 && CROWD.some(c => { const x = c.x - o.position.x, z = c.z - o.position.z; return Math.hypot(x, z) < .62 && x * s0 + z * c0 > .1; });      // somebody in front: wait a moment
      q.held = inWay ? (q.held || 0) + dt : 0; q.v = Math.max(0, Math.min(.75, (q.v || 0) + (inWay ? -3 : 1.6) * dt, Math.sqrt(Math.max(0, q.len - q.t) * 2) + .05)); q.t += dt * q.v; const kk = q.len ? (q.t + .004) / q.len : 1; const [x, z, ry] = along(q.path, kk); o.position.set(x, q.nap && kk >= 1 ? .12 : 0, z); o.rotation.y = ry;
      if (kk >= 1) { q.path = null; q.wait = now + (q.nap ? 7000 + Math.random() * 6000 : 1600 + Math.random() * 3800); if (q.el) { q.el.classList.remove('walk'); q.el.classList.toggle('nap', q.nap); } } }
    const moving = !!q.path, napping = q.nap && !moving && now < q.wait; o.userData.nap = napping;
    if (U.body) U.body.position.y = moving ? Math.abs(Math.sin(T * 10)) * .04 : Math.sin(T * 2) * .01;
    if (U.body) U.body.scale.y = napping ? .85 + Math.sin(T * 1.5) * .02 : 1;
    if (U.head) { U.head.rotation.y = moving ? 0 : Math.sin(T * .8 + k.length) * .35; U.head.position.y = napping ? (q.id === 'pet_turtle' ? .12 : .6) : (q.id === 'pet_cat' ? .82 : q.id === 'pet_dog' ? .76 : q.id === 'pet_bunny' ? .62 : .22); }
    if (U.tail) U.tail.rotation.z = Math.sin(T * (q.id === 'pet_dog' ? 14 : 1.8)) * (q.id === 'pet_dog' ? .6 : .45);
    if (q.hop) { const h = (now - q.hop) / 600; if (h < 1) o.position.y = Math.sin(h * Math.PI) * .35; else q.hop = 0; }
  }
}
R3.petTap = el => { const q = pets.get(el.dataset.k); if (q) { q.hop = performance.now(); if (q.nap) { q.nap = false; q.wait = performance.now() + 1200; } kick(); } };

/* ---------- v33: the lounge's Arrange screen: tap a table, a plant or a wall thing and drag it; the ring is green when it fits, red when not ----------
   The rules are in lgdecor.js (lgFit); lounge.js shows the bar and saves the layout (R3.lgArrLay) when the kid taps Done. */
const LED = { on: false, lay: null, sel: null, drag: null, undo: [], ok: true, why: '', mark: null };
const lgTk = k => k && (k[0] === 't' || k[0] === 'u');                                  // v35: 'u' = a terrace table
const lgTi = k => +k.slice(1) + (k[0] === 'u' ? LGG.nIn : 0);
const lgObj = k => !k ? null : lgTk(k) ? (G.lgTabs || [])[lgTi(k)] : k[0] === 'f' ? (G.lgFl || [])[+k.slice(1)] : (G.lgWl || [])[+k.slice(1)];
const lgBusyT = k => !!(lgTk(k) && S.cur && S.cur.lg && S.cur.lg.tables[lgTi(k)]);
const lgCopy = L => ({ tabs: L.tabs.map(a => a.slice()), tt: (L.tt || []).map(a => a.slice()), fl: L.fl.map(o => Object.assign({}, o)), wl: L.wl.map(o => Object.assign({}, o)) });
function lgPut(k) {                                      // move the 3D thing to where the layout says
  const o = lgObj(k), i = +k.slice(1); if (!o) return;
  if (lgTk(k)) { const q = (k[0] === 'u' ? LED.lay.tt : LED.lay.tabs)[i], [x, z] = q; o.visible = !lgOff(q); o.position.set(x, 0, z); LG_T3[lgTi(k)] = q.slice(); }
  else if (k[0] === 'f') { const q = LED.lay.fl[i]; o.visible = !q.away; o.position.set(q.x, 0, q.z); o.rotation.y = isFun(q.id) ? lgFunRot(q) : (q.r | 0) * Math.PI / 2; }   // v36: a fun thing turns its back to the wall
  else { const q = LED.lay.wl[i]; o.visible = !q.away; lgWallPose(o, q); }
}
const lgAll = () => { LED.lay.tabs.forEach((_, i) => lgPut('t' + i)); if (LGTERR) LED.lay.tt.forEach((_, i) => lgPut('u' + i)); LED.lay.fl.forEach((_, i) => lgPut('f' + i)); LED.lay.wl.forEach((_, i) => lgPut('w' + i)); };
const lgKeys = () => LED.lay ? LED.lay.tabs.map((q, i) => lgOff(q) ? '' : 't' + i).concat(LGTERR ? LED.lay.tt.map((q, i) => lgOff(q) ? '' : 'u' + i) : [], LED.lay.fl.map((o, i) => o.away ? '' : 'f' + i), LED.lay.wl.map((o, i) => o.away ? '' : 'w' + i)).filter(Boolean) : [];
function lgMark() {
  if (LED.mark) { scene.remove(LED.mark); LED.mark.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); }); LED.mark = null; }
  const k = LED.sel, o = lgObj(k); if (!LED.on || !o) return;
  const c = LED.ok && !lgBusyT(k) ? EDC.ok : EDC.bad, g = new THREE.Group(), r = lgTk(k) ? 1.15 : k[0] === 'f' ? .48 : .5;
  const fill = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }));
  const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + .08, 40), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide }));
  g.add(fill, ring); fill.renderOrder = 5; ring.renderOrder = 6;
  if (k[0] === 'w') { const q = LED.lay.wl[+k.slice(1)]; lgWallPose(g, q); g.position.add(new THREE.Vector3(q.w === 'l' ? .05 : 0, 0, q.w === 'l' ? 0 : .05)); }
  else { g.rotation.x = -Math.PI / 2; g.position.set(o.position.x, .03, o.position.z); }
  LED.mark = g; scene.add(g);
}
function lgSay() { const f = lgFit(LED.lay, LGTERR); LED.ok = f.ok; LED.why = f.ok ? '' : f.why; lgMark(); need = Math.max(need, 2); kick(); try { if (typeof lgArrTag === 'function') lgArrTag(R3.lgArrState()); } catch (e) { /* ignore */ } }
R3.lgArr = on => {
  if (on && (!LGM || !G.lgTabs)) return false;
  if (on && LED.on) { lgAll(); lgSay(); return true; }                                 // drawn again while arranging: the new 3D things go where the kid put them
  if (!on) { if (!LED.on) return true; LED.drag = null; LED.sel = null; LED.lay = lgCopy(LGL); lgAll(); LED.on = false; LED.lay = null; lgMark(); need = 2; kick(); return true; }
  LED.on = true; LED.lay = lgCopy(LGL); LED.undo = []; LED.sel = null; LED.drag = null; LED.ok = true; LED.why = ''; lgSay(); return true;
};
R3.lgArrLay = () => LED.on ? lgCopy(LED.lay) : null;
R3.lgArrState = () => ({ on: LED.on, sel: LED.sel, drag: !!LED.drag, ok: LED.ok, why: LED.why, busy: lgBusyT(LED.sel), undo: LED.undo.length, lay: LED.lay && lgCopy(LED.lay), id: LED.sel && !lgTk(LED.sel) && LED.lay ? (LED.sel[0] === 'f' ? LED.lay.fl : LED.lay.wl)[+LED.sel.slice(1)].id : null });
R3.lgArrUndo = () => { if (!LED.on || !LED.undo.length) return false; LED.lay = LED.undo.pop(); lgAll(); if (LED.sel && !lgKeys().includes(LED.sel)) LED.sel = null; lgSay(); if (typeof arSync === 'function') arSync(); arCh(); return true; };
R3.lgArrAway = () => { const k = LED.sel; if (!LED.on || !k || lgBusyT(k) || (k[0] === 't' && !lgCanBox(LED.lay))) return false; LED.undo.push(lgCopy(LED.lay));
  if (lgTk(k)) (k[0] === 'u' ? LED.lay.tt : LED.lay.tabs)[+k.slice(1)][2] = 1; else (k[0] === 'f' ? LED.lay.fl : LED.lay.wl)[+k.slice(1)].away = true; lgPut(k); LED.sel = null; lgSay(); return true; };
/* v42: things came out of the box (the saved layout changed): build the room again and go on arranging */
R3.lgReload = k => { if (!LED.on) return; sync(); LED.lay = lgCopy(LGL); LED.undo = []; LED.drag = null; LED.sel = k || null; lgAll(); bindAnchors(); lgSay(); };
R3.lgDropAt = (k, x, y) => {                            // where the finger let it go, or the nearest free spot
  if (!LED.on) return false; const back = lgCopy(LED.lay), i = +k.slice(1); lgRay({ clientX: x, clientY: y }); LED.sel = k; let cands = [];
  if (k[0] === 'w') { let w = null, u = 0; if (ray.ray.intersectPlane(LGP.back, _p) && _p.x >= -4.02) { w = 'b'; u = _p.x; } else if (ray.ray.intersectPlane(LGP.left, _p)) { w = 'l'; u = _p.z; }
    if (w) for (const v of ['b', 'l']) for (const [a, c] of lgWallZ(v)) for (let q = a + LG_WW / 2; q <= c - LG_WW / 2 + .001; q += .25) cands.push([Math.abs(q - u) + (v === w ? 0 : 6), () => { LED.lay.wl[i].w = v; LED.lay.wl[i].u = +q.toFixed(2); }]); }
  else if (ray.ray.intersectPlane(LGP.floor, _p)) { const X = _p.x, Z = _p.z, hi = LGTERR && k[0] !== 't' ? LGG.tx1 : LGG.x1;
    for (let a = k[0] === 'u' ? LGG.x1 + 1.1 : -3.75; a <= hi; a += .25) for (let c = -2.75; c <= 2.76; c += .25) cands.push([Math.hypot(a - X, c - Z), () => { if (lgTk(k)) { const q = (k[0] === 'u' ? LED.lay.tt : LED.lay.tabs)[i]; q[0] = +a.toFixed(2); q[1] = c; } else { const q = LED.lay.fl[i]; q.x = +a.toFixed(2); q.z = c; lgInside(q); } }]); }
  cands.sort((a, b) => a[0] - b[0]);
  for (const c of cands) { c[1](); if (!lgFitOne(LED.lay, k, LGTERR) && lgFit(LED.lay, LGTERR).ok) { lgAll(); lgSay(); return true; } }
  LED.lay = back; lgAll(); lgSay(); return false;
};
R3.lgShuffle = () => {                                   // the dice: plants, fun things and tables go to new places
  if (!LED.on) return false; const back = lgCopy(LED.lay); let n = 0;
  for (const k of lgKeys().filter(k => k[0] !== 'w' && !lgBusyT(k)).sort(() => Math.random() - .5)) { const i = +k.slice(1);
    for (let t = 0; t < 14; t++) { const keep = lgCopy(LED.lay), x = Math.round((k[0] === 'u' ? LGG.x1 + 1.1 + Math.random() * (LGG.tx1 - LGG.x1 - 2.2) : -3.6 + Math.random() * (LGG.x1 + 3.2)) * 4) / 4, z = Math.round((-2.6 + Math.random() * 5.2) * 4) / 4;
      if (lgTk(k)) { const q = (k[0] === 'u' ? LED.lay.tt : LED.lay.tabs)[i]; q[0] = x; q[1] = z; } else { const q = LED.lay.fl[i]; q.x = x; q.z = z; lgInside(q); }
      if (lgFit(LED.lay, LGTERR).ok) { n++; break; } LED.lay = keep; } }
  LED.undo.push(back); LED.sel = null; lgAll(); lgSay(); return n > 0;
};
/* v42: a small 3D picture of a thing for the box: built once and kept (people3d.js keeps the pictures) */
R3.thingSnap = (kind, id) => {
  const p = S.cur; if (!p || !window.PEOPLE || !PEOPLE.ok || !roomEl) return null; const cs0 = getComputedStyle(roomEl), cs = {}; ['--wall', '--w1', '--w2', '--w3', '--w4', '--door'].forEach(k => cs[k.slice(2)] = cs0.getPropertyValue(k).trim());
  const dc = p.lg ? lgDec(p) : {}, key = ['th', kind, id, kind === 'furn' || kind === 'aqua' ? cs.w1 : '', kind === 'rug' ? p.room.rug || p.room.rug0 + (p.room.rugk || '') : '', kind === 'table' ? dc.cloth : '', id === 'fun_piano' ? dc.pfin : ''].join('|');
  const G0 = Object.assign({}, G), ed0 = ROOM.edit;
  const make = () => {
    let o = grp(); ROOM.edit = true;
    if (kind === 'furn') { G.kp = []; FMODEL[id](o, wood(cs), p); }
    else if (kind === 'fun') FUN3[id](o, dc, '');
    else if (kind === 'plant') { if (id === 'plant_pot') lgPot(o); else if (id === 'plant_pine') pine(o, 'none'); else (PLANT[id] || PLANT.plant_pot)(o); }
    else if (kind === 'counter') (DESK[id] || DESK.counter_gift)(o);
    else if (kind === 'wall') { if (STAND.includes(id)) { add(RB(.6, .06, .3, .02), M('#A86A31'), 0, -.35, .15, o); WALLT[id](grp(0, -.32, .15, o)); } else WALLT[id](o); }
    else if (kind === 'table') { add(CYL(.56, .56, .06, 24), M('#B7794A'), 0, .76, 0, o); add(CYL(.6, .6, .05, 28), M(dc.cloth || '#FFFFFF'), 0, .81, 0, o); add(CYL(.05, .07, .74, 10), M('#8B5A33'), 0, .37, 0, o); add(CYL(.24, .28, .05, 16), M('#8B5A33'), 0, .03, 0, o); add(CYL(.05, .05, .1, 8), M('#FFFFFF'), 0, .88, 0, o); add(SPH(.07, 8, 6), M('#E63946'), 0, .98, 0, o);
      [-1, 1].forEach(q => { add(RB(.46, .07, .46, .03), M('#C98B4F'), q * .85, .46, 0, o); add(RB(.07, .55, .46, .03), M('#8B5A33'), q * 1.07, .78, 0, o); [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]].forEach(([m, n]) => add(CYL(.025, .025, .44, 6), M('#5B3A23'), q * .85 + m, .22, n, o)); });
      if (id === 'u') { add(CYL(.03, .03, 1.6, 8), M('#F2E8CF'), 0, 1.6, 0, o); for (let n = 0; n < 8; n++) add(new THREE.ConeGeometry(1.15, .42, 3, 1, true, n * Math.PI / 4, Math.PI / 4), M(n % 2 ? '#FFFFFF' : '#E76F51', { side: THREE.DoubleSide }), 0, 2.45, 0, o); } }
    else { const f = Object.assign({}, p, { eq: {}, eq2: {}, homes: {}, room: Object.assign({}, p.room, { items: [], rug: '', furn: {}, lay: null }) });
      if (kind === 'item') f.room.items = [id]; else if (kind === 'rug') f.room.rug = p.room.rug || p.room.rug0 || '#C0392B'; else { const d = DECOR.find(q => q.id === id); f.eq[d.slot] = id; if (d.slot === 'pet' && kind !== 'home') return petModel(id); }
      const L = layOf(f), g = buildDecor(f, cs, { items: L.items, lay: L.lay }); let q = null; g.traverse(c => { if (c.userData.lk && !q) q = c; }); q = q || g; q.position.set(0, 0, 0); q.rotation.set(0, 0, 0); o = grp(); o.add(q); }
    return o;
  };
  try {
    return PEOPLE.snapObj(key, () => { const o = make(), w = grp(); w.add(o); w.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2 || 1, s = grp(); o.position.sub(c); s.add(o); s.scale.setScalar(1 / r); s.rotation.set(0, kind === 'wall' || kind === 'item' || kind === 'poster' ? -.25 : -.5, 0); const q = grp(); q.add(s); q.rotation.x = kind === 'rug' ? .75 : kind === 'wall' || kind === 'item' ? .05 : .32; return q; }, { w: 110, h: 110, cam: [0, 0, 4.6], at: [0, 0, 0], fov: 24 });
  } catch (e) { return null; } finally { ROOM.edit = ed0; Object.keys(G).forEach(k => { if (!(k in G0)) delete G[k]; }); Object.assign(G, G0); if (LAY) layArea(p); if (typeof rugFoot === 'function') rugFoot(p); }
};
const lgAnchor = k => { const o = lgObj(k); if (!o) return null; const v = new THREE.Vector3(); if (k[0] === 'w') o.getWorldPosition(v); else v.set(o.position.x, lgTk(k) ? .8 : .5, o.position.z); return v; };
R3.lgArrScreen = k => { const v = lgAnchor(k); if (!v) return null; v.project(cam); const r = roomEl.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };   // for the tests
R3.lgFloorAt = (x, z) => { _p.set(x, 0, z).project(cam); const r = roomEl.getBoundingClientRect(); return [r.left + (_p.x + 1) / 2 * r.width, r.top + (1 - _p.y) / 2 * r.height]; };   // for the tests
R3.lgWallAt = (w, u) => { if (w === 'l') _p.set(-4.02, LG_WY, u); else _p.set(u, LG_WY, -3.02); _p.project(cam); const r = roomEl.getBoundingClientRect(); return [r.left + (_p.x + 1) / 2 * r.width, r.top + (1 - _p.y) / 2 * r.height]; };
function lgRay(e) { const r = roomEl.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); }
const LGP = { floor: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), back: new THREE.Plane(new THREE.Vector3(0, 0, 1), 3.02), left: new THREE.Plane(new THREE.Vector3(1, 0, 0), 4.02) };
function lgArrDown(e) {
  if (!LED.on || e.button > 0) return false;
  const r = roomEl.getBoundingClientRect(); let best = null, bd = 64;
  for (const k of lgKeys()) { const q = R3.lgArrScreen(k); if (!q) continue; const d = Math.hypot(q[0] - e.clientX, q[1] - e.clientY) - (lgTk(k) ? 10 : 0); if (d < bd) { bd = d; best = k; } }
  if (!best) { if (LED.sel) { LED.sel = null; lgSay(); } return false; }
  e.preventDefault(); LED.sel = best;
  if (lgBusyT(best)) { lgSay(); return true; }
  lgRay(e); const D = { id: e.pointerId, k: best, x: e.clientX, y: e.clientY, moved: false, start: lgCopy(LED.lay) };
  if (best[0] !== 'w' && ray.ray.intersectPlane(LGP.floor, _p)) { const o = lgObj(best); D.off = [o.position.x - _p.x, o.position.z - _p.z]; } else D.off = [0, 0];
  LED.drag = D; try { roomEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  lgSay(); return true;
}
function lgArrMove(e) {
  if (LED.drag && LED.drag.moved && LED.drag.id === e.pointerId) boxHot(e, lgTk(LED.drag.k) ? LED.drag.k[0] === 'u' || lgCanBox(LED.lay) : true);
  const D = LED.drag; if (!D || D.id !== e.pointerId) return;
  if (!D.moved && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 6) return; D.moved = true;
  lgRay(e); const k = D.k, i = +k.slice(1), sn = v => Math.round(v / .25) * .25;
  if (k[0] === 'w') {
    const q = LED.lay.wl[i]; let w = null, u = null;
    if (ray.ray.intersectPlane(LGP.back, _p) && _p.x >= -4.02) { w = 'b'; u = _p.x; } else if (ray.ray.intersectPlane(LGP.left, _p)) { w = 'l'; u = _p.z; }
    if (w == null) return; q.w = w; q.u = Math.max(w === 'b' ? -3.6 : -2.6, Math.min(w === 'b' ? LGG.x1 - .4 : 2.6, sn(u)));
  } else {
    if (!ray.ray.intersectPlane(LGP.floor, _p)) return;
    if (k[0] === 'f') {                                                          // v36.2: a floor thing stops at the wall (its own size)
      const q = LED.lay.fl[i], rx = _p.x + D.off[0], rz = _p.z + D.off[1], f5 = v => Math.round(v / .05) * .05;
      for (const [x, z] of [[sn(rx), sn(rz)], [f5(rx), sn(rz)], [sn(rx), f5(rz)], [f5(rx), f5(rz)]]) { q.x = x; q.z = z; lgInside(q); if (lgFit(LED.lay, LGTERR).ok) break; }   // v39.1: off the grid when that is the only way it fits (a plant between the wall and a table)
      lgPut(k); lgSay(); return;
    }
    const x = sn(_p.x + D.off[0]), z = sn(_p.z + D.off[1]), m = lgTk(k) ? 1.0 : .3, Q = LGG;             // v35: inside the bigger lounge; terrace tables stay on the terrace
    const lo = k[0] === 'u' ? Q.x1 + m : -4 + m, hi = (k[0] === 'u' ? Q.tx1 - .3 : k[0] === 'f' && LGTERR ? Q.tx1 - .1 : Q.x1) - m * .9;
    const cx = Math.max(lo, Math.min(hi, x)), cz = Math.max(-3 + m, Math.min(3 - m * .9, z));
    if (k[0] === 't') LED.lay.tabs[i] = [cx, cz]; else if (k[0] === 'u') LED.lay.tt[i] = [cx, cz]; else { LED.lay.fl[i].x = cx; LED.lay.fl[i].z = cz; }
  }
  lgPut(k); lgSay();
}
/* v36.2: keep a floor thing inside the room (or on the terrace) by its own footprint, so it can stand right against a wall */
function lgInside(q) {
  const b0 = lgPlBox(q), b = [b0[0] - q.x, b0[1] - q.z, b0[2] - q.x, b0[3] - q.z], w = isFun(q.id) ? .02 : .05;
  const lo = -4 + w - b[0], hi = (LGTERR ? LGG.tx1 - .31 : LGG.x1 + .19) - b[2], zl = -3 + w - b[1], zh = 3.19 - b[3];
  q.x = +Math.max(lo, Math.min(hi, q.x)).toFixed(2); q.z = +Math.max(zl, Math.min(zh, q.z)).toFixed(2);
}
R3.lgArrTurn = () => {
  const k = LED.sel; if (!LED.on || !k || k[0] !== 'f') return false;
  const q = LED.lay.fl[+k.slice(1)], back = lgCopy(LED.lay); q.r = ((isFun(q.id) ? lgQ(q) : q.r | 0) + 1) % 4; lgInside(q);
  lgPut(k); const f = lgFit(LED.lay, LGTERR);
  if (!f.ok) { LED.lay = back; lgAll(); lgSay(); try { if (typeof lgArrNo === 'function') lgArrNo(f.why); } catch (err) { /* ignore */ } return false; }
  LED.undo.push(back); if (LED.undo.length > 30) LED.undo.shift(); lgSay(); arCh(); return true;
};
/* v44.1: a thing let go on a taken place: the nearest free spot (up to 2 m away and nearer than where it came from), else false */
function lgSlide(D) {
  const k = D.k, i = +k.slice(1), W = k[0] === 'w', q = lgTk(k) ? (k[0] === 'u' ? LED.lay.tt : LED.lay.tabs)[i] : W ? LED.lay.wl[i] : LED.lay.fl[i], c = [];
  const s = lgTk(k) ? (k[0] === 'u' ? D.start.tt : D.start.tabs)[i] : W ? D.start.wl[i] : D.start.fl[i], pos = o => lgTk(k) ? [o[0], o[1]] : [o.x, o.z];
  if (W) { const u = q.u; for (const [a, b] of lgWallZ(q.w)) for (let v = a + LG_WW / 2; v <= b - LG_WW / 2 + .001; v += .25) c.push([Math.abs(v - u), () => { q.u = +v.toFixed(2); }]); }
  else { const [x, z] = pos(q); for (let a = -2; a <= 2; a += .25) for (let b = -2; b <= 2; b += .25) c.push([Math.hypot(a, b), () => { if (lgTk(k)) { q[0] = +(x + a).toFixed(2); q[1] = +(z + b).toFixed(2); } else { q.x = +(x + a).toFixed(2); q.z = +(z + b).toFixed(2); lgInside(q); } }]); }
  const far = W ? (s.w === q.w ? Math.abs(s.u - q.u) : 2) : Math.hypot(pos(s)[0] - pos(q)[0], pos(s)[1] - pos(q)[1]), max = Math.min(2, far - .13);
  for (const [d, go] of c.sort((a, b) => a[0] - b[0])) { if (d > max) break; go(); if (!lgFitOne(LED.lay, k, LGTERR) && lgFit(LED.lay, LGTERR).ok) { lgAll(); return true; } }
  return false;
}
function lgArrUp(e) {
  const D = LED.drag; if (!D || D.id !== e.pointerId) return; LED.drag = null; const inBox = D.moved && overBox(e); boxHot(null);
  if (inBox && e.type !== 'pointercancel') { LED.lay = lgCopy(D.start); LED.sel = D.k; lgAll(); if (R3.lgArrAway()) { if (typeof sfx !== 'undefined') sfx.pop(); if (typeof arSync === 'function') arSync(); arCh(); } else { lgSay(); if (typeof lgArrNo === 'function') lgArrNo('keep2'); } return; }   // v42: dropped on the box
  if (!D.moved) { lgSay(); return; }
  if (!LED.ok && e.type !== 'pointercancel' && lgSlide(D)) { try { toast(t('lay_moved'), '↪️'); } catch (err) { /* ignore */ } LED.undo.push(D.start); if (LED.undo.length > 30) LED.undo.shift(); lgSay(); arCh(); return; }   // v44.1: like in the shop, it slides to the nearest free spot
  if (!LED.ok) { const why = LED.why; LED.lay = D.start; lgAll(); lgSay(); try { if (typeof lgArrNo === 'function') lgArrNo(why); } catch (err) { /* ignore */ } return; }   // it did not fit: back where it was
  LED.undo.push(D.start); if (LED.undo.length > 30) LED.undo.shift(); lgSay(); arCh();
}
/* ---------- the frame loop: about 30 frames a second while something moves; nothing while hidden ---------- */
/* v32: turn the room (shop and lounge) from the front (0) to the side (1.45): the turn buttons step between 4 views, a swipe on the empty floor turns it freely.
   Only the two open sides of the room ever face the camera, so no wall hides the room. The tap areas follow (placeAnchors). Each room keeps its own view on this device. */
const YAW = [0, .5, 1.0, 1.45], YMAX = 1.45;
let yawCur = .5, yawT = .5, yawKey = '', yawTm = 0;
const yawRoom = () => WHM ? 'wh' : LGM ? 'lg' : 'shop';   // v34: the warehouse turns too
const yawClamp = v => Math.max(0, Math.min(YMAX, v));
function yawSync() {
  const k = yawRoom(); if (k === yawKey) return; yawKey = k; let v = .5; ZM.z = 1; ZM.px = ZM.pz = 0;
  if (k) { try { const s = parseFloat(localStorage.getItem('myshop.yaw.' + k)); if (s >= 0 && s <= YMAX) v = s; } catch (e) { /* private mode */ } }
  yawCur = yawT = v; yawBtns();
}
function yawSave() { const k = yawRoom(); if (k) try { localStorage.setItem('myshop.yaw.' + k, yawT.toFixed(3)); } catch (e) { /* private mode */ } yawBtns(); }
function yawBtns() { const c = document.getElementById('fcamb'); if (c) c.classList.toggle('on', !!(R3.on && roomEl && roomEl.isConnected && yawRoom())); document.querySelectorAll('.fcam').forEach(b => { const d = +b.dataset.d * (WHM ? -1 : 1); b.classList.toggle('end', d < 0 ? yawT <= .01 : yawT >= YMAX - .01); }); }
R3.yawBtns = yawBtns;
const yawMoving = () => Math.abs(yawT - yawCur) > .002;
R3.turn = d => {
  yawSync(); if (!yawRoom() || !R3.on) return false;
  if (WHM) d = -d;                                       // v38: the warehouse is drawn as a mirror image: turning left must still turn it left
  const v = d > 0 ? YAW.find(q => q > yawT + .05) : [...YAW].reverse().find(q => q < yawT - .05);
  if (v == null) return false;
  yawT = v; if (reduce()) yawCur = v; yawSave(); need = Math.max(need, 2); kick(); return true;
};
R3.yaw = v => { yawSync(); if (v != null) { yawT = yawCur = yawClamp(v); yawSave(); need = Math.max(need, 2); kick(); } return { cur: +yawCur.toFixed(3), to: +yawT.toFixed(3), room: yawRoom() }; };   // for the tests
const SW = { id: null };
/* v34: zoom: ZM.z 1 (all the room) .. .45 (close); px/pz move the middle of a zoomed view (kept inside the room) */
const ZM = { z: 1, px: 0, pz: 0, ps: new Map(), p0: null };
function zmClamp(B) { const f = 1 - ZM.z, hx = (B.x1 - B.x0) / 2 * f, hz = (B.z1 - B.z0) / 2 * f; ZM.px = Math.max(-hx, Math.min(hx, ZM.px)); ZM.pz = Math.max(-hz, Math.min(hz, ZM.pz)); if (ZM.z >= .999) ZM.px = ZM.pz = 0; }
function zmSet(z) { ZM.z = Math.max(.45, Math.min(1, z)); if (ZM.z > .99) { ZM.z = 1; ZM.px = ZM.pz = 0; } need = Math.max(need, 2); kick(); zmBtns(); }
function zmBtns() { document.querySelectorAll('.fzoom').forEach(b => b.classList.toggle('end', +b.dataset.d > 0 ? ZM.z <= .46 : ZM.z >= 1)); }
/* v39: move the view left, right, up (further in) and down: a zoomed-out view zooms in a little first, so there is room to move */
R3.pan = (dx, dy) => {
  if (!R3.on || !yawRoom() || !cam) return null;
  if (ZM.z > .8) zmSet(.7);
  const r = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); r.y = 0; r.normalize(); const f = new THREE.Vector3(-r.z, 0, r.x), st = 1.1;
  ZM.px += (r.x * dx + f.x * dy) * st; ZM.pz += (r.z * dx + f.z * dy) * st; need = Math.max(need, 2); kick(); zmBtns();
  return { z: +ZM.z.toFixed(3), px: +ZM.px.toFixed(2), pz: +ZM.pz.toFixed(2) };
};
R3.zoom = d => { if (d === 0) zmSet(1); else if (d != null) zmSet(ZM.z * (d > 0 ? .8 : 1.25)); return { z: +ZM.z.toFixed(3), px: +ZM.px.toFixed(2), pz: +ZM.pz.toFixed(2) }; };
R3.zmBtns = zmBtns;
function zmPair() { const a = [...ZM.ps.values()]; return { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; }
function zmDown(e) {
  if (e.pointerType === 'mouse') return false;
  ZM.ps.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (ZM.ps.size !== 2) return false;
  SW.id = null; if (ED.drag && !ED.drag.moved) ED.drag = null; if (LED.drag) LED.drag = null;          // two fingers: no turning, no dragging
  ZM.p0 = Object.assign(zmPair(), { z: ZM.z, px: ZM.px, pz: ZM.pz }); return true;
}
function zmMove(e) {
  if (!ZM.ps.has(e.pointerId)) return false; ZM.ps.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ZM.ps.size !== 2 || !ZM.p0) return false;
  const q = zmPair(), P = ZM.p0; zmSet(P.z * P.d / Math.max(20, q.d));
  const h = roomEl.clientHeight || 300, wpp = 2 * camAt * Math.tan(cam.fov * Math.PI / 360) / h, dx = (q.x - P.x) * wpp, dy = (q.y - P.y) * wpp;
  const r = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); r.y = 0; r.normalize(); const f = new THREE.Vector3(-r.z, 0, r.x);   // the ground's right and its far side
  ZM.px = P.px - r.x * dx + f.x * dy; ZM.pz = P.pz - r.z * dx + f.z * dy; need = Math.max(need, 2); kick(); return true;
}
function zmUp(e) { ZM.ps.delete(e.pointerId); if (ZM.ps.size < 2) ZM.p0 = null; }
function zmWheel(e) { if (!R3.on || !yawRoom() || ST.on) return; e.preventDefault(); zmSet(ZM.z * (e.deltaY > 0 ? 1.1 : .9)); }
function swDown(e) {
  if (ST.on) return;                                                             // v43: the street view stands still
  if (LED.on && RN && e.target === RN.domElement && lgArrDown(e)) return;       // v33: the lounge's Arrange screen picks first
  if (zmDown(e)) return;                                                         // v34: a second finger: pinch to zoom
  if (e.button > 0 || !RN || e.target !== RN.domElement || (ED.on && (ED.drag || edPick(e)))) return; yawSync(); if (!yawRoom()) return;   // v34: in Arrange, the empty floor turns the room
  SW.id = e.pointerId; SW.x = e.clientX; SW.y = e.clientY; SW.y0 = yawT; SW.a0 = RVW.a; SW.moved = false;
}
function swMove(e) {
  if (zmMove(e)) return;
  if (LED.drag) { lgArrMove(e); return; }
  if (SW.id !== e.pointerId) return; const dx = e.clientX - SW.x;
  if (!SW.moved) { if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(e.clientY - SW.y)) return; SW.moved = true; try { roomEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
  if (LGM && RVW.k === 'river') { RVW.a = Math.max(-.75, Math.min(.75, (SW.a0 || 0) + dx / Math.max(240, roomEl.clientWidth) * 1.6)); need = Math.max(need, 2); kick(); return; }
  yawT = yawCur = yawClamp(SW.y0 - (WHM ? -dx : dx) / Math.max(240, roomEl.clientWidth) * 2.4);   // v38: the mirrored warehouse follows the finger too
  need = Math.max(need, 2); kick();
}
function swUp(e) { zmUp(e); if (LED.drag) { lgArrUp(e); return; } if (SW.id !== e.pointerId) return; SW.id = null; if (SW.moved) yawSave(); }
let camClear = false, camAt = 14.4, glide = null, camWas = '';
function frameCam(T) {
  const w = roomEl.clientWidth || 400, h = roomEl.clientHeight || 280; cam.aspect = w / h;
  if (LGM && RVW.k === 'river') {                           // v53: on the balcony, over the rail to the water and the hills; the finger turns the head
    const cx = .85, a = .2 + RVW.a + Math.sin(T * .2) * .02; cam.fov = h > w ? 64 : 56; cam.view = null; cam.position.set(cx, 2.35, 3.1); cam.lookAt(cx + Math.sin(a) * 12, -.1, 3.1 + Math.cos(a) * 12); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return;
  }
  if (roadView()) {                                       // v43: from the pavement: the whole front, a little from the side
    const x0 = LGM ? -4.7 : LAY.x0 - .7, x1 = LGM ? LGB.x1 + .6 : LAY.x1 + .6, cx = (x0 + x1) / 2, ty = h > w ? 1.7 : 1.9, lo = STZ.front + .5; let th = Math.tan(Math.PI / 12), d; const need2 = () => Math.max((x1 - x0) / 2 / (th * cam.aspect), h > w ? 0 : 3.05 / th) + .4, sw = Math.sin(T * .25) * .25;
    for (let f = 30; f <= 62; f += 2) { th = Math.tan(f * Math.PI / 360); cam.fov = f; d = need2(); if (-3.3 - d > lo) break; }      // v52: she stands on the far pavement; an upright phone has to look from further back: then the houses there are left out
    camClear = -3.3 - d <= lo; cam.view = null; cam.position.set(cx - 1.6 + sw, 2.3, -3.3 - d); cam.lookAt(cx - .2, ty, -3.2); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return;
  }
  cam.fov = 30; camClear = false; yawSync(); { const n = Math.max(1, Math.min(5, (T - yawTm) * 40)), d = yawT - yawCur, m = Math.max(Math.abs(d) * (1 - .78 ** n), .015 * n); yawTm = T; yawCur = Math.abs(d) <= m ? yawT : yawCur + Math.sign(d) * m; }
  // the camera stands still, so the tap areas of still things do not move; the Arrange screen looks from higher up and further back (View: from the side)
  // v19: a bigger room: the camera looks at its middle and stands further back
  const arr = ED.on && edArr(), B = WHM ? WHB : LGM ? S.lgArr || w <= 700 || w / h > 1.9 ? LGB : LGBB : arr || ROOM.edit || w > 700 ? LAY : { x0: LAY.x0, x1: LAY.x1, z0: LAY.z0, z1: useZ };      // v52: on a small screen the empty floor in front may lie off the picture: the things stay big enough to tap
                // v28: the lounge too                             // v24: the warehouse has its own room
  const ex = B.x1 - 4.4, ez = B.z1 - 3.4, k = 1 + (ex + ez) * .075;
  const a = WHM ? -yawCur : yawCur, d = (arr ? 20.5 : 13.5) * k, C0 = arr ? [.15, 1.1, .1] : WHM ? [.3, 1.5, -.3] : [-.3, 1.5, -.3], OX = WHM ? WHX : 0, OZ = WHM ? WHZ : 0, C = [C0[0] + ex / 2 + OX, C0[1], C0[2] + ez / 2 + OZ], hh = (arr ? 6.2 * 20.5 / 13.5 : 5) * k;   // v34: Arrange turns like the shop; the warehouse is seen from the other side (it lies left of the shop)
  cam.view = null; cam.position.set(C[0] + Math.sin(a) * d, C[1] + hh, C[2] + Math.cos(a) * d); cam.lookAt(C[0], C[1], C[2]); cam.updateProjectionMatrix();
  const strip = document.body.classList.contains('aron') && h >= window.innerHeight - 2 ? Math.min(.3, 104 / h) : 0;          // v42: while arranging sideways the room stands above the box strip
  // v23: a wide screen (phone sideways) showed only part of a big room: step back until the whole floor and the walls fit
  const V = new THREE.Vector3(), pts = [[B.x0 - .25, -.6, B.z1 + .25], [B.x1 + .25, -.6, B.z1 + .25], [B.x1 + .25, -.6, B.z0], [B.x0, 4.6, B.z0], [B.x1, 4.6, B.z0], [B.x0, 4.6, WHM || LGM ? B.z1 : 3.4]].map(q => [q[0] + OX, q[1], q[2] + OZ]);
  const off = () => Math.max(...pts.map(q => { V.set(q[0], q[1], q[2]).project(cam); return Math.max(Math.abs(V.x) / .97, Math.abs(V.y) / (.96 - strip)); }));
  cam.updateMatrixWorld();
  for (let m = 1.04, i = 0; i < 20 && off() > 1; i++, m += .04) { cam.position.set(C[0] + Math.sin(a) * d * m, C[1] + hh * m, C[2] + Math.cos(a) * d * m); cam.lookAt(C[0], C[1], C[2]); cam.updateMatrixWorld(); }
  // v34: zoom in (pinch, the wheel or the + - buttons) and move around a zoomed room with two fingers
  if (strip) cam.setViewOffset(w, h, 0, Math.round(strip * h * .42), w, h);
  if (ZM.z < .999) { zmClamp(WHM || LGM ? B : LAY); const X = C[0] + ZM.px, Z = C[2] + ZM.pz; cam.position.set(X + (cam.position.x - C[0]) * ZM.z, C[1] + (cam.position.y - C[1]) * ZM.z, Z + (cam.position.z - C[2]) * ZM.z); cam.lookAt(X, C[1], Z); cam.updateMatrixWorld(); }
  camAt = cam.position.distanceTo(_v.set(C[0], C[1], C[2]));
  /* v52: the shop and the warehouse are one building: the camera flies from one to the other */
  const k2 = yawRoom(); if (camWas !== k2) { glide = !reduce() && !ED.on && CAMP.k && camWas && ((camWas === 'shop' && k2 === 'wh') || (camWas === 'wh' && k2 === 'shop')) ? { t: T, p: CAMP.p.clone(), q: CAMP.q.clone() } : null; camWas = k2; }
  if (glide) { const u = (T - glide.t) / 1.1; if (u >= 1 || u < 0) glide = null; else { const e = u * u * (3 - 2 * u); cam.position.lerpVectors(glide.p, cam.position, e); _q.copy(cam.quaternion); cam.quaternion.slerpQuaternions(glide.q, _q, e); cam.updateMatrixWorld(); need = Math.max(need, 1); } }
  else { CAMP.p.copy(cam.position); CAMP.q.copy(cam.quaternion); CAMP.k = 1; }
}
/* the sun stands over whatever is on the screen, so its shadows stay fine there */
const CAMP = { p: new THREE.Vector3(), q: new THREE.Quaternion(), k: 0 }, _q = new THREE.Quaternion(); let sunKey = '';
function sunAt() {
  const k = LGM ? 'lg' + !!RL + RVW.k + LGB.x1 : ST.on ? 'st' : (WHM ? 'wh' : 'shop') + LAY.x1 + !!RL; if (k === sunKey + '') return; sunKey = k; const st = roadView(), d = st ? [-8, 9, -13] : LGM ? [-9, 7, 4] : RL ? [-9, 12, 8] : [-9, 7, 4], c = st ? [0, -6] : LGM ? [LGB.x1 / 2 - 2, 1.5] : WHM ? [WHX + 1, WHZ - .5] : [LAY.x1 / 2 - 2, 2.2], q = sun.shadow.camera, w = (RL ? 11 : 8) + (st ? 3 : 0) + (WHM ? 0 : 1.2) + (LGM ? Math.max(0, LGB.x1 - 7) * .4 : 0);
  sun.position.set(c[0] + d[0], d[1], c[1] + d[2]); sun.target.position.set(c[0], 0, c[1]); if (!sun.target.parent) scene.add(sun.target); sun.target.updateMatrixWorld(); lampL.position.set(WHM ? WHX : -.8, 4.1, WHM ? WHZ - .8 : -1.3); sun.shadow.normalBias = RL ? st ? .07 : .02 : 0; Object.assign(q, { left: -w, right: w, top: w, bottom: -w, far: 44 }); q.updateProjectionMatrix(); RN.shadowMap.needsUpdate = true;
}
function animWorld(now, T) {
  const K = keeper && keeper.userData;
  if (K) { K.body.position.y = Math.sin(T * 2) * .02; K.head.rotation.y = Math.sin(T * .6) * .15; const wave = (T % 9) < 2.2, ps = keeper.userData.pose;
    if (ps === 'cheer') { const up = wave ? 2.5 + Math.sin(T * 9) * .2 : .12; K.arms[1].rotation.z = up; K.arms[0].rotation.z = wave ? -up : -.12; K.arms[1].rotation.x = 0; if (wave) K.body.position.y += Math.abs(Math.sin(T * 9)) * .06; }
    else if (ps === 'thumbs') { K.arms[1].rotation.z = wave ? 1.2 : .12; K.arms[1].rotation.x = wave ? -1.1 + Math.sin(T * 5) * .08 : 0; }
    else { K.arms[1].rotation.z = wave ? 2.7 + Math.sin(T * 7) * .25 : .12; K.arms[1].rotation.x = wave ? -.25 : 0; }
    blink(K, T, 0); }
  if (G.vip && G.vip.visible) { const V = G.vip.userData; V.body.position.y = Math.max(0, Math.sin(T * 3.2)) * .1; blink(V, T, 2); }
  [...helpers.values()].forEach((o, i) => { const U = o.userData; if (o.visible && U.body) { U.body.position.y = Math.sin(T * 2 + i * 1.7) * .02; if (U.head) U.head.rotation.y = Math.sin(T * .5 + i) * .2; blink(U, T, 3 + i); } });
  if (G.fish) G.fish.forEach(f => { const p = T * .6 + f.userData.o; f.position.set(Math.sin(p) * .55, 1.1 + Math.sin(p * 2) * .12, Math.cos(p) * .15); f.rotation.y = Math.cos(p) > 0 ? 0 : Math.PI; });
  if (G.parrot) { const tk = !!roomEl.querySelector('.pswing.talk'); G.parrot.rotation.z = Math.sin(T * 1.6) * .06 * (tk ? 2 : 1); G.parrot.userData.S.talk = tk; }
  if (G.tree && G.tree.userData.bulbs) { const B = G.tree.userData.bulbs; B.cols.forEach((c, i) => B.im.setColorAt(i, ((T * 2 + i) | 0) % 3 ? c : B.dim)); B.im.instanceColor.needsUpdate = true; }
  if (G.lamps) G.lamps.forEach((l, i) => l.rotation.z = Math.sin(T * .8 + i) * .03);
  const open = roomEl.classList.contains('dopen') || G.atDoor; G.doorA = (G.doorA || 0) + ((open ? 1 : 0) - (G.doorA || 0)) * .15; if (G.door) G.door.rotation.y = G.doorA * 1.25;   // v28: the lounge can be drawn before the shop
  if (G.coins) { const k = (now - G.coins.t0) / 1100; if (k > 1) { G.coins.g.visible = false; G.coins = null; } else G.coins.g.children.forEach((c, i) => { const q = Math.max(0, k - i * .08) / .8; c.visible = q > 0 && q < 1; c.position.set(.15 + q * (.45 + (i % 2 ? .15 : -.15)), .35 + Math.sin(q * Math.PI) * .6, .35 + q * 1.1); c.rotation.z = T * 6 + i; }); }
}
R3.coins = () => { if (!G.reg || reduce()) return; if (!G.coinG) { G.coinG = grp(0, 0, 0, G.reg); for (let i = 0; i < 5; i++) { const c = add(CYL(.11, .11, .03, 18), GLOW('#FFC86A'), 0, 0, 0, G.coinG); c.rotation.x = Math.PI / 2; } } G.coinG.visible = true; G.coins = { g: G.coinG, t0: performance.now() }; kick(); };
let fpsT = 0;
function remount() {                                   // draw the room again without a full render (customers are drawn again)
  if (!document.querySelector('#room') || typeof roomMount !== 'function') return;
  const b = document.querySelector('#walkers'); if (b) b.innerHTML = ''; roomMount();
}
/* "Auto" look: if this phone draws fewer than about 20 pictures a second, switch to 3D light for this visit */
const costs = []; let realK = 1;
function slow(ms) {
  if (RL && RL.stats().busy) return; if (R3.light || (pref() !== 'auto' && !RL) || costs.length > 40) return;
  costs.push(ms); if (costs.length < 30) return;
  const m = costs.slice(6).sort((a, b) => a - b)[12];
  costs.length = 99;
  if (RL) { if (m > 28 && realK > .55) { realK *= .78; costs.length = 0; R3.refit(); } else if (m > 45 && pref() === 'auto') { costs.length = 0; R3.restart(); R3.autoFull = true; setTimeout(remount, 0); } return; }      // v50: first fewer dots, then the usual look
  if (m > 50) { R3.restart(); R3.autoLight = true; setTimeout(remount, 0); }
}
let holdT = 0;
R3.hold = ms => { holdT = performance.now() + ms; };
document.addEventListener('click', () => R3.hold(250), true);   // after a tap the game's work comes first (slow phones), then the room moves on
function loop(now) {
  raf = 0; if (!R3.on || !roomEl || !roomEl.isConnected || !visible) return;
  if (now < holdT) { setTimeout(kick, holdT - now + 5); return; }
  const busy = !reduce() && ((G.kp && G.kp.length) || people.size || pets.size || G.coins || roomEl.classList.contains('dopen') || Math.abs((G.doorA || 0) - .5) < .49 || SARA.cur || SARA.q.length || crewAdam.on || MATE.cur || MATE.q.length || SARA.door > .01 || WT.cur || (WHM && WT.q.length) || (LGM && (diners.size || (SCO && SCO.busy()) || LGD.a > 0 || LGW || (PARTY3 && PARTY3.X.on) || camMoving())) || yawMoving() || (ST.on && !R3.light) || (LGM && !!RVW.k));
  const moving = busy || (!reduce() && !ED.on && !!(keeper || G.fish || G.tree || ST.ps.length));      // idle life: the keeper blinks, the fish swim (fewer pictures a second)
  const gap = RL ? (busy ? 14 : 30) : busy ? (R3.light ? 40 : 31) : 66;
  if (moving && now - fpsT < gap && need <= 0) { raf = requestAnimationFrame(loop); return; }
  const real = Math.min(1, (now - clock.prev) / 1000), dt = Math.min(.1, real); clock.prev = now;
  if (busy && lastT && now - lastT < 400) slow(now - lastT); lastT = busy ? now : 0; if (!RN || !R3.on) return;
  fpsT = now; clock.t += dt; const T = clock.t;
  frameCam(T); camNear(dt); animParty(T); animWorld(now, T); animKids(T); animPeople(now, T, real); animPets(now, dt, T); animSara(now, T, real); animAdam(T); animMate(now, T); animWh(now, T); animDiners(now, T, real); animWalkBy(dt, T);
  stepPeople(Math.min(.3, real), cam); stepPets(dt); sunAt(); { const c = blkLive(); if (c) { c.look(roadView(), camClear); if (ST.on && c.mirror) c.mirror(cam, [G._shell, G._furn, G._face, G._street, G._join, G._wh]); } } if (RL) RL.draw(dt); else RN.render(scene, cam); placeAnchors(); if (ED.on) edTagPlace(); need--; R3.frames = (R3.frames || 0) + 1;
  if (moving || need > 0) raf = requestAnimationFrame(loop);
}

/* ---------- mounting: called by roomMount() after each render() ---------- */
R3.can = () => !R3.fail;
R3.mount = room => {
  if (!R3.can() || !init()) { R3.on = false; return false; }
  roomEl = room; R3.on = true;
  room.prepend(RN.domElement);
  const fit = () => { const w = room.clientWidth, h = room.clientHeight; if (!w || !h) return; const k = S.full ? Math.max(1, parseFloat(getComputedStyle(room).getPropertyValue('--fs')) || 1) : 1; RN.setPixelRatio(RL ? Math.min(Math.min(devicePixelRatio || 1, 2) * Math.min(k, 2), Math.sqrt(3.2e6 / (w * h))) * realK : Math.min(devicePixelRatio || 1, R3.light ? 1.25 : 2) * Math.min(k, 2)); RN.setSize(w, h, true); need = 2; kick(); };
  if (ro) ro.disconnect(); ro = new ResizeObserver(fit); ro.observe(room); fit(); R3.refit = fit;
  if (io) io.disconnect(); io = new IntersectionObserver(es => { visible = es[0].isIntersecting && !document.hidden; if (visible) kick(); }); io.observe(room);
  for (const [w, q] of people) if (!ROOM.walkers.includes(w) && !leaving(q)) { drop(q.o); people.delete(w); }
  sync(); anchors.length = 0; bindAnchors(); if (LGM) R3.lgBind(); edMount(room); need = 3; kick();
  room.addEventListener('pointerdown', swDown); room.addEventListener('pointermove', swMove); room.addEventListener('pointerup', swUp); room.addEventListener('pointercancel', swUp);   // v32: swipe to turn
  room.addEventListener('wheel', zmWheel, { passive: false });                    // v34: the mouse wheel zooms
  yawSync(); yawBtns();
  if (LGM && S.lgArr) R3.lgArr(true); else if (LED.on) R3.lgArr(false);           // v33
  room.classList.add('r3d'); room.classList.remove('r3wait');
  return true;
};
/* ---------- v18: the Arrange screen (Decor > Move): tap a thing, drag it on the floor or along the walls, turn it, undo ----------
   layout.js says where things may go; this part draws the grid, the green or red spot and the name tag, and moves the 3D parts. */
const EDC = { ok: '#22C55E', bad: '#EF4444' };
const edHelp = [];                                       // grid lines and the spot (not baked, not tappable)
const FADE = new WeakMap();
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), _p = new THREE.Vector3();
const PL = { floor: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), back: new THREE.Plane(new THREE.Vector3(0, 0, 1), -LAY.z0), left: new THREE.Plane(new THREE.Vector3(1, 0, 0), -LAY.x0) };
const edArr = () => !!(roomEl && roomEl.classList.contains('arr'));
const kindOf = k => ED.items && ED.items[k];
const isWallKind = k => kindOf(k) === 'wall' || kindOf(k) === 'shelf';
function edRay(e) { const r = roomEl.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); return ray; }
const shown = o => { for (let q = o; q; q = q.parent) if (q.visible === false) return false; return true; };
function edPick(e) {                                      // the thing under the finger (the chosen one wins when it is behind a faded thing)
  edRay(e); let first = null, faded = null;
  for (const h of ray.intersectObjects(scene.children.filter(o => !o.userData.ed), true)) {
    if (!shown(h.object)) continue;
    let o = h.object; while (o && !o.userData.lk && !o.userData.pk) o = o.parent;
    if (!o || o.userData.pk === 'shell') { if (!first) first = onWall(h.point); break; }   // the floor or a wall: nothing more in front of the finger
    if (!o.userData.lk) continue;                          // the door, the lamps, the shop sign: they stay
    const k = o === keeper ? 'counter' : o.userData.lk;
    if (k === ED.sel) return k;
    if (h.object.userData.faded) faded = faded || k; else first = first || k;
  }
  return first || faded;
}
function onWall(q) {                                      // a tap on the wall behind the open shelf (or right next to a wall thing) picks it
  const w = Math.abs(q.z - LAY.z0) < .15 ? 'b' : Math.abs(q.x - LAY.x0) < .15 ? 'l' : null; if (!w) return null;
  const u = w === 'b' ? q.x : q.z;
  for (const k in ED.lay) { const o = ED.lay[k], kind = kindOf(k); if (o.w !== w) continue;
    if (kind === 'wall' && Math.abs(u - o.u) < .45 && Math.abs(q.y - LWALL[w].y) < .45) return k;
    if (kind === 'shelf' && Math.abs(u - o.u) < 2.3 && q.y < 2.75) return k; }
  return null;
}
function edObjs(k) { const out = []; scene.traverse(o => { if (o.userData.lk === k && !o.userData.ed) out.push(o); }); return out; }
function edPlace(k) {                                     // move the 3D parts of k to where ED.lay says
  for (const o of edObjs(k)) place(o, o === keeper ? keeperAt(ED) : poseOf(ED, k));
  RN.shadowMap.needsUpdate = true; need = 2; kick();
}
function rrect(w, d, r) { const s = new THREE.Shape(), x = -w / 2, y = -d / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d); s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
function helper(o) { o.userData.ed = true; o.traverse(c => { c.userData.ed = true; }); scene.add(o); edHelp.push(o); return o; }
function edClear(all) { for (let i = edHelp.length - 1; i >= 0; i--) { const o = edHelp[i]; if (!all && o.userData.grid) continue; o.parent && o.parent.remove(o); o.traverse(c => { if (c.geometry) c.geometry.dispose(); if (c.material) c.material.dispose(); }); edHelp.splice(i, 1); } }
function edGrid() {
  if (edHelp.some(o => o.userData.grid)) return;
  const pts = [];
  for (let x = LAY.x0 + .5; x < LAY.x1 - .01; x += .5) pts.push(x, .02, LAY.z0, x, .02, LAY.z1);
  for (let z = LAY.z0 + .5; z < LAY.z1 - .01; z += .5) pts.push(LAY.x0, .02, z, LAY.x1, .02, z);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = helper(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .55, depthWrite: false }))); l.userData.grid = true; l.renderOrder = 4;
}
function edSpot() {                                       // the green or red spot under (or behind) the chosen thing
  edClear(false); const k = ED.sel; if (!k || !ED.lay[k]) return;
  const kind = kindOf(k), o = ED.lay[k], ok = !ED.why, c = ok ? EDC.ok : EDC.bad, g = new THREE.Group();
  let w, d;
  if (kind === 'wall') { w = LWW - .06; d = .62; } else { const b = layBox(kind, o); w = b[2] - b[0]; d = b[3] - b[1]; }
  const fill = new THREE.Mesh(new THREE.ShapeGeometry(rrect(w, d, .12)), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .34, depthWrite: false, side: THREE.DoubleSide }));
  const rs = rrect(w + .16, d + .16, .18); rs.holes.push(rrect(w, d, .12));
  const ring = new THREE.Mesh(new THREE.ShapeGeometry(rs), new THREE.MeshBasicMaterial({ color: ok ? '#FFFFFF' : '#FF6B6B', transparent: true, opacity: .95, depthWrite: false, side: THREE.DoubleSide }));
  g.add(fill, ring); ring.position.z = .002; g.renderOrder = 5; fill.renderOrder = 5; ring.renderOrder = 6;
  if (kind === 'wall') { const P = layPose('wall', o); g.position.set(P.x + (o.w === 'l' ? .02 : 0), P.y, P.z + (o.w === 'l' ? 0 : .02)); g.rotation.y = P.ry; }
  else { const b = layBox(kind, o); g.rotation.x = -Math.PI / 2; g.position.set((b[0] + b[2]) / 2, .03, (b[1] + b[3]) / 2); }
  helper(g);
}
/* things in front of the chosen one fade, so it can always be seen */
function fadeTo(o, on) {
  o.traverse(c => { if (!c.isMesh || c.userData.ed) return;
    if (on) { if (c.userData.faded) return; const m0 = c.material; let f = FADE.get(m0); if (!f) { f = m0.clone(); f.transparent = true; f.opacity = .25; f.depthWrite = false; FADE.set(m0, f); } c.userData.m0 = m0; c.material = f; c.userData.faded = true; c.castShadow0 = c.castShadow; }
    else if (c.userData.faded) { c.material = c.userData.m0; c.userData.faded = false; delete c.userData.m0; } });
}
const _bx = new THREE.Box3(), _bs = new THREE.Box2();
function scrBox(objs) {                                   // a thing's box on the screen, and how far it is from the camera
  _bs.makeEmpty(); let dist = 1e9;
  for (const o of objs) { _bx.setFromObject(o); if (_bx.isEmpty()) continue;
    for (const x of [_bx.min.x, _bx.max.x]) for (const y of [_bx.min.y, _bx.max.y]) for (const z of [_bx.min.z, _bx.max.z]) { _p.set(x, y, z).project(cam); _bs.expandByPoint({ x: _p.x, y: _p.y }); }
    _bx.getCenter(_p); dist = Math.min(dist, _p.distanceTo(cam.position)); }
  return { b: _bs.clone(), dist };
}
function edFade() {
  scene.traverse(o => { if (o.userData.lk) fadeTo(o, false); }); if (keeper) fadeTo(keeper, false);
  const k = ED.sel; if (!k) return;
  const me = scrBox(edObjs(k)), keys = new Set(); scene.traverse(o => { if (o.userData.lk && !o.userData.ed) keys.add(o.userData.lk); });
  keys.delete(k);
  for (const q of keys) { if (q === 'rug') continue; const ob = edObjs(q), s = scrBox(ob); if (!s.b.isEmpty() && !me.b.isEmpty() && s.b.intersectsBox(me.b) && s.dist < me.dist - .2) ob.forEach(o => fadeTo(o, true)); }
}
/* the name tag (or the red message) above the chosen thing; the hint line; the buttons under the room */
function edTagAt() { const ob = edObjs(ED.sel).filter(o => o !== keeper); _bx.makeEmpty(); ob.forEach(o => _bx.expandByObject(o)); if (_bx.isEmpty()) return null; const c = _bx.getCenter(new THREE.Vector3()); c.y = _bx.max.y + .15; return c; }
function edTagPlace() {
  const el = roomEl && roomEl.querySelector('.edtag'); if (!el) return;
  if (!ED.sel || !ED.tagAt) { el.hidden = true; return; }
  _p.copy(ED.tagAt).project(cam); const w = roomEl.clientWidth, h = roomEl.clientHeight, half = Math.min(w / 2 - 6, el.offsetWidth / 2 + 6);
  el.style.left = Math.max(half, Math.min(w - half, (_p.x + 1) / 2 * w)) + 'px'; el.style.top = Math.max(el.offsetHeight + 8, Math.min(h - 40, (1 - _p.y) / 2 * h)) + 'px'; el.hidden = false;
}
const WHY_E = { door: '🚪 ', keeper: '🧑‍💼 ', counter: '🚶 ', shelf: '🚶 ', over: '✋ ', wall: '✋ ' };
function edShow() {
  if (!edArr()) return;
  const k = ED.sel; ED.why = k && ED.lay[k] ? layWhy(ED.items, ED.lay, k) : null;
  edSpot(); edFade(); ED.tagAt = k ? edTagAt() : null;
  const tag = roomEl.querySelector('.edtag'), hint = roomEl.querySelector('.edhint');
  if (tag) { tag.classList.toggle('red', !!ED.why); tag.textContent = k ? (ED.why ? WHY_E[ED.why] + t('lay_' + (ED.why === 'counter' ? 'counterR' : ED.why === 'shelf' ? 'shelfR' : ED.why)) : layName(S.cur, k)) : ''; }
  if (hint) hint.textContent = !k ? '👆 ' + t('arrHint') : isWallKind(k) ? '↔ ' + t('arrWall') : '✋ ' + t('arrDrag');
  const bar = document.querySelector('.edbar');
  if (bar) { const turn = k && LFOOT[kindOf(k)] && LFOOT[kindOf(k)].turn;
    bar.querySelectorAll('[data-ed]').forEach(b => { const w = b.dataset.ed; b.hidden = w === 'view' || w === 'lays' || w === 'dice' ? !!k : w === 'undo' ? !k && !ED.undo.length : w === 'turn' ? !turn : w === 'away' ? !(k && layAwayOk(k)) : false; });
    const u = bar.querySelector('[data-ed=undo]'); if (u) u.disabled = !ED.undo.length; }
  edTagPlace(); need = 2; kick();
}
function edSel(k) { if (ED.sel === k) return; ED.sel = k; edShow(); }
/* the finger on the floor (or on a wall): where would the thing go? */
function edWallAt() {
  let best = null;
  for (const w of ['b', 'l']) { const q = ray.ray.intersectPlane(w === 'b' ? PL.back : PL.left, new THREE.Vector3()); if (!q) continue;
    const ok = w === 'b' ? q.x >= LAY.x0 - .2 && q.x <= LAY.x1 + .2 : q.z >= LAY.z0 - .2 && q.z <= LAY.z1 + .2; if (!ok) continue;
    const d = q.distanceTo(cam.position); if (!best || d < best.d) best = { w, u: w === 'b' ? q.x : q.z, d }; }
  return best;
}
function edCand(e) {
  const D = ED.drag, k = D.k, kind = kindOf(k); edRay(e);
  if (kind === 'wall' || kind === 'shelf') { const h = edWallAt(); if (!h) return null; return laySnap(kind, { w: h.w, u: h.u + (h.w === D.w0 ? D.off : 0) }); }
  if (!ray.ray.intersectPlane(PL.floor, _p)) return null;
  return laySnap(kind, { x: _p.x + D.off[0], z: _p.z + D.off[1], r: ED.lay[k].r || 0 });
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* v42: the box strip under the room: a thing dragged onto it goes into the box */
const overBox = e => { const b = document.querySelector('.edtray'); if (!b) return false; const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
function boxHot(e, ok) { const b = document.querySelector('.edtray'); if (b) b.classList.toggle('hot', !!(e && ok && overBox(e))); }
/* a thing from the box let go over the room: it goes where the finger is (or to the nearest free spot) */
R3.edDropAt = (k, x, y) => {
  if (!ED.on || !ED.lay[k]) return false; const kind = kindOf(k), start = Object.assign({}, ED.lay[k]); edRay({ clientX: x, clientY: y }); let c = null;
  if (kind === 'wall') { const h = edWallAt(); if (h) c = laySnap(kind, { w: h.w, u: h.u }); } else if (ray.ray.intersectPlane(PL.floor, _p)) c = laySnap(kind, { x: _p.x, z: _p.z, r: ED.lay[k].r || 0 });
  if (!c) return false; ED.lay[k] = c; ED.sel = k; edSettle(k, start); return true;
};
R3.edShuffle = () => {                                  // v42: the dice: everything on the floor goes somewhere else (Undo brings it back)
  if (!ED.on) return false; ED.undo.push(JSON.parse(JSON.stringify(ED.lay)));
  const ks = Object.keys(ED.lay).filter(k => kindOf(k) !== 'wall' && k !== 'shelf').sort(() => Math.random() - .5), W = LAY.x1 - LAY.x0, D = LAY.z1 - LAY.z0;
  for (const k of ks) { const old = ED.lay[k], turn = (LFOOT[kindOf(k)] || {}).turn, f = layFree(ED.items, ED.lay, k, laySnap(kindOf(k), { x: LAY.x0 + Math.random() * W, z: LAY.z0 + Math.random() * D, r: turn ? Math.floor(Math.random() * 4) : 0 })); ED.lay[k] = f || old; }
  ED.sel = null; Object.keys(ED.lay).forEach(k => edPlace(k)); edShow(); edSave(); return true;
};
function edDown(e) {
  if (!ED.on || e.button > 0 || ED.drag) return;
  const k = edPick(e);
  if (!k) { edSel(null); return; }
  e.preventDefault(); edSel(k);
  const kind = kindOf(k), o = ED.lay[k]; if (!o) return;
  const D = { id: e.pointerId, k, start: Object.assign({}, o), x: e.clientX, y: e.clientY, moved: false };
  edRay(e);
  if (kind === 'wall' || kind === 'shelf') { const h = edWallAt(); D.w0 = h ? h.w : o.w; D.off = h && h.w === o.w ? o.u - h.u : 0; }
  else { D.off = ray.ray.intersectPlane(PL.floor, _p) ? [o.x - _p.x, o.z - _p.z] : [0, 0]; }
  ED.drag = D; try { roomEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
}
function edMoveE(e) {
  const D = ED.drag; if (!D || e.pointerId !== D.id) return;
  if (!D.moved && Math.hypot(e.clientX - D.x, e.clientY - D.y) < 6) return;
  D.moved = true; e.preventDefault();
  boxHot(e, layAwayOk(D.k));
  const c = edCand(e); if (!c || same(c, ED.lay[D.k])) return;
  ED.lay[D.k] = c; edPlace(D.k); edShow();
}
function edUp(e) {
  const D = ED.drag; if (!D || e.pointerId !== D.id) return; ED.drag = null; const inBox = D.moved && overBox(e); boxHot(null);
  if (inBox && layAwayOk(D.k) && e.type !== 'pointercancel') { ED.lay[D.k] = D.start; ED.sel = D.k; edPlace(D.k); ACT.trayAway(); return; }   // v42: dropped on the box
  if (!D.moved || same(ED.lay[D.k], D.start)) { if (D.moved) { edPlace(D.k); edShow(); } return; }
  ED.undo.push(Object.assign({}, ED.lay, { [D.k]: D.start }));
  edSettle(D.k, D.start);
}
/* a thing let go on a red spot slides to the nearest free spot (or back, when there is none) */
function edSettle(k, back) {
  if (layWhy(ED.items, ED.lay, k)) {
    const f = layFree(ED.items, ED.lay, k, ED.lay[k]);
    if (f) { ED.lay[k] = f; if (typeof toast === 'function') toast(t('lay_moved'), '↪️'); }
    else { ED.lay[k] = back; if (typeof toast === 'function') toast(t('lay_full'), '✋'); }
  }
  if (typeof sfx !== 'undefined') sfx.pop();
  edPlace(k); edShow(); edSave();
}
let saveQ = Promise.resolve();
const arCh = () => { if (typeof arChanged === 'function') arChanged(); };
function edSave() {                                       // keep the new places (and the old 2D places for the classic room)
  const p = S.cur; if (!p) return;
  p.room.lay = JSON.parse(JSON.stringify(ED.lay));
  for (const k in ED.lay) if (/^(plant|nest)2?$/.test(k) && ED.lay[k].x != null) p.room.pos[k] = to2(ED.lay[k].x, ED.lay[k].z);
  saveQ = saveQ.then(() => saveP()).catch(err => { if (typeof failToast === 'function') failToast(err); });
  edRebuild(); arCh();
}
function edRebuild() {                                    // the walking grid and the parts' keys follow the new places
  scene.traverse(o => { if (o.userData.lk) fadeTo(o, false); }); if (keeper) fadeTo(keeper, false);
  sync(); bindAnchors(); edShow();
}
R3.edStart = () => {                                     // Decor > Move: the 3D room opens the Arrange screen
  const p = S.cur, L = layOf(p);
  ED.items = L.items; ED.lay = JSON.parse(JSON.stringify(L.lay)); ED.sel = null; ED.undo = []; ED.view = 0; ED.drag = null; ED.why = null; ED.on = true;
  if (scene) edClear(true);                             // the grid is drawn again for this room's size
  return true;
};
R3.edStop = () => {
  if (!ED.on) return; ED.on = false; ED.drag = null; ED.sel = null; ED.lay = null; edClear(true);
  if (scene) { scene.traverse(o => { if (o.userData.lk) fadeTo(o, false); }); if (keeper) fadeTo(keeper, false); }
  LO = null; loKey = '';
};
R3.edTurn = dir => {
  const k = ED.sel; if (!ED.on || !k || !(LFOOT[kindOf(k)] || {}).turn) return;
  const o = ED.lay[k], start = Object.assign({}, o);
  ED.undo.push(Object.assign({}, ED.lay));
  ED.lay[k] = laySnap(kindOf(k), { x: o.x, z: o.z, r: ((o.r || 0) + (dir < 0 ? 3 : 1)) % 4 });
  edSettle(k, start);
};
R3.edUndo = () => {
  if (!ED.on || !ED.undo.length) return;
  const prev = ED.undo.pop(), moved = Object.keys(prev).filter(k => !same(prev[k], ED.lay[k]));
  ED.lay = prev; moved.forEach(k => edPlace(k)); if (moved[0]) ED.sel = moved[0];
  if (typeof sfx !== 'undefined') sfx.pop(); edShow(); edSave();
};
R3.edReload = sel => {                                  // v19: a thing came out of the storage tray or went into it
  const p = S.cur, L = layOf(p, null, p.room.lay || ED.lay);     // v20: p.room.lay, where Put away has just moved the second plant up
  ED.items = L.items; ED.lay = JSON.parse(JSON.stringify(L.lay)); ED.undo = []; ED.sel = sel && ED.lay[sel] ? sel : null; ED.drag = null;
  p.room.lay = JSON.parse(JSON.stringify(ED.lay));
};
R3.edPreset = id => {                                   // v19: a ready-made layout (Undo brings the old one back)
  if (!ED.on) return; const p = S.cur;
  ED.undo.push(JSON.parse(JSON.stringify(ED.lay)));
  const L = layPreset(p, id, ED.lay); ED.lay = JSON.parse(JSON.stringify(L.lay)); ED.sel = null;
  Object.keys(ED.lay).forEach(k => edPlace(k)); edShow(); edSave();
};
R3.edView = () => { if (!ED.on) return; ED.view = ED.view ? 0 : 1; yawSync(); yawT = ED.view ? 1.0 : .5; if (reduce()) yawCur = yawT; yawSave(); need = 3; kick(); setTimeout(() => { edShow(); }, 400); };   // v34: View steps between the two usual angles (the turn buttons and a swipe do the rest)
R3.edState = () => ({ on: ED.on, sel: ED.sel, why: ED.why, view: ED.view, undo: ED.undo.length, lay: ED.lay && JSON.parse(JSON.stringify(ED.lay)), faded: (() => { const s = new Set(); scene.traverse(o => { if (o.userData.faded) { let q = o; while (q && !q.userData.lk && q !== keeper) q = q.parent; if (q) s.add(q === keeper ? 'keeper' : q.userData.lk); } }); return [...s]; })() });
R3.edScreen = k => { const ob = edObjs(k).filter(o => o !== keeper); if (!ob.length) return null; _bx.makeEmpty(); ob.forEach(o => _bx.expandByObject(o)); const c = _bx.getCenter(new THREE.Vector3()); if (k === 'rug') c.y = .05; c.project(cam); const r = roomEl.getBoundingClientRect(); return [r.left + (c.x + 1) / 2 * r.width, r.top + (1 - c.y) / 2 * r.height]; };   // for the tests
R3.edFloorAt = (x, z) => { _p.set(x, 0, z).project(cam); const r = roomEl.getBoundingClientRect(); return [r.left + (_p.x + 1) / 2 * r.width, r.top + (1 - _p.y) / 2 * r.height]; };   // for the tests
R3.edWallAt = (w, u, y) => { if (w === 'b') _p.set(u, y || 3, LAY.z0); else _p.set(LAY.x0, y || 3, u); _p.project(cam); const r = roomEl.getBoundingClientRect(); return [r.left + (_p.x + 1) / 2 * r.width, r.top + (1 - _p.y) / 2 * r.height]; };
function edMount(room) {
  if (!room.classList.contains('arr')) { if (ED.on) R3.edStop(); return; }
  if (!ED.on) R3.edStart();
  room.addEventListener('pointerdown', edDown); room.addEventListener('pointermove', edMoveE);
  room.addEventListener('pointerup', edUp); room.addEventListener('pointercancel', edUp);
  edGrid(); edShow();
}
R3.restart = () => {                                    // a new look was chosen on this device: start again with a new renderer
  cancelAnimationFrame(raf); raf = 0; wipe(); RL = null;
  if (ro) ro.disconnect(); if (io) io.disconnect();
  if (RN) { RN.domElement.remove(); RN.dispose(); try { RN.forceContextLoss(); } catch (e) { /* ignore */ } RN = null; }
  GC.forEach(g => g.dispose()); GC.clear(); MC.forEach(m => m.dispose()); MC.clear(); R3.on = false; R3.fail = false;
};
function wipe() {                                        // everything that stands in the scene goes; the next sync() builds it again
  for (const [, q] of people) drop(q.o); for (const [, q] of pets) drop(q.o); people.clear(); pets.clear();
  diners.forEach(d => d.ps.forEach(drop)); diners.clear(); helpers.forEach(drop); helpers.clear(); lgStaff3.forEach(drop); lgStaff3.clear(); LGW = null; if (SCO) { SCO.clear(); SCO = null; }   // v28: the diners (and the helpers) belong to the old scene
  if (keeper) drop(keeper); keeper = null; keeperKey = ''; for (const k in G) if (k[0] === '_' && G[k] && G[k].isObject3D) drop(G[k]); if (G.vip) drop(G.vip); ST.ps.forEach(q => drop(q.o)); ST.ps = []; ST.key = ''; if (PARTY3) { try { PARTY3.sync(null); } catch (e) { /* ignore */ } } PARTY3 = null;
  built = {}; G = {}; anchors.length = 0;
}
R3.petsOk = () => [...pets.values()].every(q => { const [i, j] = cell(q.o.position.x, q.o.position.z); return q.path || q.nap || !BLOCK[j * NX + i]; });   // for the tests: a resting pet stands on open floor
R3.lgDoorState = () => ({ n: diners.size, a: +LGD.a.toFixed(2), on: LGD.on, ry: G.lgDoor ? +G.lgDoor.rotation.y.toFixed(2) : null, sign: G.lgSign ? G.lgSign.userData.k : '' });
R3.doorState = () => G.door ? { ry: +G.door.rotation.y.toFixed(3), x: +G.door.position.x.toFixed(2) } : null;   // for the tests
R3.sigs = () => Object.assign({}, built);
R3.lgPaths = () => LG_T3.map((T, i) => { const P = lgPath(i, 0), I = P.filter(q => q[1] > -2.4 && Math.hypot(q[0] - T[0], q[1] - T[1]) > 1.6); return [I.length, Math.min(...I.map(q => lgNav().dist(...q)))]; });      // for the tests: the way to each table (points inside, nearest to a thing)
R3.party = () => { const X = PARTY3 ? PARTY3.X : { ppl: [], fl: [], bl: [] }, bad = [];      // v44: for the tests: the party now on screen
  X.ppl.forEach((q, i) => { const { x, z } = q.o.position; if (x < -3.8 || z < -2.8 || z > 3 || LG_T3.some(t => !lgOff(t) && Math.hypot(t[0] - x, t[1] - z) < .75) || (z < -1.75 && x < .4)) bad.push([i, +x.toFixed(2), +z.toFixed(2)]); });
  return { on: !!X.on, ppl: X.ppl.length, candles: X.fl.length, flames: X.fl.filter(f => f.visible).length, bal: X.bl.length, conf: !!(X.im && X.im.visible), dim: +(X.dim || 0).toFixed(2), cam: +PCF.toFixed(2), pcam: +PNF.toFixed(2), light: R3.light, bad }; };
R3.realState = () => RL ? Object.assign({ on: true, k: realK }, RL.stats()) : { on: false, want: R3.real, fail: !!R3.realFail };
R3.state = () => ({ real: R3.real, frames: R3.frames || 0, lgX1: LGB.x1, lgTabsN: (G.lgTabs || []).length, on: R3.on, light: R3.light, calls: RN ? RN.info.render.calls : 0, tris: RN ? RN.info.render.triangles : 0, parts: Object.keys(built), people: people.size, pets: pets.size, anchors: anchors.length, wh: WHM, lg: LGM, diners: [...diners.values()].map(d => ({ ph: d.ph, n: d.ps.length, vis: d.ps.filter(o => o.visible).length })), lgBuilt: !!(G._lg && G._lg.visible), lgStaff: [...lgStaff3.keys()].filter(k => lgStaff3.get(k).visible), lgW: !!LGW, lgTabs: G.lgTabs ? G.lgTabs.length : 0, whBuilt: WHM && !!(G._wh && G._wh.visible), helpers: [...helpers.keys()].filter(k => helpers.get(k).visible), whDoor: !!G.whDoor, whFlip: G._wh ? G._wh.scale.x : null, lgParty: !!G.lgParty, lgPfin: G.lgPfin || null, lgFun: (G.lgFl || []).filter(o => o.userData.fun).length });   // v34
R3.pref = pref;
/* tell room.js we are here: draw the shop again, now in 3D */
R3.ready = true;
/* loaded late (slow first visit, after the 4 second wait): switch to 3D now if this device can */
remount();
