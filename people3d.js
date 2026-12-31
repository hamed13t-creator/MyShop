/* MyShop v17: people and pets for the 3D room, and the choices of the avatar maker.
   A look is a small object saved with the keeper (p.keeper) or a customer (c.look):
   { skin, hair, hc, top, tc, bottom, bc, shoes, hat, hatc, glasses, extra, xc }
   v22 adds { eyes, mouth, brows, fx, beard, age, pat, pose } and more hair, hats, tops and extras (new choices go at the END of each list).
   v49 adds sex ('m', 'f', '' = a look from before v49: drawn exactly as it was) and shoe; what is for men, for ladies or for both is in FOR.
   Every choice is a short id, so saves stay tiny; unknown ids fall back to the first choice.
   v51: the people and animals themselves are drawn by kawaii.js and kawpets.js; here is only the empty puppet that the game turns. */
import * as THREE from './three.module.min.js';
import { Person, DATA, setSexOf } from './kawaii.js';
import { Pet } from './kawpets.js';

export const LOOKS = {
  skin: ['#FFE0C8', '#F6CBA6', '#E7B48A', '#D09A6E', '#B47B52', '#8C5A3A', '#6B4430'],
  hair: ['short', 'buzz', 'spiky', 'bob', 'long', 'pony', 'buns', 'braids', 'curly', 'afro', 'side', 'mohawk', 'topknot', 'wavy', 'bald',
    'fade', 'quiff', 'slick', 'locs', 'pixie', 'chignon', 'plait', 'halfup', 'fringe'],
  hc: ['#2A1A14', '#4A2C20', '#7C4A21', '#B5652B', '#E8A33D', '#F3D27A', '#9A9A9A', '#E85D8A', '#5B6CFF'],
  top: ['tee', 'stripes', 'hoodie', 'jacket', 'dress', 'abaya', 'polo', 'overalls', 'jersey', 'gandoura',
    'shirt', 'sweater', 'suit', 'burnous', 'blouse', 'summer', 'kaftan'],
  tc: ['#FF5A5F', '#FF9F1C', '#FFD23F', '#3DDC84', '#2EC4B6', '#4D9BFF', '#7C5CFF', '#FF7AA2', '#FFFFFF', '#2F3E66'],
  bottom: ['pants', 'shorts', 'skirt', 'jeans', 'maxi'],
  bc: ['#2F5DA8', '#334155', '#9D2A4B', '#2F3E66', '#F2B705', '#FF7AA2', '#3DDC84'],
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
const BC53 = { '#7C4A21': '#9D2A4B', '#E8B57A': '#F2B705' };      // v53: the brown and the tan trousers looked like bare legs: wine red and yellow instead
export function normLook(o) { const L = {}; for (const k in LOOKS) L[k] = pick(k, (o || {})[k]); L.bc = BC53[L.bc] || L.bc; return L; }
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

setSexOf(sexOf);

/* ---------- the puppet: groups for the body, head, arms and legs that the game turns; the drawn person (kawaii.js) follows them ---------- */
const grp = (x, y, z, p) => { const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); g.userData.part = true; if (p) p.add(g); return g; };
export function buildPerson(look, opt) {
  const L = normLook(look), k = new THREE.Group(), body = grp(0, 0, 0, k), man = L.sex === 'm', lady = L.sex === 'f';
  const legs = [-1, 1].map(s => grp(s * .12, .52, 0, body)), arms = [-1, 1].map(s => { const a = grp(s * .31, 1.06, 0, body); a.rotation.z = s * .14; return a; }), head = grp(0, 1.66, 0, body), eyes = grp(0, .01, 0, head);
  const POSE = { wave: [0, 2.6], cheer: [-2.5, 2.5], thumbs: [-.2, 1.2] }[L.pose]; if (POSE) { arms[0].rotation.z = POSE[0] || arms[0].rotation.z; arms[1].rotation.z = POSE[1]; if (L.pose === 'thumbs') arms[1].rotation.x = -1.1; }
  const AGE = { teen: [1.05, 1.14, .93], adult: [1.13, 1.3, .84], grand: [1.12, 1.22, .86] }[L.age];
  if (AGE) { const wd = man && L.age !== 'teen' ? 1.06 : lady && L.age !== 'teen' ? .97 : 1; body.scale.set(AGE[0] * wd, AGE[1], AGE[0]); head.scale.set(AGE[2] / AGE[0] / wd, AGE[2] / AGE[1], AGE[2] / AGE[0]); head.position.y = 1.31 + .35 * AGE[2] / AGE[1]; if (L.age === 'grand') body.rotation.x = .07; }
  k.userData = { body, head, arms, legs, eyes, look: L }; k.userData.kw = new Person(k, L, opt); return k;
}
export function buildPet(id) { const g = new THREE.Group(); g.userData = { body: grp(0, 0, 0, g), head: grp(0, .6, .2, g) }; g.userData.kw = new Pet(g, id); return g; }

