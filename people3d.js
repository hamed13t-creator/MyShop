/* MyShop v17: people and pets for the 3D room, and the choices of the avatar maker.
   A look is a small object saved with the keeper (p.keeper) or a customer (c.look):
   { skin, hair, hc, top, tc, bottom, bc, shoes, hat, hatc, glasses, extra, xc }
   Every choice is a short id, so saves stay tiny; unknown ids fall back to the first choice. Original designs (toy figures). */
import * as THREE from './three.module.min.js';

export const LOOKS = {
  skin: ['#FFE0C8', '#F6CBA6', '#E7B48A', '#D09A6E', '#B47B52', '#8C5A3A', '#6B4430'],
  hair: ['short', 'buzz', 'spiky', 'bob', 'long', 'pony', 'buns', 'braids', 'curly', 'afro'],
  hc: ['#2A1A14', '#4A2C20', '#7C4A21', '#B5652B', '#E8A33D', '#F3D27A', '#9A9A9A', '#E85D8A', '#5B6CFF'],
  top: ['tee', 'stripes', 'hoodie', 'jacket', 'dress', 'abaya'],
  tc: ['#FF5A5F', '#FF9F1C', '#FFD23F', '#3DDC84', '#2EC4B6', '#4D9BFF', '#7C5CFF', '#FF7AA2', '#FFFFFF', '#2F3E66'],
  bottom: ['pants', 'shorts', 'skirt'],
  bc: ['#2F5DA8', '#334155', '#7C4A21', '#2F3E66', '#E8B57A', '#FF7AA2', '#3DDC84'],
  shoes: ['#FFFFFF', '#FF4D6D', '#FFD23F', '#4D9BFF', '#2A2A2A', '#3DDC84'],
  hat: ['none', 'cap', 'beanie', 'hijab', 'bow', 'band', 'headphones'],
  hatc: ['#FF5A5F', '#FFD23F', '#3DDC84', '#2EC4B6', '#4D9BFF', '#7C5CFF', '#FF7AA2', '#FFFFFF', '#2F3E66'],
  glasses: ['none', 'round', 'square', 'sun'],
  extra: ['none', 'scarf', 'backpack', 'bag'],
  xc: ['#FF5A5F', '#FFD23F', '#3DDC84', '#4D9BFF', '#7C5CFF', '#FF7AA2', '#FFFFFF'],
};
const HEXK = ['skin', 'hc', 'tc', 'bc', 'shoes', 'hatc', 'xc'];
const pick = (k, v) => (LOOKS[k].includes(v) || (HEXK.includes(k) && /^#[0-9a-f]{6}$/i.test(v || '')) ? v : LOOKS[k][0]);
export function normLook(o) { const L = {}; for (const k in LOOKS) L[k] = pick(k, (o || {})[k]); return L; }
export function randomLook(seed) {
  let h = seed >>> 0 || 1; const r = n => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) % n; };
  const L = {}; for (const k in LOOKS) L[k] = LOOKS[k][r(LOOKS[k].length)];
  if (r(3)) L.hat = 'none'; if (r(3)) L.glasses = 'none'; if (r(2)) L.extra = 'none';
  if (L.hat === 'hijab') { L.top = ['dress', 'abaya', 'jacket', 'hoodie'][r(4)]; L.bottom = 'pants'; }
  if (L.top === 'dress' || L.top === 'abaya') L.bottom = 'pants';
  return L;
}

