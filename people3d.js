/* MyShop v17: people and pets for the 3D room, and the choices of the avatar maker.
   A look is a small object saved with the keeper (p.keeper) or a customer (c.look):
   { skin, hair, hc, top, tc, bottom, bc, shoes, hat, hatc, glasses, extra, xc }
   v22 adds { eyes, mouth, brows, fx, beard, age, pat, pose } and more hair, hats, tops and extras (new choices go at the END of each list).
   v49 adds sex ('m', 'f', '' = a look from before v49: drawn exactly as it was) and shoe; what is for men, for ladies or for both is in FOR.
   Every choice is a short id, so saves stay tiny; unknown ids fall back to the first choice. Original designs (toy figures). */
import * as THREE from './three.module.min.js';

export const LOOKS = {
  skin: ['#FFE0C8', '#F6CBA6', '#E7B48A', '#D09A6E', '#B47B52', '#8C5A3A', '#6B4430'],
  hair: ['short', 'buzz', 'spiky', 'bob', 'long', 'pony', 'buns', 'braids', 'curly', 'afro', 'side', 'mohawk', 'topknot', 'wavy', 'bald',
    'fade', 'quiff', 'slick', 'locs', 'pixie', 'chignon', 'plait', 'halfup', 'fringe'],
  hc: ['#2A1A14', '#4A2C20', '#7C4A21', '#B5652B', '#E8A33D', '#F3D27A', '#9A9A9A', '#E85D8A', '#5B6CFF'],
  top: ['tee', 'stripes', 'hoodie', 'jacket', 'dress', 'abaya', 'polo', 'overalls', 'jersey', 'gandoura',
    'shirt', 'sweater', 'suit', 'burnous', 'blouse', 'summer', 'kaftan'],
  tc: ['#FF5A5F', '#FF9F1C', '#FFD23F', '#3DDC84', '#2EC4B6', '#4D9BFF', '#7C5CFF', '#FF7AA2', '#FFFFFF', '#2F3E66'],
  bottom: ['pants', 'shorts', 'skirt', 'jeans', 'maxi'],
  bc: ['#2F5DA8', '#334155', '#7C4A21', '#2F3E66', '#E8B57A', '#FF7AA2', '#3DDC84'],
  shoes: ['#FFFFFF', '#FF4D6D', '#FFD23F', '#4D9BFF', '#2A2A2A', '#3DDC84'],
  hat: ['none', 'cap', 'beanie', 'hijab', 'bow', 'band', 'headphones', 'chef', 'beret', 'sunhat', 'chechia', 'kufi', 'fedora', 'shayla', 'flowers'],
  hatc: ['#FF5A5F', '#FFD23F', '#3DDC84', '#2EC4B6', '#4D9BFF', '#7C5CFF', '#FF7AA2', '#FFFFFF', '#2F3E66'],
  glasses: ['none', 'round', 'square', 'sun', 'cat'],
  extra: ['none', 'scarf', 'backpack', 'bag', 'necklace', 'earrings', 'watch', 'tie', 'bowtie', 'purse'],
  eyes: ['dot', 'happy', 'big', 'sleepy', 'wink'], mouth: ['smile', 'grin', 'open', 'tongue', 'calm'], brows: ['soft', 'thick', 'raised', 'none'],
  fx: ['cheeks', 'freckles', 'both', 'plain'], beard: ['none', 'moustache', 'short', 'full'], age: ['kid', 'teen', 'adult', 'grand'],
  pat: ['plain', 'stripes', 'dots', 'checks', 'stars'], pose: ['stand', 'wave', 'cheer', 'thumbs'],
  sex: ['', 'm', 'f'], shoe: ['sneakers', 'boots', 'sandals', 'heels'],
  xc: ['#FF5A5F', '#FFD23F', '#3DDC84', '#4D9BFF', '#7C5CFF', '#FF7AA2', '#FFFFFF'],
};
const HEXK = ['skin', 'hc', 'tc', 'bc', 'shoes', 'hatc', 'xc'];
const pick = (k, v) => (LOOKS[k].includes(v) || (HEXK.includes(k) && /^#[0-9a-f]{6}$/i.test(v || '')) ? v : LOOKS[k][0]);
export function normLook(o) { const L = {}; for (const k in LOOKS) L[k] = pick(k, (o || {})[k]); return L; }
/* v22: the v17 choices, so customers without a saved look keep exactly the look they had (same draws, same lists) */
const OLDN = { skin: 7, hair: 10, hc: 9, top: 6, tc: 10, bottom: 3, bc: 7, shoes: 6, hat: 7, hatc: 9, glasses: 4, extra: 4, xc: 7 };
const NEWK = ['eyes', 'mouth', 'brows', 'fx', 'beard', 'age', 'pat', 'pose', 'sex', 'shoe'];
const V22N = { skin: 7, hair: 15, hc: 9, top: 10, tc: 10, bottom: 3, bc: 7, shoes: 6, hat: 12, hatc: 9, glasses: 4, extra: 7, xc: 7 };      // the v22 lists: helpers nobody dressed keep their look
export function randomLook(seed, all) {      // all: any choice, new ones too (the dice, new customers)
  let h = seed >>> 0 || 1; const r = n => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) % n; };
  const L = {}; for (const k in OLDN) L[k] = LOOKS[k][r(all ? V22N[k] : OLDN[k])];
  if (r(3)) L.hat = 'none'; if (r(3)) L.glasses = 'none'; if (r(2)) L.extra = 'none';
  if (L.hat === 'hijab') { L.top = ['dress', 'abaya', 'jacket', 'hoodie', 'gandoura'][r(all ? 5 : 4)]; L.bottom = 'pants'; }
  if (L.top === 'dress' || L.top === 'abaya' || L.top === 'gandoura') L.bottom = 'pants';
  NEWK.forEach(k => { L[k] = LOOKS[k][0]; });
  if (all) {
    L.eyes = LOOKS.eyes[r(5)]; L.mouth = LOOKS.mouth[r(5)]; L.brows = LOOKS.brows[r(3)]; L.fx = LOOKS.fx[r(4)]; L.pat = r(3) ? 'plain' : LOOKS.pat[1 + r(4)];
    L.age = ['kid', 'kid', 'teen', 'adult', 'adult', 'grand'][r(6)];
    if ((L.age === 'adult' || L.age === 'grand') && !r(3)) L.beard = LOOKS.beard[1 + r(3)];
    if (L.hair === 'bald' && L.age !== 'grand') L.hair = 'short';
  }
  return L;
}