/* pictures of people for the screens (faces in lists, the avatar maker): one small renderer, pictures kept in a cache */
let SR = null, KEEP = null; const SNAP = new Map();
function snapGL() { if (!SR) { SR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); SR.outputColorSpace = THREE.SRGBColorSpace; SR.toneMapping = THREE.NeutralToneMapping; SR.setPixelRatio(Math.min(2, devicePixelRatio || 1)); } return SR; }
function snapScene() { const sc = new THREE.Scene(), d = new THREE.DirectionalLight('#FFF1DE', 2.1); sc.add(new THREE.HemisphereLight('#FFFFFF', '#C9AE98', 1.75)); d.position.set(-3, 5, 6); sc.add(d); return sc; }
const FLOOR = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshStandardMaterial({ color: '#E8C9A0', roughness: .75 })); FLOOR.rotation.x = -Math.PI / 2;
export function snap(look, o) {
  o = Object.assign({ w: 96, h: 96, frame: 'head', ry: .25, bg: null }, o || {});
  const key = JSON.stringify([normLook(look), o.w, o.h, o.frame, o.ry, o.bg, !!o.crown, o.apron || '', !!o.badge].concat(o.fit ? [o.fit] : []));
  if (SNAP.has(key)) return SNAP.get(key); if (!DATA.ok) return null;
  try {
    const R = snapGL(), sc = snapScene(), p = buildPerson(look, { apron: o.apron, crown: o.crown, badge: o.badge, still: true }), q = p.userData.kw; p.rotation.y = o.ry; sc.add(p); if (o.frame === 'full') sc.add(FLOOR);
    const [hy, r, top] = q.size, f = o.fit ? 2.26 : top, cam = new THREE.PerspectiveCamera(o.frame === 'head' ? 22 : 24, o.w / o.h, .1, 50);
    if (o.frame === 'full') { cam.position.set(0, .66 * f, 3.05 * f); cam.lookAt(0, .53 * f, 0); } else if (o.frame === 'body') { const y = hy - r * .95; cam.position.set(0, y + .2, 10.2 * r); cam.lookAt(0, y, 0); } else { cam.position.set(0, hy + r * .5, 8.6 * r); cam.lookAt(0, hy + r * .12, 0); }
    R.setSize(o.w, o.h, false); R.setClearColor(o.bg || 0, o.bg ? 1 : 0); R.render(sc, cam);
    const url = R.domElement.toDataURL('image/png'); if (KEEP) q.dispose(); else KEEP = q;      // one is kept, so its shader stays ready for the next picture
    if (SNAP.size > 300) SNAP.delete(SNAP.keys().next().value);
    SNAP.set(key, url); return url;
  } catch (e) { console.warn('snap', e); return null; }
}

/* v38: a picture of any small 3D thing (the toy figurines in a visitor's bubble, the toy basket): same renderer, same cache */
export function snapObj(key, build, o) {
  o = Object.assign({ w: 96, h: 96, cam: [0, .8, 1.8], at: [0, .3, 0], fov: 26 }, o || {});
  const k = 'obj|' + key + '|' + o.w + 'x' + o.h; if (SNAP.has(k)) return SNAP.get(k);
  try {
    snapGL(); const sc = snapScene();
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
  if (!DATA.ok) { Q.set(faceKey(c), c); return null; }                 // the pieces are still coming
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
  qT = 0; if (!DATA.ok) return; budgetT = performance.now(); budget = 0;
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
try { PEOPLE.ok = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { PEOPLE.ok = false; }
DATA.p.then(() => { if (DATA.fail) PEOPLE.ok = false; if (PEOPLE.ok) PEOPLE.fill(); else giveUp(); });