export const hashStr = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/* a customer's look: the one the kid made, or one made from the customer's id and colour (always the same) */
export function lookFor(c) {
  if (c && c.look) return normLook(c.look);
  const L = randomLook(hashStr((c && (c.id || c.name)) || 'x'));
  if (c && /^#[0-9a-f]{6}$/i.test(c.color || '')) L.tc = c.color;
  return L;
}
/* the shopkeeper: the kid's own look; with the shop uniform the cap and apron take the shop colour */
export const KEEPER0 = { skin: '#F6CBA6', hair: 'short', hc: '#4A2C20', top: 'tee', tc: '#FFD23F', bottom: 'pants', bc: '#2F3E66', shoes: '#FFFFFF', hat: 'none', hatc: '#FF5A5F', glasses: 'none', extra: 'none', xc: '#FF5A5F' };
export const hexOf = c => { try { return '#' + new THREE.Color(String(c || '').trim() || '#FF5A5F').getHexString(); } catch (e) { return '#FF5A5F'; } };
export function keeperLook(p, accent) {
  const k = (p && p.keeper) || {}, L = normLook(k.look || KEEPER0), uni = k.uni !== false; accent = hexOf(accent);
  if (uni) { L.hat = 'cap'; L.hatc = accent; }
  return { look: L, opt: uni ? { apron: accent } : {} };
}

/* ---- tiny kit: shared geometries and materials ---- */
const GC = new Map(), MC = new Map();
const geo = (k, f) => { let g = GC.get(k); if (!g) { g = f(); GC.set(k, g); } return g; };
const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); let m = MC.get(k); if (!m) { m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .75 }, o || {})); MC.set(k, m); } return m; };
const GL = c => { const k = 'gl' + c; let m = MC.get(k); if (!m) { m = new THREE.MeshBasicMaterial({ color: c }); MC.set(k, m); } return m; };
const grp = (x, y, z, p) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); if (p) p.add(g); return g; };
const add = (g, m, x, y, z, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
const part = g => { g.userData.part = true; return g; };
function rbox(w, h, d, r, s) {
  s = (s || 2) * 2 + 1; r = Math.min(w / 2, h / 2, d / 2, r);
  const g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), P = g.attributes.position.array, N = g.attributes.normal.array;
  const b = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), v = new THREE.Vector3(), n = new THREE.Vector3(), hs = .5 / s;
  for (let i = 0; i < P.length; i += 3) { v.fromArray(P, i); n.copy(v); n.x -= Math.sign(n.x) * hs; n.y -= Math.sign(n.y) * hs; n.z -= Math.sign(n.z) * hs; n.normalize();
    P[i] = b.x * Math.sign(v.x) + n.x * r; P[i + 1] = b.y * Math.sign(v.y) + n.y * r; P[i + 2] = b.z * Math.sign(v.z) + n.z * r; N[i] = n.x; N[i + 1] = n.y; N[i + 2] = n.z; }
  return g;
}
const RB = (w, h, d, r) => geo('rb' + [w, h, d, r], () => rbox(w, h, d, r == null ? Math.min(w, h, d) * .3 : r));
const SPH = (r, a, b, p0, pl, t0, tl) => geo('s' + [r, a, b, p0, pl, t0, tl], () => new THREE.SphereGeometry(r, a || 16, b || 12, p0 || 0, pl == null ? Math.PI * 2 : pl, t0 || 0, tl == null ? Math.PI : tl));
const CYL = (t, b, h, s, o) => geo('c' + [t, b, h, s, o], () => new THREE.CylinderGeometry(t, b, h, s || 16, 1, !!o));
const CONE = (r, h, s) => geo('k' + [r, h, s], () => new THREE.ConeGeometry(r, h, s || 12));
const TOR = (r, t, a, b, arc) => geo('t' + [r, t, a, b, arc], () => new THREE.TorusGeometry(r, t, a || 8, b || 20, arc || Math.PI * 2));
const CAP = (r, l, a, b) => geo('p' + [r, l, a, b], () => new THREE.CapsuleGeometry(r, l, a || 4, b || 12));
const LATHE = (k, pts, seg) => geo('l' + k, () => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(pts.length * 5), seg || 22));
const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

/* torso shapes (radius, height), turned on a lathe and flattened front to back */
const TORSO = {
  tee: [[0, .5], [.25, .5], [.28, .58], [.27, .72], [.25, .84], [.28, .97], [.31, 1.07], [.29, 1.15], [.16, 1.2], [0, 1.21]],
  dress: [[0, .3], [.43, .31], [.44, .36], [.36, .58], [.27, .8], [.26, .95], [.31, 1.07], [.29, 1.15], [.16, 1.2], [0, 1.21]],
  abaya: [[0, .07], [.42, .08], [.43, .13], [.37, .45], [.3, .78], [.28, .95], [.32, 1.07], [.3, 1.15], [.16, 1.2], [0, 1.21]],
};
const HEAD = { w: .74, h: .7, d: .68 };