/* v49: man or lady (boy or girl). ONLY: what just one of them has; everything else is for both */
const ONLY = {
  m: { hair: ['short', 'buzz', 'spiky', 'side', 'mohawk', 'bald', 'fade', 'quiff', 'slick'], top: ['gandoura', 'suit', 'burnous'], hat: ['chechia', 'kufi', 'fedora'], extra: ['tie', 'bowtie'], beard: ['moustache', 'short', 'full'] },
  f: { hair: ['bob', 'long', 'pony', 'buns', 'braids', 'wavy', 'pixie', 'chignon', 'plait', 'halfup', 'fringe'], top: ['dress', 'abaya', 'blouse', 'summer', 'kaftan'], bottom: ['skirt', 'maxi'], hat: ['hijab', 'shayla', 'bow', 'band', 'flowers'], glasses: ['cat'], extra: ['necklace', 'earrings', 'purse'], shoe: ['heels'] },
};
const other = s => s === 'm' ? 'f' : 'm';
export const fits = (k, v, sex) => !sex || !((ONLY[other(sex)][k] || []).includes(v));
export const choices = (k, sex) => LOOKS[k].filter(v => fits(k, v, sex));
/* what a look from before v49 most looks like (nothing is saved until somebody chooses) */
export function sexOf(L) {
  if (L.sex) return L.sex; if (L.beard && L.beard !== 'none') return 'm';
  const n = s => Object.keys(ONLY[s]).reduce((a, k) => a + ((ONLY[s][k] || []).includes(L[k]) ? (k === 'hat' || k === 'top' ? 2 : 1) : 0), 0); return n('f') > n('m') ? 'f' : 'm';
}
const SWAP = { m: { hair: 'short', top: { abaya: 'gandoura', kaftan: 'burnous', _: 'shirt' }, bottom: 'pants', hat: 'none', glasses: 'round', extra: 'none', shoe: 'sneakers' }, f: { hair: 'long', top: { gandoura: 'abaya', burnous: 'kaftan', _: 'blouse' }, hat: 'none', extra: 'none', beard: 'none' } };
export function asSex(look, sex) {                 // the same person as a man or a lady: only what does not fit changes
  const L = normLook(look); L.sex = sex; for (const k in SWAP[sex]) if (!fits(k, L[k], sex)) { const w = SWAP[sex][k]; L[k] = typeof w === 'string' ? w : w[L[k]] || w._; } return L;
}
/* a man or a lady from a number (guests, people in the street, the dice, new customers): everything goes together */
export function personLook(seed, sex) {
  let h = seed >>> 0 || 1; const r = n => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) % n; }, of = a => a[r(a.length)];
  r(9); r(9); const s = sex || (r(2) ? 'f' : 'm'), L = { sex: s }; for (const k of Object.keys(V22N)) L[k] = of(choices(k, s).filter(v => v !== 'chef'));
  L.age = of(['kid', 'kid', 'teen', 'adult', 'adult', 'adult', 'grand']); if (L.age === 'grand' && r(3)) L.hc = LOOKS.hc[6]; else if (r(4)) L.hc = LOOKS.hc[r(6)];
  L.eyes = of(['dot', 'dot', 'happy', 'big', 'sleepy', 'wink']); L.mouth = of(LOOKS.mouth); L.brows = of(['soft', 'thick', 'raised']); L.fx = of(LOOKS.fx); L.pat = r(3) ? 'plain' : LOOKS.pat[1 + r(4)]; L.pose = 'stand';
  L.shoe = of(['sneakers', 'sneakers', 'sneakers', 'boots', 'sandals']); L.beard = 'none'; if (r(3)) L.glasses = 'none'; if (r(2)) L.extra = 'none'; if (r(3)) L.hat = 'none';
  if (s === 'm') { if (L.age === 'adult' || L.age === 'grand') { if (r(5) > 1) L.beard = LOOKS.beard[1 + r(3)]; } else if (['suit', 'burnous'].includes(L.top)) L.top = 'hoodie'; if (L.hair === 'bald' && L.age !== 'grand') L.hair = 'fade'; if (L.top === 'suit') { L.bottom = 'pants'; L.pat = 'plain'; } }
  else { if (L.age !== 'kid' && !r(3)) { L.hat = r(2) ? 'hijab' : 'shayla'; if (L.bottom === 'shorts' || L.bottom === 'skirt') L.bottom = 'maxi'; if (['tee', 'jersey', 'summer', 'dress', 'blouse', 'stripes', 'polo'].includes(L.top)) L.top = of(['abaya', 'kaftan', 'shirt', 'sweater']); } if (L.age !== 'kid' && !r(4)) L.shoe = 'heels'; }
  if (LONG.includes(L.top)) L.bottom = 'pants'; return normLook(L);
}
const LONG = ['dress', 'abaya', 'gandoura', 'burnous', 'summer', 'kaftan'], HIJ = L => L.hat === 'hijab' || L.hat === 'shayla';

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
  L.age = 'kid'; L.beard = 'none';                                // v22: the shopkeeper is the kid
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
  gandoura: [[0, .12], [.4, .13], [.41, .18], [.36, .45], [.31, .78], [.29, .95], [.33, 1.07], [.3, 1.15], [.16, 1.2], [0, 1.21]],
  summer: [[0, .36], [.47, .37], [.475, .4], [.38, .56], [.245, .8], [.25, .95], [.29, 1.06], [.27, 1.13], [.16, 1.19], [0, 1.2]],
  kaftan: [[0, .07], [.43, .08], [.44, .13], [.36, .45], [.27, .8], [.28, .95], [.32, 1.07], [.3, 1.15], [.16, 1.2], [0, 1.21]],
  burnous: [[0, .12], [.38, .13], [.39, .18], [.34, .45], [.3, .78], [.29, .95], [.32, 1.07], [.3, 1.15], [.16, 1.2], [0, 1.21]],
};
const HEAD = { w: .74, h: .7, d: .68 };

/* a person: returns a group with userData {body, head, arms, legs, eyes} for the animations */
export function buildPerson(look, opt) {
  const L = normLook(look), o = opt || {}, k = grp(), body = part(grp(0, 0, 0, k));
  const skin = M(L.skin), hair = M(L.hc), bot = M(L.bc); let top = M(L.tc);
  const long = LONG.includes(L.top), lady = L.sex === 'f', man = L.sex === 'm';
  const topM = patMat(L);
  // legs and shoes
  const legs = [-1, 1].map(s => { const lg = part(grp(s * .12, .52, 0, body));
    if (L.bottom === 'shorts' && !long) { add(CAP(.095, .06, 4, 10), bot, 0, -.08, 0, lg); add(CAP(.075, .2, 4, 10), skin, 0, -.28, 0, lg); }
    else add(CAP(.09, .28, 4, 10), long ? (L.top === 'summer' ? skin : M(shade(L.bc, .9))) : (L.bottom === 'skirt' ? skin : bot), 0, -.24, 0, lg);
    if (L.bottom === 'jeans' && !long) { add(CYL(.104, .104, .07, 14), M(mix(L.bc, '#FFFFFF', .5)), 0, -.35, 0, lg); add(RB(.02, .22, .012, .005), M(mix(L.bc, '#FFD23F', .55)), s * .092, -.18, .03, lg); }
    if (L.shoe !== 'sneakers') { shoeOf(L, lg, s, skin); return lg; }
    const sh = add(RB(.19, .12, .3, .06), M(L.shoes), 0, -.46, .05, lg); add(RB(.2, .03, .31, .015), M(shade(L.shoes, .8)), 0, -.515, .05, lg); return lg; });
  // body
  if (long) { const t = add(LATHE(L.top, TORSO[L.top]), topM, 0, 0, 0, body); t.scale.z = .82;
    if (L.top === 'gandoura') { const gold = M('#E8B23A', { roughness: .45 }); const r = add(TOR(.15, .025, 6, 20), gold, 0, 1.17, .02, body); r.rotation.x = Math.PI / 2 - .2;
      add(RB(.05, .5, .03, .02), gold, 0, .92, .25, body); [.78, .9, 1.02].forEach(y => add(SPH(.025, 8, 6), gold, .06, y, .26, body)); const h = add(TOR(.39, .025, 6, 26), gold, 0, .2, 0, body); h.rotation.x = Math.PI / 2; h.scale.y = .85; } }
  else {
    const t = add(LATHE('tee', TORSO.tee), topM, 0, 0, 0, body); t.scale.z = .8;
    if (L.top === 'polo') { const cl = M(shade(L.tc, .82)); [-1, 1].forEach(s => { const f = add(RB(.15, .09, .03, .02), cl, s * .08, 1.16, .17, body); f.rotation.set(-.5, 0, s * .5); }); add(RB(.04, .2, .02, .01), cl, 0, 1.06, .225, body); [1.1, 1.02].forEach(y => add(SPH(.018, 6, 4), M('#FFFFFF'), 0, y, .24, body)); }
    if (L.top === 'overalls') { const ov = M(L.bc); add(RB(.36, .3, .06, .04), ov, 0, .78, .2, body); add(RB(.14, .1, .03, .03), M(shade(L.bc, .8)), 0, .78, .24, body); [-1, 1].forEach(s => { add(RB(.06, .46, .04, .02), ov, s * .12, 1.0, .2, body); add(RB(.06, .46, .04, .02), ov, s * .12, 1.0, -.2, body); add(SPH(.03, 8, 6), M('#FFD23F', { metalness: .5, roughness: .3 }), s * .12, .93, .235, body); }); }
    if (L.top === 'jersey') { const n = new THREE.Mesh(geo('jnum', () => new THREE.PlaneGeometry(.26, .26)), numMat(L)); n.position.set(0, .86, .235); body.add(n); [-1, 1].forEach(s => add(RB(.035, .3, .02, .01), M('#FFFFFF'), s * .27, .82, .0, body)); const c = add(TOR(.15, .025, 6, 20), M('#FFFFFF'), 0, 1.17, .02, body); c.rotation.x = Math.PI / 2 - .2; }
    if (L.top === 'stripes') [.66, .8, .94].forEach(y => { const r = add(TOR(.275, .022, 6, 24), M('#FFFFFF'), 0, y, 0, body); r.rotation.x = Math.PI / 2; r.scale.y = .8; });
    if (L.top === 'hoodie') { add(TOR(.18, .08, 8, 18), top, 0, 1.17, -.13, body).rotation.x = Math.PI / 2 + .5; add(RB(.34, .15, .05, .05), M(shade(L.tc, .85)), 0, .68, .23, body);
      [-1, 1].forEach(s => add(CYL(.012, .012, .16, 4), M('#FFFFFF'), s * .06, 1.04, .25, body)); }
    if (L.top === 'jacket') { add(RB(.05, .58, .03, .02), M(shade(L.tc, .7)), 0, .84, .24, body); [-1, 1].forEach(s => add(RB(.14, .2, .04, .04), M(shade(L.tc, .85)), s * .1, 1.08, .23, body).rotation.z = s * .5); add(RB(.15, .14, .03, .03), M('#FFFFFF'), 0, 1.06, .22, body); }
    if (L.bottom === 'skirt' && L.top !== 'overalls') { const sk = add(LATHE('skirt', [[0, .42], [.36, .43], [.37, .47], [.3, .58], [.27, .64], [0, .65]]), bot, 0, 0, 0, body); sk.scale.z = .85; }
    else { const w = add(LATHE('waist', [[0, .5], [.27, .5], [.28, .54], [.27, .6], [0, .6]]), bot, 0, 0, 0, body); w.scale.z = .8; }
  }
  clothesOf(L, body, topM, top);
  add(CYL(.09, .1, .18, 12), skin, 0, 1.26, 0, body);
  // arms: sleeve, then the hand
  const arms = [-1, 1].map(s => { const a = part(grp(s * .31, 1.06, 0, body)); a.rotation.z = s * .14;
    const sleeveLong = !['tee', 'stripes', 'dress', 'polo', 'overalls', 'jersey', 'blouse', 'summer'].includes(L.top), wide = ['gandoura', 'burnous', 'kaftan'].includes(L.top);
    if (L.top === 'blouse') add(SPH(.135, 14, 10), topM, 0, -.06, 0, a).scale.set(1, 1.05, 1);
    if (L.top === 'kaftan') add(CYL(.1, .14, .2, 16), topM, 0, -.32, 0, a); if (L.top === 'suit') add(CYL(.084, .084, .035, 14), M('#FFFFFF'), 0, -.385, 0, a);
    add(CAP(wide ? .095 : .08, sleeveLong ? .26 : .08, 4, 10), topM, 0, sleeveLong ? -.2 : -.08, 0, a);
    if (!sleeveLong) add(CAP(.066, .2, 4, 10), skin, 0, -.27, 0, a);
    add(SPH(.088, 12, 10), skin, 0, -.45, .01, a).scale.set(1, 1.1, .85); return a; });
  // head
  const head = part(grp(0, 1.66, 0, body));
  add(RB(HEAD.w, HEAD.h, HEAD.d, .29), skin, 0, 0, 0, head);
  if (!HIJ(L)) [-1, 1].forEach(s => add(SPH(.085, 10, 8), skin, s * .37, -.04, 0, head).scale.set(.5, .95, .75));
  const eyes = part(grp(0, .01, 0, head)), dark = M('#2B2238', { roughness: .35 });
  faceOf(L, head, eyes, dark, skin);
  hairOf(L, head, hair);
  hatOf(L, head, body);
  if (L.glasses !== 'none') glassesOf(L, head);
  if (L.extra === 'scarf') { const r = add(TOR(.18, .065, 8, 20), M(L.xc), 0, 1.21, 0, body); r.rotation.x = Math.PI / 2; add(RB(.12, .3, .05, .04), M(L.xc), .12, 1.03, .23, body).rotation.z = .15; }
  if (L.extra === 'backpack') { add(RB(.42, .48, .2, .1), M(L.xc), 0, .88, -.3, body); add(RB(.3, .18, .06, .05), M(shade(L.xc, .85)), 0, .76, -.41, body); [-1, 1].forEach(s => add(RB(.05, .5, .04, .02), M(shade(L.xc, .7)), s * .15, .9, .2, body)); }
  if (L.extra === 'necklace') { const r = add(TOR(.16, .018, 6, 22), M('#FFD23F', { metalness: .6, roughness: .3 }), 0, 1.19, .03, body); r.rotation.x = Math.PI / 2 - .35; add(SPH(.04, 8, 6), M(L.xc), 0, 1.11, .2, body); }
  if (L.extra === 'earrings' && !HIJ(L)) [-1, 1].forEach(s => { add(SPH(.035, 8, 6), M(L.xc, { metalness: .4, roughness: .3 }), s * .37, -.15, .02, head); });
  if (L.extra === 'watch') { add(CYL(.075, .075, .05, 14), M('#2F3E66'), 0, -.36, 0, arms[0]); add(CYL(.045, .045, .02, 12), M(L.xc), 0, -.36, .07, arms[0]).rotation.x = Math.PI / 2; }
  if (L.extra === 'bag') { const b = grp(0, 0, 0, arms[1]); add(RB(.22, .24, .1, .05), M(L.xc), .02, -.62, .05, b); add(TOR(.07, .015, 5, 12, Math.PI), M(shade(L.xc, .7)), .02, -.5, .05, b); }
  if (L.extra === 'tie' && L.top !== 'suit') tieOf(L.xc, body);
  if (L.extra === 'bowtie') { const m = M(L.xc); [-1, 1].forEach(s => add(CONE(.055, .12, 10), m, s * .06, 1.165, .235, body).rotation.z = s * Math.PI / 2); add(SPH(.03, 8, 6), M(shade(L.xc, .8)), 0, 1.165, .245, body); }
  if (L.extra === 'purse') { const m = M(L.xc), g = grp(.34, .66, .12, body); g.rotation.y = .4; add(RB(.24, .18, .1, .05), m, 0, 0, 0, g); add(RB(.25, .1, .11, .04), M(shade(L.xc, .82)), 0, .05, 0, g); add(SPH(.02, 8, 6), M('#FFD23F', { metalness: .6, roughness: .3 }), 0, 0, .06, g); const st = add(TOR(.33, .013, 5, 26), M(shade(L.xc, .7)), .02, .94, .02, body); st.scale.set(.95, 1.02, .8); st.rotation.set(0, .1, .72); }
  if (o.apron) { const ap = add(geo('apron', () => new THREE.LatheGeometry(new THREE.SplineCurve([[.3, .5], [.31, .56], [.3, .72], [.28, .84], [.3, .98]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(25), 16, -1.15, 2.3)), M(o.apron, { side: THREE.DoubleSide }), 0, 0, 0, body); ap.scale.set(1.04, 1, .84);   // a wrap that hugs the body
    add(TOR(.15, .02, 6, 16, Math.PI), M(o.apron), 0, 1.0, .1, body).rotation.x = -.3; add(RB(.2, .12, .03, .03), M(shade(o.apron, .85)), 0, .72, .25, body); }
  if (o.crown) { const c = grp(0, .44, 0, head); add(CYL(.2, .18, .14, 10, true), M('#FBBF24', { side: THREE.DoubleSide }), 0, 0, 0, c); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; add(SPH(.035, 6, 4), M('#EF4444'), Math.cos(a) * .19, .1, Math.sin(a) * .19, c); } }
  if (o.badge && L.hat === 'cap') { const p = new THREE.Mesh(geo('badge', () => new THREE.CircleGeometry(.1, 20)), new THREE.MeshBasicMaterial({ map: o.badge, transparent: true })); p.position.set(0, .29, .37); p.rotation.x = -.5; head.add(p); }
  if (L.beard !== 'none') beardOf(L, head, hair);
  const POSE = { wave: [0, 2.6], cheer: [-2.5, 2.5], thumbs: [-.2, 1.2] }[L.pose];
  if (POSE) { arms[0].rotation.z = POSE[0] || arms[0].rotation.z; arms[1].rotation.z = POSE[1]; if (L.pose === 'thumbs') { arms[1].rotation.x = -1.1; add(CAP(.03, .06, 3, 6), skin, 0, -.47, .1, arms[1]).rotation.x = -1.4; } }
  const AGE = { teen: [1.05, 1.14, .93], adult: [1.13, 1.3, .84], grand: [1.12, 1.22, .86] }[L.age];
  if (AGE) { const wd = man && L.age !== 'teen' ? 1.06 : lady && L.age !== 'teen' ? .97 : 1; body.scale.set(AGE[0] * wd, AGE[1], AGE[0]); head.scale.set(AGE[2] / AGE[0] / wd, AGE[2] / AGE[1], AGE[2] / AGE[0]); head.position.y = 1.31 + .35 * AGE[2] / AGE[1]; if (L.age === 'grand') body.rotation.x = .07; }
  k.userData = { body, head, arms, legs, eyes, look: L };
  return k;
}
/* patterned tops: a small canvas tiled around the body */
const PATC = new Map();
function patMat(L) {
  if (L.pat === 'plain' || L.top === 'stripes' || L.top === 'jersey') return M(L.tc);
  const k = L.pat + L.tc; if (PATC.has(k)) return PATC.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), lt = mix(L.tc, '#FFFFFF', .6), dk = shade(L.tc, .72);
  g.fillStyle = L.tc; g.fillRect(0, 0, 64, 64);
  if (L.pat === 'stripes') { g.fillStyle = lt; for (let y = 0; y < 64; y += 16) g.fillRect(0, y, 64, 7); }
  if (L.pat === 'dots') { g.fillStyle = lt; for (let y = 8; y < 64; y += 16) for (let x = (y / 16 % 2) * 8 + 4; x < 64; x += 16) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }
  if (L.pat === 'checks') { g.fillStyle = dk; for (let y = 0; y < 64; y += 16) for (let x = (y / 16 % 2) * 16; x < 64; x += 32) g.fillRect(x, y, 16, 16); g.globalAlpha = .35; g.fillStyle = lt; g.fillRect(0, 30, 64, 4); g.fillRect(30, 0, 4, 64); }
  if (L.pat === 'stars') { g.fillStyle = '#FFE066'; g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [[16, 16], [48, 48]].forEach(([x, y]) => g.fillText('★', x, y)); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .75 }); m.userData.keep = true; PATC.set(k, m); return m;
}
function numMat(L) {
  const k = 'num' + L.tc; if (PATC.has(k)) return PATC.get(k);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#FFFFFF'; g.font = '900 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', 32, 36);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t, transparent: true }); m.userData.keep = true; PATC.set(k, m); return m;
}
/* faces: eyes, cheeks, mouth and brows each have a few shapes */
function faceOf(L, head, eyes, dark, skin) {
  const hij = HIJ(L);
  [-.14, .14].forEach((x, i) => {
    const e = (L.eyes === 'wink' && i === 1) ? 'happy' : L.eyes;
    if (e === 'happy') { const a = add(TOR(.045, .016, 5, 12, Math.PI), dark, x, -.01, .335, eyes); a.scale.z = .5; }
    else if (e === 'sleepy') { add(SPH(.055, 12, 10), dark, x, -.015, .335, eyes).scale.set(1, .8, .5); add(SPH(.064, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(shade(L.skin, .93)), x, -.01, .328, eyes).scale.set(1.05, .75, .6); }
    else { const big = e === 'big' ? 1.25 : 1; add(SPH(.058 * big, 12, 10), dark, x, 0, .335, eyes).scale.set(.95, 1.3, .5); add(SPH(.019 * big, 6, 4), GL('#FFFFFF'), x + .02, .032, .36, eyes); add(SPH(.01 * big, 4, 3), GL('#FFFFFF'), x - .014, -.02, .36, eyes);
      if (e === 'big') [-1, 0, 1].forEach(j => { const l = add(CAP(.008, .04, 2, 4), dark, x + (x > 0 ? 1 : -1) * (.05 + j * .012), .085 - Math.abs(j) * .01, .34, eyes); l.rotation.z = (x > 0 ? -1 : 1) * (.5 + j * .3); }); }
  });
  if (L.sex === 'f' && (L.eyes === 'dot' || L.eyes === 'wink')) [-1, 1].forEach(s => { if (L.eyes === 'wink' && s > 0) return; [0, 1].forEach(j => { const l = add(CAP(.0075, .032, 2, 4), dark, s * (.186 + j * .012), .052 - j * .024, .335, eyes); l.rotation.z = -s * (.65 + j * .35); }); });
  const ck = M(mix(L.skin, '#FF8C7A', L.fx === 'both' || L.fx === 'cheeks' ? .5 : .5));
  if (L.fx !== 'plain' && L.fx !== 'freckles') [-1, 1].forEach(s => add(SPH(.07, 10, 8), ck, s * (hij ? .18 : .23), -.12, .325, head).scale.z = .28);
  if (L.fx === 'freckles' || L.fx === 'both') { const fm = M(shade(L.skin, .72)); [-1, 1].forEach(s => [[.17, -.07], [.21, -.05], [.25, -.08], [.19, -.1], [.23, -.11]].forEach(([x, y]) => add(SPH(.011, 5, 4), fm, s * x, y, .337, head).scale.z = .4)); }
  const lip = M('#7A2E2E');
  if (L.mouth === 'grin') { const m = add(SPH(.075, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), lip, 0, -.115, .325, head); m.scale.set(1.1, .9, .35); add(RB(.1, .025, .02, .01), M('#FFFFFF'), 0, -.123, .345, head); }
  else if (L.mouth === 'open') add(SPH(.04, 12, 8), lip, 0, -.14, .33, head).scale.set(.9, 1.2, .4);
  else if (L.mouth === 'tongue') { add(TOR(.05, .015, 5, 12, Math.PI), lip, 0, -.13, .337, head).rotation.z = Math.PI; add(SPH(.028, 8, 6), M('#FF6B8A'), .01, -.18, .325, head).scale.set(1, 1.2, .5); }
  else if (L.mouth === 'calm') add(CAP(.012, .06, 2, 6), lip, 0, -.13, .337, head).rotation.z = Math.PI / 2;
  else add(TOR(.05, .015, 5, 12, Math.PI), lip, 0, -.13, .337, head).rotation.z = Math.PI;
  add(SPH(.035, 8, 6), M(shade(L.skin, .88)), 0, -.055, .345, head);
  if (L.brows !== 'none') { const brow = M(L.hair === 'buzz' || L.hair === 'bald' ? shade(L.hc, .8) : L.hc), th = L.brows === 'thick' ? .03 : .017, up = L.brows === 'raised' ? .045 : 0;
    [-1, 1].forEach(s => add(CAP(th, .08, 2, 6), brow, s * .14, .12 + up, .33, head).rotation.z = Math.PI / 2 + s * (L.brows === 'raised' ? -.25 : .12)); }
}
function beardOf(L, head, hair) {
  const m = M(L.hc);
  if (L.beard === 'moustache') { [-1, 1].forEach(s => { const c = add(CAP(.03, .07, 3, 8), m, s * .05, -.09, .345, head); c.rotation.z = Math.PI / 2 + s * .35; }); return; }
  const full = L.beard === 'full';
  const bd = add(SPH(.3, 20, 14), m, 0, full ? -.24 : -.2, full ? .15 : .17, head); bd.scale.set(full ? 1.3 : 1.22, full ? .95 : .75, .55);
  [-1, 1].forEach(s => add(SPH(.12, 10, 8), m, s * .3, -.08, .08, head).scale.set(.6, 1.3, 1));
  [-1, 1].forEach(s => add(CAP(.028, .06, 3, 8), m, s * .05, -.085, .345, head).rotation.z = Math.PI / 2 + s * .3);
}
/* hair: caps cut from a sphere around the head, so it hugs the head instead of looking like a box */
function cap(head, mat, tl, open, sx, sy, sz, y, z) {           // tl: how far down (0 top .. PI chin); open: the face gap (radians)
  const p0 = Math.PI / 2 + open / 2, g = SPH(.5, 28, 18, p0, Math.PI * 2 - open, 0, tl);
  const m = add(g, M('#' + mat.color.getHexString(), { side: THREE.DoubleSide }), 0, y == null ? .02 : y, z || -.01, head); m.scale.set(sx || .82, sy || .78, sz || .77); return m;
}
function hairOf(L, head, hair) {
  const st = HIJ(L) ? 'hidden' : L.hair, hatOn = ['cap', 'beanie', 'chef', 'chechia', 'kufi', 'sunhat', 'beret', 'fedora'].includes(L.hat), F = (x, y, z, r, rx, rz) => { if (hatOn) return null; const f = add(SPH(r, 14, 10), hair, x, y, z, head); f.scale.set(1.6, .55, .7); f.rotation.set(rx || 0, 0, rz || 0); return f; };
  if (st === 'hidden') return;
  if (st === 'bald') { const r = cap(head, hair, 1.9, 3.4, .8, .7, .76, -.05); r.scale.y = .62; return; }
  if (st === 'mohawk') { cap(head, hair, 1.9, 2.6, .79, .76, .755, 0); cap(head, hair, 1.2, 0, .8, .77, .755, .03); if (!hatOn) for (let i = 0; i < 6; i++) { const a = -.5 + i * .3; const c = add(CONE(.08, .24, 6), hair, 0, .32 + Math.cos(a) * .1, .22 - i * .11, head); c.rotation.x = -.4 + i * .18; } return; }
  if (st === 'topknot') { cap(head, hair, 1.15, 0, .81, .77, .76, .03); cap(head, hair, 2.0, 2.6, .8, .78, .76, 0); if (!hatOn) { add(SPH(.17, 14, 10), hair, 0, .47, -.04, head); add(TOR(.1, .028, 6, 14), M('#FF4D6D'), 0, .37, -.03, head).rotation.x = Math.PI / 2; } return; }
  if (st === 'side') { cap(head, hair, 1.15, 0, .81, .77, .76, .03); cap(head, hair, 2.0, 2.6, .8, .78, .76, 0); if (!hatOn) { const f = add(SPH(.24, 16, 10), hair, .1, .27, .23, head); f.scale.set(1.3, .45, .6); f.rotation.z = -.35; add(SPH(.12, 12, 8), hair, -.25, .2, .25, head).scale.set(.8, .6, .5); } return; }
  if (st === 'wavy') { cap(head, hair, 1.25, 0, .83, .8, .78, .04); cap(head, hair, 2.25, 2.3, .85, .84, .8, -.02); F(-.05, .24, .31, .17, .35, .15);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (.08 + i / 6 * .84); for (let j = 0; j < 3; j++) add(SPH(.11, 10, 8), hair, Math.cos(a) * .36, -.2 - j * .16, -Math.sin(a) * .3 + (j % 2) * .03, head); } return; }
  if (['fade', 'quiff', 'slick', 'locs', 'pixie', 'chignon', 'plait', 'halfup', 'fringe'].includes(st)) { hair49(st, L, head, hair, hatOn, F); return; }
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
/* v49: more haircuts */
function hair49(st, L, head, hair, hatOn, F) {
  const tie = M('#FF4D6D'), base = () => { cap(head, hair, 1.15, 0, .81, .77, .76, .03); cap(head, hair, 2.0, 2.6, .8, .78, .76, 0); }, full = () => { cap(head, hair, 1.25, 0, .83, .8, .78, .04); cap(head, hair, 2.25, 2.3, .85, .84, .8, -.02); };
  if (st === 'fade') { cap(head, M(mix(L.hc, L.skin, .45)), 1.95, 2.6, .8, .78, .76, 0); cap(head, hair, 1.12, 0, .815, .79, .775, .04); if (!hatOn) { const b = add(RB(.6, .17, .54, .08), hair, 0, .36, -.01, head); b.rotation.x = -.06; } }
  if (st === 'quiff') { base(); if (!hatOn) { const f = add(SPH(.21, 18, 12), hair, .02, .39, .2, head); f.scale.set(1.5, .85, .85); f.rotation.set(-.5, 0, -.1); add(SPH(.17, 14, 10), hair, 0, .4, 0, head).scale.set(1.5, .7, 1.1); } }
  if (st === 'slick') { cap(head, hair, 1.3, 0, .82, .8, .78, .035); cap(head, hair, 2.1, 2.7, .82, .8, .79, -.01); F(0, .3, .22, .17, .25, 0); add(SPH(.2, 14, 10), hair, 0, -.16, -.27, head).scale.set(1.5, 1, .6); }
  if (st === 'locs') { base(); for (let i = 0; i < 13; i++) { const a = Math.PI * (-.1 + i / 12 * 1.2), ln = .2 + (i % 3) * .05, l = add(CAP(.05, ln, 3, 8), hair, Math.cos(a) * .385, -.08 - ln / 3, -Math.sin(a) * .33, head); l.rotation.z = Math.cos(a) * .16; } if (!hatOn) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; add(CAP(.05, .13, 3, 8), hair, Math.cos(a) * .22, .36, Math.sin(a) * .2 - .02, head).rotation.set(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); } }
  if (st === 'pixie') { cap(head, hair, 1.3, 0, .83, .79, .78, .04); cap(head, hair, 2.05, 2.35, .83, .8, .785, 0); F(.09, .25, .3, .17, .35, -.32); F(-.17, .24, .28, .11, .3, .35); [-1, 1].forEach(s => add(CONE(.06, .2, 8), hair, s * .35, -.06, .17, head).rotation.set(0, 0, Math.PI + s * .2)); }
  if (st === 'chignon') { base(); F(-.12, .25, .3, .14, .3, .28); F(.12, .26, .3, .14, .3, -.28); add(SPH(.19, 16, 12), hair, 0, -.04, -.44, head); add(TOR(.12, .022, 6, 18), tie, 0, 0, -.33, head); }
  if (st === 'plait') { full(); F(-.05, .24, .31, .17, .35, .15); for (let i = 0; i < 6; i++) add(SPH(.085 - i * .006, 10, 8), hair, .33 - i * .012, -.27 - i * .115, .06 + i * .035, head).scale.set(1.1, .85, 1); add(TOR(.045, .018, 6, 12), tie, .265, -.91, .24, head).rotation.x = Math.PI / 2; add(CONE(.055, .12, 8), hair, .265, -.98, .245, head).rotation.x = Math.PI; }
  if (st === 'halfup' || st === 'fringe') { full(); const b = add(RB(.74, .62, .16, .08), hair, 0, -.45, -.26, head); b.rotation.x = .12; [-1, 1].forEach(s => add(RB(.14, .46, .13, .06), hair, s * .345, -.36, -.06, head));
    if (st === 'halfup') { F(-.12, .25, .31, .14, .32, .25); F(.12, .25, .31, .14, .32, -.25); if (!hatOn) { add(SPH(.14, 14, 10), hair, 0, .45, -.1, head); add(TOR(.085, .024, 6, 14), tie, 0, .37, -.09, head).rotation.x = Math.PI / 2; } }
    else if (!hatOn) add(RB(.6, .2, .1, .05), hair, 0, .21, .315, head).rotation.x = -.12; }
}
/* v49: shirts, suits, dresses... on top of the plain torso */
function clothesOf(L, body, topM, top) {
  const gold = M('#E8B23A', { roughness: .45 }), white = M('#FFFFFF'), dk = M(shade(L.tc, .8)), hoop = (r, y, m, t) => { const o = add(TOR(r, t || .022, 6, 26), m, 0, y, 0, body); o.rotation.x = Math.PI / 2; o.scale.y = .82; return o; };
  const collar = m => [-1, 1].forEach(s => { const f = add(RB(.15, .09, .03, .02), m, s * .08, 1.16, .17, body); f.rotation.set(-.5, 0, s * .5); });
  if (L.top === 'shirt') { const lt = M(mix(L.tc, '#FFFFFF', .45)); collar(lt); add(RB(.055, .5, .025, .01), lt, 0, .86, .228, body); [1.04, .94, .84, .74].forEach(y => add(SPH(.014, 6, 4), M(shade(L.tc, .6)), 0, y, .245, body)); add(RB(.1, .1, .02, .015), lt, .14, .95, .222, body); }
  if (L.top === 'sweater') { hoop(.155, 1.185, dk, .035); hoop(.262, .6, dk, .035); const lt = M(mix(L.tc, '#FFFFFF', .6)); for (let i = 0; i < 7; i++) { const a = -1.05 + i * .35; add(RB(.055, .055, .02, .008), lt, Math.sin(a) * .29, .93, Math.cos(a) * .24, body).rotation.set(0, a, Math.PI / 4); } }
  if (L.top === 'suit') { add(RB(.16, .34, .03, .02), white, 0, 1.02, .222, body); collar(white); tieOf(L.xc, body); [-1, 1].forEach(s => { const l = add(RB(.09, .34, .035, .02), dk, s * .105, 1.0, .235, body); l.rotation.z = s * .22; }); add(RB(.03, .3, .02, .01), dk, 0, .7, .235, body); [.78, .68].forEach(y => add(SPH(.02, 8, 6), M(shade(L.tc, .5)), .045, y, .245, body)); add(RB(.09, .035, .02, .01), white, .17, .98, .235, body); }
  if (L.top === 'burnous') { const cape = add(geo('cape49', () => new THREE.LatheGeometry(new THREE.SplineCurve([[.5, .22], [.47, .5], [.42, .82], [.37, 1.04], [.27, 1.17], [.18, 1.22]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(25), 24, .5, Math.PI * 2 - 1)), M(mix(L.tc, '#FFFFFF', .72), { side: THREE.DoubleSide }), 0, 0, -.02, body); cape.scale.z = .86; add(SPH(.2, 16, 10), M(mix(L.tc, '#FFFFFF', .72), { side: THREE.DoubleSide }), 0, 1.14, -.27, body).scale.set(1.2, .9, .6); [-1, 1].forEach(s => { const g = add(RB(.03, .86, .02, .01), gold, s * .2, .72, .33, body); g.rotation.set(.18, 0, s * .1); }); add(RB(.16, .04, .03, .015), gold, 0, 1.12, .25, body); }
  if (L.top === 'blouse') { for (let i = 0; i < 9; i++) { const a = -1.5 + i * .375; add(SPH(.05, 8, 6), white, Math.sin(a) * .17, 1.17, Math.cos(a) * .15 + .02, body).scale.y = .6; } [1.02, .92, .82].forEach(y => add(SPH(.018, 8, 6), white, 0, y, .24, body)); hoop(.258, .62, dk, .02); }
  if (L.top === 'summer') { hoop(.255, .8, M(mix(L.tc, '#FFFFFF', .7)), .032); const b = grp(0, .8, .225, body), m = M(mix(L.tc, '#FFFFFF', .7)); [-1, 1].forEach(s => add(CONE(.05, .1, 8), m, s * .05, 0, 0, b).rotation.z = s * Math.PI / 2); hoop(.468, .39, M(mix(L.tc, '#FFFFFF', .7)), .02); }
  if (L.top === 'kaftan') { hoop(.268, .8, gold, .034); add(SPH(.045, 10, 8), M(L.xc), 0, .8, .24, body).scale.z = .6; hoop(.43, .13, gold, .024); add(RB(.06, .3, .025, .012), gold, 0, 1.0, .245, body); [.28, .44, .6].forEach(y => add(SPH(.022, 8, 6), gold, 0, y, .335 - (y - .28) * .16, body)); hoop(.15, 1.18, gold, .024); }
  if (L.bottom === 'maxi' && !LONG.includes(L.top) && L.top !== 'overalls') { const sk = add(LATHE('maxi49', [[0, .1], [.4, .11], [.41, .15], [.34, .4], [.28, .6], [.27, .66], [0, .67]]), M(L.bc), 0, 0, 0, body); sk.scale.z = .84; const h = add(TOR(.4, .018, 6, 26), M(mix(L.bc, '#FFFFFF', .4)), 0, .16, 0, body); h.rotation.x = Math.PI / 2; h.scale.y = .84; }
}
function tieOf(c, body) { const m = M(c); add(RB(.07, .06, .04, .02), m, 0, 1.13, .235, body); const t = add(CONE(.055, .34, 4), m, 0, .95, .245, body); t.rotation.y = Math.PI / 4; t.scale.z = .4; }
function shoeOf(L, lg, s, skin) {
  const m = M(L.shoes), d = M(shade(L.shoes, .75));
  if (L.shoe === 'boots') { add(CYL(.105, .11, .2, 14), m, 0, -.36, 0, lg); add(TOR(.105, .02, 6, 16), d, 0, -.265, 0, lg).rotation.x = Math.PI / 2; add(RB(.2, .13, .3, .06), m, 0, -.455, .05, lg); add(RB(.21, .035, .31, .015), M('#2A2A2A'), 0, -.515, .05, lg); }
  if (L.shoe === 'sandals') { add(RB(.16, .09, .26, .045), skin, 0, -.46, .05, lg); add(RB(.2, .035, .31, .015), d, 0, -.515, .05, lg); [.02, .12].forEach(z => add(RB(.185, .1, .035, .015), m, 0, -.455, z, lg)); }
  if (L.shoe === 'heels') { add(RB(.15, .08, .25, .04), m, 0, -.475, .06, lg); add(RB(.13, .05, .1, .02), skin, 0, -.435, .03, lg); add(CYL(.03, .022, .09, 8), d, 0, -.49, -.07, lg); add(SPH(.025, 8, 6), M('#FFFFFF'), 0, -.44, .16, lg); }
}
function hatOf(L, head, body) {
  const c = M(L.hatc);
  if (L.hat === 'fedora') { const b = add(CYL(.56, .56, .035, 30), c, 0, .2, -.01, head); b.scale.z = 1.08; b.rotation.x = -.05; add(CYL(.33, .39, .27, 26), c, 0, .34, -.02, head); add(SPH(.33, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, .47, -.02, head).scale.y = .22; add(CYL(.392, .397, .07, 26), M(shade(L.hatc, .45)), 0, .245, -.02, head); }
  if (L.hat === 'flowers') { const big = L.hair === 'afro' ? 1.25 : L.hair === 'curly' ? 1.12 : 1, P = [L.hatc, '#FFFFFF', mix(L.hatc, '#FFFFFF', .5)]; const r = add(TOR(.4 * big, .022, 6, 28), M('#4E9F5B'), 0, .21, -.01, head); r.rotation.x = Math.PI / 2 - .12; for (let i = 0; i < 9; i++) { const a = Math.PI * (-.12 + i / 8 * 1.24), g = grp(Math.cos(a) * .41 * big, .215 + Math.sin(a) * .045, Math.sin(a) * .4 * big, head); g.lookAt(head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(Math.cos(a) * 3, .6, Math.sin(a) * 3))); const m = M(P[i % 3]); for (let j = 0; j < 5; j++) { const b = j / 5 * Math.PI * 2; add(SPH(.032, 7, 5), m, Math.cos(b) * .042, Math.sin(b) * .042, 0, g).scale.z = .5; } add(SPH(.024, 7, 5), M('#FFD23F'), 0, 0, .015, g); } }
  if (L.hat === 'shayla') {                                             // a loose scarf: soft folds at the front, one end over the shoulder
    cap(head, c, 2.4, 1.75, .9, .88, .85, .045, -.03); const lt = M(mix(L.hatc, '#FFFFFF', .35)), under = add(TOR(.335, .028, 8, 28, Math.PI * 1.1), lt, 0, .0, .2, head); under.rotation.z = -Math.PI * .05; under.scale.set(1, 1.05, .5);
    const d = add(LATHE('shay49', [[0, .98], [.36, .98], [.39, 1.05], [.34, 1.18], [.22, 1.33], [0, 1.34]]), c, 0, 0, 0, body); d.scale.z = .88; const f = add(TOR(.25, .055, 8, 24), M(shade(L.hatc, .93)), 0, 1.24, .02, body); f.rotation.set(Math.PI / 2 - .2, .12, 0); f.scale.y = .9;
    const e = add(RB(.2, .46, .05, .025), c, .13, .88, .27, body); e.rotation.set(-.08, 0, .1); add(RB(.2, .05, .055, .02), lt, .153, .67, .29, body).rotation.z = .1;
  }
  if (L.hat === 'cap') { add(SPH(.44, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, .14, -.02, head).scale.set(1, .6, 1); add(RB(.5, .045, .3, .02), c, 0, .15, .42, head).rotation.x = -.1; add(SPH(.045, 8, 6), M(shade(L.hatc, .8)), 0, .41, -.02, head); }
  if (L.hat === 'beanie') { add(SPH(.43, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, .12, -.02, head).scale.set(1, .85, .98); const r = add(TOR(.4, .06, 8, 26), M(shade(L.hatc, .85)), 0, .13, -.02, head); r.rotation.x = Math.PI / 2; r.scale.y = .95; add(SPH(.09, 10, 8), M('#FFFFFF'), 0, .52, -.02, head); }
  if (L.hat === 'chef') { const w = M('#FFFFFF'); add(CYL(.38, .38, .2, 22), w, 0, .3, -.02, head); [[0, .6, 0, .24], [-.18, .52, .05, .18], [.18, .52, .05, .18], [0, .52, -.18, .18], [0, .52, .17, .17]].forEach(([x, y, z, r]) => add(SPH(r, 14, 10), w, x, y, z - .02, head)); }
  if (L.hat === 'beret') { add(SPH(.44, 22, 10), c, -.04, .3, -.02, head).scale.set(1.05, .32, 1.02); add(CYL(.018, .018, .07, 6), c, -.04, .44, -.02, head); }
  if (L.hat === 'sunhat') { add(CYL(.68, .68, .03, 30), c, 0, .22, -.02, head); add(SPH(.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, 0, .2, -.02, head).scale.set(1, .75, 1); const r = add(TOR(.4, .035, 6, 26), M('#FFFFFF'), 0, .24, -.02, head); r.rotation.x = Math.PI / 2; }
  if (L.hat === 'chechia') { add(CYL(.37, .4, .26, 24), M(L.hatc === '#FF5A5F' ? '#C1121F' : L.hatc), 0, .3, -.02, head); add(SPH(.37, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(L.hatc === '#FF5A5F' ? '#C1121F' : L.hatc), 0, .42, -.02, head).scale.y = .25; }
  if (L.hat === 'kufi') { const w = M(L.hatc === '#FF5A5F' ? '#FFFFFF' : L.hatc); add(CYL(.39, .41, .17, 24), w, 0, .28, -.02, head); add(SPH(.39, 22, 8, 0, Math.PI * 2, 0, Math.PI / 2), w, 0, .36, -.02, head).scale.y = .2; const r = add(TOR(.4, .015, 5, 28), M('#E8B23A'), 0, .3, -.02, head); r.rotation.x = Math.PI / 2; }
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
  if (L.glasses === 'cat') { const f = M('#B5179E', { roughness: .35 }); [-1, 1].forEach(s => { const t = add(TOR(.075, .017, 6, 18), f, s * .145, .01, .35, head); t.scale.set(1.12, .9, 1); add(CONE(.026, .09, 6), f, s * .235, .075, .35, head).rotation.z = -s * .9; add(CYL(.01, .01, .3, 4), f, s * .24, .03, .2, head).rotation.x = Math.PI / 2; }); add(CYL(.01, .01, .08, 4), f, 0, .03, .35, head).rotation.z = Math.PI / 2; return; }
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
  const key = JSON.stringify([normLook(look), o.w, o.h, o.frame, o.ry, o.bg, !!o.crown, o.apron || '', !!o.badge].concat(o.fit ? [o.fit] : []));
  if (SNAP.has(key)) return SNAP.get(key);
  try {
    if (!SR) { SR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); SR.outputColorSpace = THREE.SRGBColorSpace; SR.toneMapping = THREE.NeutralToneMapping; SR.setPixelRatio(Math.min(2, devicePixelRatio || 1)); }
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#FFFFFF', '#C9AE98', 1.75)); const d = new THREE.DirectionalLight('#FFF1DE', 2.1); d.position.set(-3, 5, 6); sc.add(d);
    const p = buildPerson(look, o); p.rotation.y = o.ry; sc.add(p);
    if (o.frame === 'full') { const fl = new THREE.Mesh(geo('snapfl', () => new THREE.CircleGeometry(1, 40)), M('#E8C9A0')); fl.rotation.x = -Math.PI / 2; sc.add(fl); }
    const cam = new THREE.PerspectiveCamera(o.frame === 'full' ? 24 : 22, o.w / o.h, .1, 50);
    p.updateMatrixWorld(true); const hv = new THREE.Vector3(); p.userData.head.getWorldPosition(hv); const f = o.fit || Math.max(1, hv.y / 1.66);   // v22: grown-ups are taller
    if (o.frame === 'full') { cam.position.set(0, 1.7 * f, 6.6 * f); cam.lookAt(0, 1.08 * f, 0); } else if (o.frame === 'body') { cam.position.set(0, 1.25 * f, 6.2 * f); cam.lookAt(0, 1.0 * f, 0); } else { cam.position.set(0, hv.y + .29, 3.25); cam.lookAt(0, hv.y + .06, 0); }
    SR.setSize(o.w, o.h, false); SR.setClearColor(o.bg || 0, o.bg ? 1 : 0); SR.render(sc, cam);
    const url = SR.domElement.toDataURL('image/png');
    if (SNAP.size > 300) SNAP.delete(SNAP.keys().next().value);
    SNAP.set(key, url); return url;
  } catch (e) { return null; }
}

/* v38: a picture of any small 3D thing (the toy figurines in a visitor's bubble, the toy basket): same renderer, same cache */
export function snapObj(key, build, o) {
  o = Object.assign({ w: 96, h: 96, cam: [0, .8, 1.8], at: [0, .3, 0], fov: 26 }, o || {});
  const k = 'obj|' + key + '|' + o.w + 'x' + o.h; if (SNAP.has(k)) return SNAP.get(k);
  try {
    if (!SR) { SR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); SR.outputColorSpace = THREE.SRGBColorSpace; SR.toneMapping = THREE.NeutralToneMapping; SR.setPixelRatio(Math.min(2, devicePixelRatio || 1)); }
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#FFFFFF', '#C9AE98', 1.75)); const d = new THREE.DirectionalLight('#FFF1DE', 2.1); d.position.set(-3, 5, 6); sc.add(d);
    sc.add(build());
    const cam = new THREE.PerspectiveCamera(o.fov, o.w / o.h, .05, 50); cam.position.set(...o.cam); cam.lookAt(...o.at);
    SR.setSize(o.w, o.h, false); SR.setClearColor(0, 0); SR.render(sc, cam);
    const url = SR.domElement.toDataURL('image/png'); SNAP.set(k, url); return url;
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
  ok: null, LOOKS, KEEPER0, normLook, randomLook, personLook, choices, fits, sexOf, asSex, lookFor, keeperLook, hexOf, hashStr,
  face: c => faceUrl(c, false),
  snap: (look, o) => snap(look, o),
  snapObj: (key, build, o) => snapObj(key, build, o),
  fill: () => { if (!qT) qT = setTimeout(drain, 0); },
};
try { const c = document.createElement('canvas'); PEOPLE.ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { PEOPLE.ok = false; }
if (PEOPLE.ok) PEOPLE.fill(); else giveUp();