/* a person: returns a group with userData {body, head, arms, legs, eyes} for the animations */
export function buildPerson(look, opt) {
  const L = normLook(look), o = opt || {}, k = grp(), body = part(grp(0, 0, 0, k));
  const skin = M(L.skin), hair = M(L.hc), top = M(L.tc), bot = M(L.bc);
  const long = L.top === 'dress' || L.top === 'abaya';
  // legs and shoes
  const legs = [-1, 1].map(s => { const lg = part(grp(s * .12, .52, 0, body));
    if (L.bottom === 'shorts' && !long) { add(CAP(.095, .06, 4, 10), bot, 0, -.08, 0, lg); add(CAP(.075, .2, 4, 10), skin, 0, -.28, 0, lg); }
    else add(CAP(.09, .28, 4, 10), long ? M(shade(L.bc, .9)) : (L.bottom === 'skirt' ? skin : bot), 0, -.24, 0, lg);
    const sh = add(RB(.19, .12, .3, .06), M(L.shoes), 0, -.46, .05, lg); add(RB(.2, .03, .31, .015), M(shade(L.shoes, .8)), 0, -.515, .05, lg); return lg; });
  // body
  if (long) { const t = add(LATHE(L.top, TORSO[L.top]), top, 0, 0, 0, body); t.scale.z = .82; }
  else {
    const t = add(LATHE('tee', TORSO.tee), top, 0, 0, 0, body); t.scale.z = .8;
    if (L.top === 'stripes') [.66, .8, .94].forEach(y => { const r = add(TOR(.275, .022, 6, 24), M('#FFFFFF'), 0, y, 0, body); r.rotation.x = Math.PI / 2; r.scale.y = .8; });
    if (L.top === 'hoodie') { add(TOR(.18, .08, 8, 18), top, 0, 1.17, -.13, body).rotation.x = Math.PI / 2 + .5; add(RB(.34, .15, .05, .05), M(shade(L.tc, .85)), 0, .68, .23, body);
      [-1, 1].forEach(s => add(CYL(.012, .012, .16, 4), M('#FFFFFF'), s * .06, 1.04, .25, body)); }
    if (L.top === 'jacket') { add(RB(.05, .58, .03, .02), M(shade(L.tc, .7)), 0, .84, .24, body); [-1, 1].forEach(s => add(RB(.14, .2, .04, .04), M(shade(L.tc, .85)), s * .1, 1.08, .23, body).rotation.z = s * .5); add(RB(.15, .14, .03, .03), M('#FFFFFF'), 0, 1.06, .22, body); }
    if (L.bottom === 'skirt') { const sk = add(LATHE('skirt', [[0, .42], [.36, .43], [.37, .47], [.3, .58], [.27, .64], [0, .65]]), bot, 0, 0, 0, body); sk.scale.z = .85; }
    else { const w = add(LATHE('waist', [[0, .5], [.27, .5], [.28, .54], [.27, .6], [0, .6]]), bot, 0, 0, 0, body); w.scale.z = .8; }
  }
  add(CYL(.09, .1, .18, 12), skin, 0, 1.26, 0, body);
  // arms: sleeve, then the hand
  const arms = [-1, 1].map(s => { const a = part(grp(s * .31, 1.06, 0, body)); a.rotation.z = s * .14;
    const sleeveLong = L.top !== 'tee' && L.top !== 'stripes' && L.top !== 'dress';
    add(CAP(.08, sleeveLong ? .26 : .08, 4, 10), top, 0, sleeveLong ? -.2 : -.08, 0, a);
    if (!sleeveLong) add(CAP(.066, .2, 4, 10), skin, 0, -.27, 0, a);
    add(SPH(.088, 12, 10), skin, 0, -.45, .01, a).scale.set(1, 1.1, .85); return a; });
  // head
  const head = part(grp(0, 1.66, 0, body));
  add(RB(HEAD.w, HEAD.h, HEAD.d, .29), skin, 0, 0, 0, head);
  if (L.hat !== 'hijab') [-1, 1].forEach(s => add(SPH(.085, 10, 8), skin, s * .37, -.04, 0, head).scale.set(.5, .95, .75));
  const eyes = part(grp(0, .01, 0, head)), dark = M('#2B2238', { roughness: .35 });
  [-.14, .14].forEach(x => { add(SPH(.058, 12, 10), dark, x, 0, .335, eyes).scale.set(.95, 1.3, .5); add(SPH(.019, 6, 4), GL('#FFFFFF'), x + .02, .032, .36, eyes); add(SPH(.01, 4, 3), GL('#FFFFFF'), x - .014, -.02, .36, eyes); });
  const ck = M(mix(L.skin, '#FF8C7A', .5));
  [-1, 1].forEach(s => add(SPH(.07, 10, 8), ck, s * (L.hat === 'hijab' ? .18 : .23), -.12, .325, head).scale.z = .28);
  add(TOR(.05, .015, 5, 12, Math.PI), M('#7A2E2E'), 0, -.13, .337, head).rotation.z = Math.PI;
  add(SPH(.035, 8, 6), M(shade(L.skin, .88)), 0, -.055, .345, head);
  const brow = M(L.hair === 'buzz' ? shade(L.hc, .8) : L.hc);
  [-1, 1].forEach(s => add(CAP(.017, .08, 2, 6), brow, s * .14, .12, .33, head).rotation.z = Math.PI / 2 + s * .12);
  hairOf(L, head, hair);
  hatOf(L, head, body);
  if (L.glasses !== 'none') glassesOf(L, head);
  if (L.extra === 'scarf') { const r = add(TOR(.18, .065, 8, 20), M(L.xc), 0, 1.21, 0, body); r.rotation.x = Math.PI / 2; add(RB(.12, .3, .05, .04), M(L.xc), .12, 1.03, .23, body).rotation.z = .15; }
  if (L.extra === 'backpack') { add(RB(.42, .48, .2, .1), M(L.xc), 0, .88, -.3, body); add(RB(.3, .18, .06, .05), M(shade(L.xc, .85)), 0, .76, -.41, body); [-1, 1].forEach(s => add(RB(.05, .5, .04, .02), M(shade(L.xc, .7)), s * .15, .9, .2, body)); }
  if (L.extra === 'bag') { const b = grp(0, 0, 0, arms[1]); add(RB(.22, .24, .1, .05), M(L.xc), .02, -.62, .05, b); add(TOR(.07, .015, 5, 12, Math.PI), M(shade(L.xc, .7)), .02, -.5, .05, b); }
  if (o.apron) { const ap = add(geo('apron', () => new THREE.LatheGeometry(new THREE.SplineCurve([[.3, .5], [.31, .56], [.3, .72], [.28, .84], [.3, .98]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(25), 16, -1.15, 2.3)), M(o.apron, { side: THREE.DoubleSide }), 0, 0, 0, body); ap.scale.set(1.04, 1, .84);   // a wrap that hugs the body
    add(TOR(.15, .02, 6, 16, Math.PI), M(o.apron), 0, 1.0, .1, body).rotation.x = -.3; add(RB(.2, .12, .03, .03), M(shade(o.apron, .85)), 0, .72, .25, body); }
  if (o.crown) { const c = grp(0, .44, 0, head); add(CYL(.2, .18, .14, 10, true), M('#FBBF24', { side: THREE.DoubleSide }), 0, 0, 0, c); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(SPH(.035, 6, 4), M('#EF4444'), Math.cos(a) * .19, .1, Math.sin(a) * .19, c); } }
  if (o.badge && L.hat === 'cap') { const p = new THREE.Mesh(geo('badge', () => new THREE.CircleGeometry(.1, 20)), new THREE.MeshBasicMaterial({ map: o.badge, transparent: true })); p.position.set(0, .29, .37); p.rotation.x = -.5; head.add(p); }
  k.userData = { body, head, arms, legs, eyes, look: L };
  return k;
}
/* hair: caps cut from a sphere around the head, so it hugs the head instead of looking like a box */
function cap(head, mat, tl, open, sx, sy, sz, y, z) {           // tl: how far down (0 top .. PI chin); open: the face gap (radians)
  const p0 = Math.PI / 2 + open / 2, g = SPH(.5, 28, 18, p0, Math.PI * 2 - open, 0, tl);
  const m = add(g, M('#' + mat.color.getHexString(), { side: THREE.DoubleSide }), 0, y == null ? .02 : y, z || -.01, head); m.scale.set(sx || .82, sy || .78, sz || .77); return m;
}
function hairOf(L, head, hair) {
  const st = L.hat === 'hijab' ? 'hidden' : L.hair, hatOn = L.hat === 'cap' || L.hat === 'beanie', F = (x, y, z, r, rx, rz) => { if (hatOn) return null; const f = add(SPH(r, 14, 10), hair, x, y, z, head); f.scale.set(1.6, .55, .7); f.rotation.set(rx || 0, 0, rz || 0); return f; };
  if (st === 'hidden') return;
  if (st === 'buzz') { cap(head, hair, 1.2, 0, .8, .77, .755, .03); cap(head, hair, 1.9, 2.6, .79, .76, .755, 0); add(SPH(.3, 16, 10), hair, 0, .2, .16, head).scale.set(1.22, .3, .62); return; }
  if (st === 'short' || st === 'spiky' || st === 'pony' || st === 'buns') {
    cap(head, hair, 1.15, 0, .81, .77, .76, .03); cap(head, hair, 2.0, 2.6, .8, .78, .76, 0);
    if (st === 'short') { F(-.1, .25, .3, .14, .3, .25); F(.15, .27, .29, .1, .3, -.3); }
    if (st === 'spiky' && !hatOn) for (let i = 0; i < 7; i++) { const a = (i - 3) * .32; const c = add(CONE(.09, .22, 6), hair, Math.sin(a) * .26, .38 + Math.cos(a) * .02, .05 - Math.abs(a) * .06, head); c.rotation.set(-.3, 0, -a * .9); }
    if (st === 'pony') { F(0, .26, .3, .14, .3, 0); const p = add(CAP(.1, .32, 4, 10), hair, 0, -.04, -.44, head); p.rotation.x = .45; add(SPH(.055, 8, 6), M('#FF4D6D'), 0, .17, -.4, head); }
    if (st === 'buns') { F(0, .26, .3, .14, .3, 0); [-1, 1].forEach(s => { add(SPH(.15, 14, 10), hair, s * .27, .36, -.08, head); add(TOR(.09, .025, 6, 14), M('#FFD23F'), s * .23, .3, -.06, head).rotation.set(1.1, 0, s * .6); }); }
    return;
  }
  if (st === 'bob' || st === 'long' || st === 'braids') {
    cap(head, hair, 1.25, 0, .83, .8, .78, .04); cap(head, hair, 2.25, 2.3, .85, .84, .8, -.02);
    F(-.05, .24, .31, .17, .35, .15);
    if (st === 'long') { const b = add(RB(.74, .62, .16, .08), hair, 0, -.45, -.26, head); b.rotation.x = .12; [-1, 1].forEach(s => add(RB(.15, .5, .14, .07), hair, s * .34, -.38, -.06, head)); }
    if (st === 'braids') [-1, 1].forEach(s => { for (let i = 0; i < 5; i++) add(SPH(.07 - i * .005, 10, 8), hair, s * .32, -.28 - i * .12, .08 + i * .02, head); add(SPH(.04, 6, 4), M('#FF4D6D'), s * .32, -.86, .17, head); });
    return;
  }
  if (st === 'curly' || st === 'afro') {
    const big = st === 'afro' ? 1.25 : 1;
    if (hatOn) {                                                // under a cap or a beanie: curls show around it, not through it
      cap(head, hair, 2.0, 2.6, .8, .78, .76, 0);
      for (let i = 0; i < 9; i++) { const a = Math.PI * (.05 + i / 8 * .9); add(SPH(.13 * big, 12, 10), hair, Math.cos(a) * .36 * big, .02 - Math.sin(a) * .02, -Math.sin(a) * .3 * big, head); }
      return;
    }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = (i % 2 ? .3 : .22) * big; if (Math.sin(a) > .55) continue; add(SPH(.15 * big, 12, 10), hair, Math.cos(a) * rr, .3 + (i % 3) * .03, Math.sin(a) * rr * .9 - .08, head); }
    [-1, 1].forEach(s => add(SPH(.15 * big, 12, 10), hair, s * .36 * big, .1, -.12, head)); add(SPH(.2 * big, 12, 10), hair, 0, .1, -.3, head);
    [-.18, 0, .18].forEach(x => add(SPH(.1, 10, 8), hair, x, .28, .25, head));
  }
}
function hatOf(L, head, body) {
  const c = M(L.hatc);
  if (L.hat === 'cap') { add(SPH(.44, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, .14, -.02, head).scale.set(1, .6, 1); add(RB(.5, .045, .3, .02), c, 0, .15, .42, head).rotation.x = -.1; add(SPH(.045, 8, 6), M(shade(L.hatc, .8)), 0, .41, -.02, head); }
  if (L.hat === 'beanie') { add(SPH(.43, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, .12, -.02, head).scale.set(1, .85, .98); const r = add(TOR(.4, .06, 8, 26), M(shade(L.hatc, .85)), 0, .13, -.02, head); r.rotation.x = Math.PI / 2; r.scale.y = .95; add(SPH(.09, 10, 8), M('#FFFFFF'), 0, .52, -.02, head); }
  if (L.hat === 'bow') { const b = grp(.2, .33, .12, head); b.rotation.z = -.4; [-1, 1].forEach(s => add(CONE(.08, .16, 8), c, s * .09, 0, 0, b).rotation.z = s * Math.PI / 2); add(SPH(.045, 8, 6), c, 0, 0, 0, b); }
  if (L.hat === 'band') { const big = L.hair === 'afro' ? 1.3 : L.hair === 'curly' || L.hair === 'buns' ? 1.15 : 1, r = add(TOR(.4 * big, .04, 6, 28, Math.PI * 1.1), c, 0, .08, .02, head); r.rotation.set(-.45, 0, -Math.PI * .05); r.scale.set(.98, .95, 1); }   // ear to ear over the top
  if (L.hat === 'headphones') { const r = add(TOR(.42, .03, 6, 26, Math.PI), M('#2F3E66'), 0, .02, 0, head); [-1, 1].forEach(s => add(CYL(.11, .11, .08, 16), c, s * .41, -.02, 0, head).rotation.z = Math.PI / 2); }
  if (L.hat === 'hijab') {
    cap(head, c, 2.45, 1.55, .9, .88, .84, .03, -.03);                 // around the head, the face stays open
    const fr = add(TOR(.34, .035, 8, 28, Math.PI * 1.4), M(shade(L.hatc, .88)), 0, -.02, .19, head); fr.rotation.z = -Math.PI * .2; fr.scale.set(1, 1.08, .5);
    const d = add(LATHE('drape', [[0, 1.0], [.38, 1.0], [.4, 1.06], [.33, 1.2], [.2, 1.34], [0, 1.35]]), c, 0, 0, 0, body); d.scale.z = .86;
  }
}
function glassesOf(L, head) {
  const fr = M(L.glasses === 'sun' ? '#1F2937' : L.glasses === 'square' ? '#2F3E66' : '#B45309', { roughness: .4 });
  [-1, 1].forEach(s => { const x = s * .145;
    if (L.glasses === 'square') { add(RB(.17, .14, .02, .03), fr, x, .01, .35, head); add(RB(.13, .1, .021, .02), M('#DFF3FF', { transparent: true, opacity: .35 }), x, .01, .352, head); }
    else { add(TOR(.075, .016, 6, 18), fr, x, .01, .35, head); if (L.glasses === 'sun') add(CYL(.072, .072, .01, 18), M('#1F2937', { roughness: .2 }), x, .01, .352, head).rotation.x = Math.PI / 2; }
    add(CYL(.01, .01, .3, 4), fr, s * .23, .02, .2, head).rotation.x = Math.PI / 2; });
  add(CYL(.01, .01, .08, 4), fr, 0, .03, .35, head).rotation.z = Math.PI / 2;
}

/* pets (v17): rounder toy animals with shiny eyes, a nose, a collar for cat and dog */
export function buildPet(id, opt) {
  const g = grp(), U = {}, o = opt || {}, eye = (p, x, y, z, r) => { add(SPH(r, 10, 8), M('#2B2238', { roughness: .3 }), x, y, z, p).scale.set(1, 1.25, .6); add(SPH(r * .35, 6, 4), GL('#FFFFFF'), x + r * .35, y + r * .4, z + r * .45, p); };
  if (id === 'pet_cat') { const m = M(o.c || '#FF9F45'), lt = M('#FFE3C2'), st = M(shade(o.c || '#FF9F45', .8));
    U.body = part(grp(0, 0, 0, g)); add(SPH(.36, 18, 14), m, 0, .34, -.05, U.body).scale.set(1, .95, 1.2); add(SPH(.22, 14, 10), lt, 0, .32, .18, U.body).scale.set(1, 1.1, .7);
    [-.3, -.12, .06].forEach(z => add(TOR(.33, .035, 6, 20, Math.PI), st, 0, .36, z, U.body).scale.set(1, .95, 1));
    [[-.15, .25], [.15, .25]].forEach(([x, z]) => add(SPH(.09, 10, 8), lt, x, .07, z, U.body).scale.set(1, .7, 1.3));
    add(TOR(.2, .03, 6, 20), M(o.collar || '#E63946'), 0, .6, .1, U.body).rotation.x = Math.PI / 2 - .3; add(SPH(.04, 8, 6), M('#FFD23F', { metalness: .5, roughness: .3 }), 0, .53, .29, U.body);
    U.head = part(grp(0, .82, .16, g)); add(SPH(.3, 18, 14), m, 0, 0, 0, U.head).scale.set(1.1, .95, .95); add(SPH(.14, 12, 10), lt, 0, -.09, .2, U.head).scale.set(1.3, .8, .7);
    [-1, 1].forEach(s => { add(CONE(.11, .22, 4), m, s * .19, .27, 0, U.head).rotation.set(0, Math.PI / 4, -s * .25); add(CONE(.06, .13, 4), M('#FFB4C8'), s * .19, .25, .03, U.head).rotation.set(0, Math.PI / 4, -s * .25); });
    eye(U.head, -.12, .03, .25, .055); eye(U.head, .12, .03, .25, .055); add(SPH(.035, 8, 6), M('#FF6B8A'), 0, -.05, .3, U.head).scale.set(1.2, .8, .8);
    [-1, 1].forEach(s => [-.02, .03].forEach(y => add(CYL(.004, .004, .2, 3), M('#FFFFFF'), s * .2, -.07 + y, .24, U.head).rotation.z = Math.PI / 2 + s * y * 4));
    U.tail = part(grp(0, .25, -.45, g)); add(geo('cattail2', () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, .25, -.22), new THREE.Vector3(0, .6, -.15), new THREE.Vector3(0, .75, .05)]), 14, .065, 8)), m, 0, 0, 0, U.tail); }
  else if (id === 'pet_dog') { const m = M(o.c || '#F5E1C8'), d = M('#B07A4F');
    U.body = part(grp(0, 0, 0, g)); add(CAP(.24, .36, 6, 14), m, 0, .44, 0, U.body).rotation.x = Math.PI / 2; add(SPH(.15, 10, 8), d, .08, .58, -.1, U.body).scale.set(1, .5, 1.2);
    [[-.14, .2], [.14, .2], [-.14, -.2], [.14, -.2]].forEach(([x, z]) => { add(CAP(.075, .18, 4, 8), m, x, .17, z, U.body); add(SPH(.08, 8, 6), M('#FFFFFF'), x, .04, z + .03, U.body).scale.set(1, .6, 1.2); });
    add(TOR(.17, .035, 6, 20), M(o.collar || '#4D9BFF'), 0, .6, .3, U.body).rotation.x = Math.PI / 2 - .6; add(CYL(.05, .05, .015, 12), M('#FFD23F', { metalness: .5, roughness: .3 }), 0, .5, .43, U.body).rotation.x = Math.PI / 2;
    U.head = part(grp(0, .76, .36, g)); add(RB(.44, .38, .38, .17), m, 0, 0, 0, U.head); add(RB(.24, .17, .2, .08), M('#FFF4E6'), 0, -.08, .22, U.head); add(SPH(.055, 8, 6), M('#2B2238'), 0, -.02, .33, U.head).scale.set(1.2, .9, .8);
    add(TOR(.04, .012, 4, 10, Math.PI), M('#7A2E2E'), 0, -.12, .32, U.head).rotation.z = Math.PI;
    eye(U.head, -.11, .07, .19, .045); eye(U.head, .11, .07, .19, .045);
    [-1, 1].forEach(s => { const e = add(RB(.13, .3, .07, .05), d, s * .24, -.04, -.02, U.head); e.rotation.z = s * .3; });
    U.tail = part(grp(0, .52, -.4, g)); add(CAP(.04, .2, 4, 6), d, 0, .1, 0, U.tail).rotation.x = -.6; }
  else if (id === 'pet_bunny') { const m = M('#F8FAFC'), p = M('#FFB4C8');
    U.body = part(grp(0, 0, 0, g)); add(SPH(.3, 16, 12), m, 0, .3, -.05, U.body).scale.set(1, .95, 1.15); add(SPH(.11, 10, 8), m, 0, .32, -.42, U.body);
    [[-.13, .18], [.13, .18]].forEach(([x, z]) => add(SPH(.08, 8, 6), m, x, .06, z, U.body).scale.set(1, .6, 1.4));
    U.head = part(grp(0, .62, .2, g)); add(SPH(.22, 16, 12), m, 0, 0, 0, U.head).scale.set(1.05, .95, 1);
    [-1, 1].forEach(s => { add(CAP(.065, .3, 4, 8), m, s * .09, .33, -.03, U.head).rotation.z = -s * .18; add(CAP(.035, .24, 4, 6), p, s * .09, .33, .01, U.head).rotation.z = -s * .18; });
    eye(U.head, -.09, .03, .18, .045); eye(U.head, .09, .03, .18, .045); add(SPH(.03, 6, 4), p, 0, -.04, .21, U.head); }
  else { const m = M('#7BC67E'), sh = M('#3F8F5A');
    U.body = part(grp(0, 0, 0, g)); add(SPH(.36, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), sh, 0, .12, 0, U.body).scale.set(1, .78, 1.15);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(SPH(.08, 8, 6), M('#5DB377'), Math.cos(a) * .2, .3, Math.sin(a) * .23, U.body).scale.y = .4; } add(SPH(.09, 8, 6), M('#5DB377'), 0, .39, 0, U.body).scale.y = .4;
    add(CYL(.37, .37, .05, 18), M('#C9A96E'), 0, .12, 0, U.body).scale.z = 1.15; [[-.25, .25], [.25, .25], [-.25, -.25], [.25, -.25]].forEach(([x, z]) => add(SPH(.09, 8, 6), m, x, .08, z, U.body));
    U.head = part(grp(0, .22, .45, g)); add(SPH(.14, 12, 10), m, 0, 0, 0, U.head); eye(U.head, -.06, .04, .11, .03); eye(U.head, .06, .04, .11, .03); }
  g.userData = U; return g;
}

/* pictures of people for the screens (faces in lists, the avatar maker): one small renderer, pictures kept in a cache */
let SR = null; const SNAP = new Map();
export function snap(look, o) {
  o = Object.assign({ w: 96, h: 96, frame: 'head', ry: .25, bg: null }, o || {});
  const key = JSON.stringify([normLook(look), o.w, o.h, o.frame, o.ry, o.bg, !!o.crown, o.apron || '', !!o.badge]);
  if (SNAP.has(key)) return SNAP.get(key);
  try {
    if (!SR) { SR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); SR.outputColorSpace = THREE.SRGBColorSpace; SR.toneMapping = THREE.ACESFilmicToneMapping; SR.setPixelRatio(Math.min(2, devicePixelRatio || 1)); }
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#FFFFFF', '#B89A80', 2.1)); const d = new THREE.DirectionalLight('#FFE7C4', 2.2); d.position.set(-3, 5, 6); sc.add(d);
    const p = buildPerson(look, o); p.rotation.y = o.ry; sc.add(p);
    if (o.frame === 'full') { const fl = new THREE.Mesh(geo('snapfl', () => new THREE.CircleGeometry(1, 40)), M('#E8C9A0')); fl.rotation.x = -Math.PI / 2; sc.add(fl); }
    const cam = new THREE.PerspectiveCamera(o.frame === 'full' ? 24 : 22, o.w / o.h, .1, 50);
    if (o.frame === 'full') { cam.position.set(0, 1.7, 6.6); cam.lookAt(0, 1.08, 0); } else if (o.frame === 'body') { cam.position.set(0, 1.25, 6.2); cam.lookAt(0, 1.0, 0); } else { cam.position.set(0, 1.95, 3.25); cam.lookAt(0, 1.72, 0); }
    SR.setSize(o.w, o.h, false); SR.setClearColor(o.bg || 0, o.bg ? 1 : 0); SR.render(sc, cam);
    const url = SR.domElement.toDataURL('image/png');
    if (SNAP.size > 300) SNAP.delete(SNAP.keys().next().value);
    SNAP.set(key, url); return url;
  } catch (e) { return null; }
}

/* ---- for the classic scripts: window.PEOPLE gives face pictures and the avatar maker's pictures ----
   face(c) returns a picture at once when it is ready (or there is still time in this task), else null and it is drawn
   a moment later: elements with data-pf are filled in then (mascots.js cface). ok is false when this phone has no WebGL. */
const Q = new Map(); let qT = 0, budget = 0, budgetT = 0;
const FACE = { w: 96, h: 96, frame: 'head', ry: .25 };
function faceKey(c) { return c && c.vip ? 'vip_' + c.vip : JSON.stringify(lookFor(c)); }
function faceOpt(c) { return c && c.vip ? Object.assign({ crown: true }, FACE) : FACE; }
function timeLeft() { const n = performance.now(); if (n - budgetT > 30) { budgetT = n; budget = 0; } return budget < 45; }
function draw(look, o) { const t0 = performance.now(), u = snap(look, o); budget += performance.now() - t0; return u; }
function faceUrl(c, force) {
  const look = lookFor(c && c.vip ? { id: 'vip_' + c.vip } : c), o = faceOpt(c);
  const key = JSON.stringify([normLook(look), o.w, o.h, o.frame, o.ry, null, !!o.crown, '', false]);
  if (SNAP.has(key)) return SNAP.get(key);
  if (PEOPLE.ok === false) return null;
  if (force || timeLeft()) { const u = draw(look, o); if (!u) PEOPLE.ok = false; return u; }
  Q.set(faceKey(c), c); if (!qT) qT = setTimeout(drain, 0); return null;
}
function fill() {
  document.querySelectorAll('[data-pf]').forEach(el => {
    let c; try { c = JSON.parse(el.dataset.pf); } catch (e) { el.removeAttribute('data-pf'); return; }
    const u = faceUrl(c, false); if (!u) return;
    el.removeAttribute('data-pf'); el.classList.remove('pfw'); el.innerHTML = '<img src="' + u + '" alt="">';
  });
}
function drain() {
  qT = 0; budgetT = performance.now(); budget = 0;
  for (const [k, c] of Q) { if (!timeLeft()) break; Q.delete(k); faceUrl(c, true); }
  fill();
  if (PEOPLE.ok === false) giveUp();
  else if ((Q.size || document.querySelector('[data-pf]')) && !qT) qT = setTimeout(drain, 16);
}
function giveUp() { document.querySelectorAll('[data-pf]').forEach(el => { el.removeAttribute('data-pf'); el.classList.remove('pfw'); }); }
const PEOPLE = window.PEOPLE = {
  ok: null, LOOKS, KEEPER0, normLook, randomLook, lookFor, keeperLook, hexOf, hashStr,
  face: c => faceUrl(c, false),
  snap: (look, o) => snap(look, o),
  fill: () => { if (!qT) qT = setTimeout(drain, 0); },
};
try { const c = document.createElement('canvas'); PEOPLE.ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { PEOPLE.ok = false; }
if (PEOPLE.ok) PEOPLE.fill(); else giveUp();
