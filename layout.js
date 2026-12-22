'use strict';
/* MyShop v18-v19: the free shop layout (the 3D room). Plain data and rules, no drawing: room3d.js draws it and moves it,
   placeDecor() asks it whether a new thing still has a free spot (the grid replaced the v12 space meter).
   Units are metres, as in room3d.js: floor x -4.1..4.4 (left wall .. front right), z -3.1..3.4 (back wall .. front).
   The layout is saved in p.room.lay: { key: { x, z, r } } for floor things (r = quarter turns),
   { w: 'b' | 'l', u } for things on the walls (b = back wall, u = x; l = left wall, u = z).
   Keys: side, counter, shelf, aqua, cage, rug, plant, plant2, nest, nest2, and 'w:' + wall thing. The door and the window do not move. */
const LAY = { x0: -4.1, x1: 4.4, z0: -3.1, z1: 3.4, g: .25, size: 0 };
/* v19: the room grows with the shop: the floor goes further to the front and to the right (the back wall, the left wall and the door stay) */
const LSIZE = [[4.4, 3.4], [5.4, 4.4], [6.4, 5.4]];
const laySize = p => Math.max(0, Math.min(2, (p && p.room && p.room.sz) | 0));     // v23: the size the kid bought (economy.js keeps old shops' size)
function layArea(p) {
  const s = p ? laySize(p) : 0; LAY.size = s; [LAY.x1, LAY.z1] = LSIZE[s];
  LAY.side = !!(p && typeof staffOn === 'function' && staffOn(p));               // v24: the side door to the warehouse (left wall, at the front)
  LWALL.b.hi = +(LAY.x1 - .45).toFixed(2); LWALL.l.hi = +(LAY.z1 - (LAY.side ? 2.1 : .45)).toFixed(2);
  LSHELF.l.hi = LAY.side ? Math.max(LSHELF.l.lo, +(LAY.z1 - 4.0).toFixed(2)) : .9;
  LDOOR2[0] = LAY.x0; LDOOR2[1] = LAY.z1 - 1.75; LDOOR2[2] = LAY.x0 + 1.25; LDOOR2[3] = LAY.z1;
  return s;
}
/* things that stand on the floor: their box around their own centre at no turn [x0, z0, x1, z1]; reach = where a customer stands to use it */
const LFOOT = {
  side: { b: [-.4, -1.5, .6, 1.5], reach: [1.05, 0], turn: true },
  counter: { b: [-1.5, -1.5, 1.5, 1.0], keep: [-1.2, -1.5, .7, -.3], reach: [.35, 1.4], turn: true },
  shelf: { b: [-2.3, -.3, 2.3, .35], reach: [0, 1.0], wallf: true },            // hangs on a wall; nothing can stand under it
  aqua: { b: [-.75, -.5, .75, .5], turn: true }, cage: { b: [-.375, -.375, .375, .375] },
  pine: { b: [-.75, -.75, .75, .75] }, plant: { b: [-.375, -.375, .375, .375] }, nest: { b: [-.5, -.5, .5, .5], turn: true },
  rug: { b: [-1.5, -1.05, 1.5, 1.05], flat: true, turn: true },                  // lies under things: it blocks nothing (v23: its size comes from the carpet kind, rugFoot)
  // v23: furniture the kid buys (FURN in data.js); the ones with product places have a reach
  side2: { b: [-.4, -1.5, .6, 1.5], reach: [1.05, 0], turn: true }, basket: { b: [-.5, -.5, .5, .5], reach: [0, .95], turn: true },
  island: { b: [-1.35, -.6, 1.35, .6], reach: [0, 1.1], turn: true }, fridge: { b: [-.65, -.45, .65, .5], reach: [0, 1.0], turn: true },
  stand: { b: [-.95, -.5, .95, .5], reach: [0, 1.0], turn: true }, luxc: { b: [-1.0, -.65, 1.0, .8], reach: [0, 1.15], turn: true },   // v35
  counter2: { b: [-1.1, -1.05, 1.1, .5], reach: [0, 1.05], turn: true },          // v24: the second till; its helper stands behind it
  dogh: { b: [-.8, -.7, .8, .8], turn: true }, cattw: { b: [-.75, -.6, .75, .6], turn: true }, play: { b: [-1.1, -.8, 1.15, .85], turn: true },
};
const rugFoot = p => { const k = RUGK.find(x => x[0] === ((p && p.room && p.room.rugk) || 'oval')) || RUGK[0]; LFOOT.rug.b = [-k[2] / 2, -k[3] / 2, k[2] / 2, k[3] / 2]; return k; };
const furnOn = p => FURN.filter(f => p && p.room && p.room.furn && p.room.furn[f[0]] === true);
const LDOOR = [2.6, -3.1, 4.4, -1.85];                                           // the door and the way in stay free
const LIN = [3.3, -2.3];
const LDOOR2 = [-4.1, 1.65, -2.85, 3.4];                                         // v24: the side door's way stays free (set by layArea)                                                         // where customers come in
const LWALL = { b: { y: 3.45, lo: -3.65, hi: 3.95, no: [[-2.6, .8]] }, l: { y: 3.0, lo: -2.65, hi: 2.95, no: [[-2.15, .15]] } };   // the shop sign; the window
const LSHELF = { b: { lo: -1.6, hi: .15 }, l: { lo: -.6, hi: .9 } };            // the wall shelf keeps off the door and the corners
const LWW = .8;                                                                  // a wall thing is 80 cm wide
const LDEF = { side: { x: -3.7, z: -.35, r: 0 }, counter: { x: -1.1, z: .65, r: 0 }, shelf: { w: 'b', u: -.85 }, aqua: { x: 3.15, z: 1.65, r: 0 }, cage: { x: 2.15, z: -2.35, r: 0 }, rug: { x: 1.15, z: 2.35, r: 0 } };
const LWS = [['b', -3.3], ['b', 1.25], ['l', 1.7], ['b', 2.35], ['b', 3.3], ['l', .45]];   // the old wall slots (v12-v17), for old saves
const LORDER = ['counter', 'shelf', 'side', 'aqua', 'cage', 'rug', 'counter2', 'side2', 'island', 'fridge', 'stand', 'luxc', 'basket', 'dogh', 'cattw', 'play', 'plant', 'plant2', 'nest', 'nest2'];
/* v23: first places of the furniture, spread over this room's floor (the nearest free spot wins) */
const LFDEF = { counter2: () => [LAY.x1 - 1.4, (LAY.z0 + LAY.z1) / 2 + .6], side2: () => [-3.7, LAY.z1 - (LAY.side ? 3.4 : 1.7)], basket: () => [.6, 2.2], island: () => [(LAY.x0 + LAY.x1) / 2 + .6, (LAY.z0 + LAY.z1) / 2 + .4], fridge: () => [LAY.x1 > 5 ? LAY.x1 - .9 : 1.9, -2.55],
  stand: () => [LAY.x1 - 1.2, (LAY.z0 + LAY.z1) / 2 + .3], luxc: () => [LAY.x1 - 1.3, LAY.z1 - .9], dogh: () => [-3.0, LAY.z1 - 1.0], cattw: () => [-1.2, LAY.z1 - .8], play: () => [LAY.x1 - 1.4, LAY.z1 - 1.0] };

/* what is in this shop's room now: key -> its kind */
function layItems(p) {
  const out = { counter: 'counter', shelf: 'shelf', side: 'side' };
  if (p.eq.aqua) out.aqua = 'aqua'; if (p.eq.cage) out.cage = 'cage'; if (p.room.rug) { out.rug = 'rug'; rugFoot(p); }
  furnOn(p).forEach(f => { out[f[0]] = f[0]; });
  floorThings(p).forEach(f => { if (f.home) out[f.k] = 'nest'; else if (f.d.slot === 'plant') out[f.k] = f.d.id === 'plant_pine' ? 'pine' : 'plant'; });
  Object.values(wallLayout(p)).forEach(k => { out['w:' + k] = 'wall'; });
  return out;
}
const isWallK = k => k === 'shelf' || k.startsWith('w:');
function layDefault(p, k, kind) {
  if (LDEF[k]) return Object.assign({}, LDEF[k]);
  if (LFDEF[k]) { const [x, z] = LFDEF[k](); return { x, z, r: 0 }; }
  if (kind === 'wall') { const i = Object.keys(wallLayout(p)).find(i => wallLayout(p)[i] === k.slice(2)), s = LWS[+i] || LWS[0]; return { w: s[0], u: s[1] }; }
  const at = p.room.pos[k], d = { plant: [1.15, -.1], plant2: [-2.5, 3.0], nest: [-3.4, 1.7], nest2: [-2.1, 2.85] }[k] || [0, 1];
  let xz = at ? [-3.9 + (at[0] - 14) / 372 * 8.1, -2.3 + (at[1] - 150) / 126 * 5.6] : d;      // the old 2D place (same map as room3d.js to3)
  if (!at && kind === 'pine') xz = k === 'plant' ? [1.5, 2.6] : [-2.95, 2.6];
  return { x: xz[0], z: xz[1], r: 0 };
}
/* the box of a thing on the floor, in room metres: [x0, z0, x1, z1] */
function layRot(x, z, r) { r = ((r % 4) + 4) % 4; return r === 0 ? [x, z] : r === 1 ? [z, -x] : r === 2 ? [-x, -z] : [-z, x]; }   // three.js rotation.y = r * 90 degrees
function layBox(kind, o) {
  let f = LFOOT[kind]; if (!f) return null;
  let x = o.x, z = o.z, r = o.r || 0;
  if (kind === 'shelf') { if (o.w === 'l') { x = LAY.x0 + .3; z = o.u; r = 1; } else { x = o.u; z = LAY.z0 + .3; r = 0; } }
  return layBoxR(f.b, x, z, r);
}
function layBoxR(b, x, z, r) {
  const c = [layRot(b[0], b[1], r), layRot(b[2], b[1], r), layRot(b[0], b[3], r), layRot(b[2], b[3], r)];
  return [x + Math.min(...c.map(q => q[0])), z + Math.min(...c.map(q => q[1])), x + Math.max(...c.map(q => q[0])), z + Math.max(...c.map(q => q[1]))];
}
const layHit = (a, b) => a[0] < b[2] - 1e-3 && b[0] < a[2] - 1e-3 && a[1] < b[3] - 1e-3 && b[1] < a[3] - 1e-3;
/* where a thing sits in the room: { x, z, ry } (for wall things y too) */
function layPose(kind, o) {
  if (kind === 'wall') return o.w === 'l' ? { x: LAY.x0 + .05, y: LWALL.l.y, z: o.u, ry: Math.PI / 2 } : { x: o.u, y: LWALL.b.y, z: LAY.z0 + .05, ry: 0 };
  if (kind === 'shelf') return o.w === 'l' ? { x: LAY.x0 + .3, y: 0, z: o.u, ry: Math.PI / 2 } : { x: o.u, y: 0, z: LAY.z0 + .3, ry: 0 };
  return { x: o.x, y: 0, z: o.z, ry: (o.r || 0) * Math.PI / 2 };
}
/* a point given in a thing's own place (metres from its centre, before its turn) -> the room */
function layAt(kind, o, lx, lz) { const P = layPose(kind, o), r = Math.round(P.ry / (Math.PI / 2)), [a, b] = layRot(lx, lz, r); return [P.x + a, P.z + b]; }

/* where a wall thing or the shelf may slide on wall w: the 25 cm steps inside its range [lo, hi, base] (the shelf keeps its old place, -0.85) */
function layRange(kind, w) {
  const R = kind === 'wall' ? LWALL[w] : LSHELF[w], base = kind === 'shelf' ? .15 : 0, g = LAY.g;
  return [+(base + Math.ceil((R.lo - base) / g - 1e-6) * g).toFixed(3), +(base + Math.floor((R.hi - base) / g + 1e-6) * g).toFixed(3), base];
}
/* snap to the 25 cm grid and keep inside the room */
function laySnap(kind, o) {
  if (kind === 'wall' || kind === 'shelf') {
    const [lo, hi, base] = layRange(kind, o.w), u = base + Math.round((o.u - base) / LAY.g) * LAY.g;
    return { w: o.w, u: +Math.max(lo, Math.min(hi, u)).toFixed(3) };
  }
  const r = ((o.r || 0) % 4 + 4) % 4, b = layBoxR(LFOOT[kind].b, 0, 0, r), w = b[2] - b[0], d = b[3] - b[1];
  let x0 = LAY.x0 + Math.round((o.x + b[0] - LAY.x0) / LAY.g) * LAY.g, z0 = LAY.z0 + Math.round((o.z + b[1] - LAY.z0) / LAY.g) * LAY.g;
  x0 = Math.max(LAY.x0, Math.min(LAY.x1 - w, x0)); z0 = Math.max(LAY.z0, Math.min(LAY.z1 - d, z0));
  return { x: +(x0 - b[0]).toFixed(3), z: +(z0 - b[1]).toFixed(3), r };
}

/* the walking grid of a layout (1 = blocked): the same 25 cm cells as room3d.js */
const LNX = 42, LNZ = 34;                                    // v19: the grid of the biggest room; cells outside this shop's room are blocked
function layGrid(items, lay) {
  const B = new Uint8Array(LNX * LNZ);
  for (const k in lay) { const kind = items[k]; if (!kind || kind === 'wall' || kind === 'rug') continue; const b = layBox(kind, lay[k]); if (!b) continue;
    for (let i = 0; i < LNX; i++) for (let j = 0; j < LNZ; j++) { const x = LAY.x0 + (i + .5) * LAY.g, z = LAY.z0 + (j + .5) * LAY.g; if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) B[j * LNX + i] = 1; } }
  for (let i = 0; i < LNX; i++) for (let j = 0; j < LNZ; j++) { const x = LAY.x0 + (i + .5) * LAY.g, z = LAY.z0 + (j + .5) * LAY.g; if (x < LAY.x0 + LAY.g || x > LAY.x1 - LAY.g || z < LAY.z0 + LAY.g || z > LAY.z1 - LAY.g) B[j * LNX + i] = 1; }   // the border ring and outside the room
  return B;
}
const layCell = (x, z) => [Math.max(0, Math.min(LNX - 1, Math.floor((x - LAY.x0) / LAY.g))), Math.max(0, Math.min(LNZ - 1, Math.floor((z - LAY.z0) / LAY.g)))];
function layReach(B, from, to) {                          // can a customer walk from one point to another (4 directions)
  const [si, sj] = layCell(...from), [ti, tj] = layCell(...to), goal = tj * LNX + ti;
  if (B[sj * LNX + si] || B[goal]) return false;
  const seen = new Uint8Array(LNX * LNZ), q = [sj * LNX + si]; seen[q[0]] = 1;
  for (let h = 0; h < q.length; h++) { const c = q[h]; if (c === goal) return true; const i = c % LNX, j = (c / LNX) | 0;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + di, v = j + dj, n = v * LNX + u; if (u < 0 || v < 0 || u >= LNX || v >= LNZ || B[n] || seen[n]) continue; seen[n] = 1; q.push(n); } }
  return false;
}
/* is this layout fine for key k? null = yes; else why not: 'door', 'keeper', 'over' (something is there), 'wall' (window, door, sign), 'counter' or 'shelf' (customers cannot reach it) */
function layWhy(items, lay, k) {
  const kind = items[k], o = lay[k];
  if (kind === 'wall') {
    const R = LWALL[o.w]; if (o.u < R.lo - 1e-3 || o.u > R.hi + 1e-3 || R.no.some(([a, b]) => o.u > a && o.u < b)) return 'wall';
    for (const q in lay) { if (q === k) continue; const p2 = lay[q];
      if (items[q] === 'wall' && p2.w === o.w && Math.abs(p2.u - o.u) < LWW - 1e-3) return 'over';
      if (items[q] === 'shelf' && o.w === 'l' && p2.w === 'l' && Math.abs(p2.u - o.u) < 2.3 + LWW / 2 - 1e-3) return 'over'; }   // above the back shelf is fine (higher)
    return null;
  }
  if (kind === 'shelf') { const R = LSHELF[o.w]; if (!R || o.u < R.lo - 1e-3 || o.u > R.hi + 1e-3) return 'wall';
    for (const q in lay) if (items[q] === 'wall' && o.w === 'l' && lay[q].w === 'l' && Math.abs(lay[q].u - o.u) < 2.3 + LWW / 2 - 1e-3) return 'over'; }
  const b = layBox(kind, o); if (!b) return null;
  if (b[0] < LAY.x0 - 1e-3 || b[2] > LAY.x1 + 1e-3 || b[1] < LAY.z0 - 1e-3 || b[3] > LAY.z1 + 1e-3) return 'over';
  if (kind === 'rug') return null;
  if (layHit(b, LDOOR) || (LAY.side && layHit(b, LDOOR2))) return 'door';
  for (const q in lay) {
    const qk = items[q]; if (q === k || !qk || qk === 'wall' || qk === 'rug') continue;
    const b2 = layBox(qk, lay[q]); if (!b2 || !layHit(b, b2)) continue;
    const keepOf = (kk, oo) => { const P = layPose('counter', oo); return layBoxR(LFOOT.counter.keep, P.x, P.z, oo.r || 0); };
    if ((qk === 'counter' && layHit(b, keepOf(qk, lay[q]))) || (kind === 'counter' && layHit(b2, keepOf(kind, o)))) return 'keeper';
    return 'over';
  }
  return layPaths(items, lay);
}
/* customers must reach the counter, the wall shelf and the side cabinet from the door */
function layPaths(items, lay) {
  const B = layGrid(items, lay);
  for (const [k, why] of [['counter', 'counter'], ['shelf', 'shelf'], ['side', 'shelf']].concat(Object.keys(lay).filter(q => items[q] && LFOOT[items[q]] && LFOOT[items[q]].reach && !['counter', 'shelf', 'side'].includes(q)).map(q => [q, 'shelf']))) {
    if (!lay[k]) continue; const f = LFOOT[items[k] || k], to = layAt(k, lay[k], f.reach[0], f.reach[1]);
    if (!layReach(B, LIN, to)) return why;
  }
  return null;
}
/* the nearest free spot for k (same turn first, then the other turns); null when the room is full */
function layFree(items, lay, k, from) {
  const kind = items[k], o = from || lay[k], test = c => { const L = Object.assign({}, lay, { [k]: c }); return !layWhy(items, L, k); };
  if (kind === 'wall' || kind === 'shelf') {
    const cands = [];
    for (const w of ['b', 'l']) { const [lo, hi] = layRange(kind, w); for (let u = lo; u <= hi + 1e-3; u += LAY.g) cands.push({ w, u: +u.toFixed(3), d: Math.abs(u - o.u) + (w === o.w ? 0 : 6) }); }
    cands.sort((a, b) => a.d - b.d);
    for (const c of cands) { const s = { w: c.w, u: c.u }; if (test(s)) return s; }
    return null;
  }
  const turns = LFOOT[kind].turn ? [0, 1, 2, 3].map(t => ((o.r || 0) + t) % 4) : [o.r || 0];
  for (const r of turns) {
    const cands = [];
    for (let x = LAY.x0; x <= LAY.x1 + 1e-6; x += LAY.g) for (let z = LAY.z0; z <= LAY.z1 + 1e-6; z += LAY.g) cands.push([x, z, Math.hypot(x - o.x, z - o.z)]);
    cands.sort((a, b) => a[2] - b[2]);
    const seen = new Set();
    for (const [x, z] of cands) { const s = laySnap(kind, { x, z, r }), key = s.x + ',' + s.z; if (seen.has(key)) continue; seen.add(key); if (test(s)) return s; }
  }
  return null;
}
/* the layout of this shop: saved places first (in the order of LORDER, then wall things), then defaults;
   a thing whose place is not free goes to the nearest free spot. fail = things that found no spot (the room is full). */
function layOf(p, extraItems, savedIn) {
  layArea(p);
  const items = Object.assign(layItems(p), extraItems || {}), saved = savedIn || (p.room && p.room.lay) || {}, lay = {}, fail = [];
  const keys = Object.keys(items).sort((a, b) => { const ia = LORDER.indexOf(a), ib = LORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a < b ? -1 : 1); });
  for (const pass of [true, false]) for (const k of keys) {
    const s = saved[k], ok = s && typeof s === 'object' && (isWallK(k) ? (s.w === 'b' || s.w === 'l') && isFinite(s.u) : isFinite(s.x) && isFinite(s.z));
    if (pass !== !!ok || lay[k]) continue;
    const kind = items[k], was = ok ? (isWallK(k) ? { w: s.w, u: +s.u } : { x: +s.x, z: +s.z, r: (s.r | 0) }) : null;
    if (was) { lay[k] = was; if (!layWhy(items, lay, k)) continue; }                  // v44.1: a place that is still fine stays exactly as it is (a thing against the front wall used to slip 5 cm)
    const want = laySnap(kind, was || layDefault(p, k, kind));
    lay[k] = want;
    if (layWhy(items, lay, k)) { const f = layFree(items, lay, k, want); if (f) lay[k] = f; else { delete lay[k]; fail.push(k); } }
  }
  return { items, lay, fail };
}
/* v18: the grid replaces the space meter: is there still a free spot for these new things? */
function layRoomFor(p, extra) { try { return !layOf(p, extra).fail.length; } catch (e) { return true; } }
/* names of things for the editor's tag */
function layName(p, k) {
  if (k === 'side') return t('lay_side'); if (k === 'counter') return t('lay_counter'); if (k === 'shelf') return t('lay_shelf');
  if (k === 'aqua') return t('slot_aqua'); if (k === 'cage') return t('slot_cage'); if (k === 'rug') return t('rugT');
  if (FURN.some(f => f[0] === k)) return t('fu_' + k);
  if (k.startsWith('w:')) { const w = k.slice(2); if (w === 'poster') { const d = eqOf(p, 'poster'); return d ? t('d_' + d.id) : t('slot_poster'); } return t('ri_' + w); }
  const two = k.endsWith('2'), d = eqOf(p, k.startsWith('nest') ? 'pet' : 'plant', two);
  return d ? (k.startsWith('nest') ? '🏠 ' : '') + t('d_' + d.id) : k;
}

/* v19: ready-made layouts. Each one places the big furniture; everything else keeps its place or moves to the nearest free spot.
   'reset' puts everything back where it stood in v17. They work in every room size (the room only grows to the front and right). */
const LPRESETS = {
  reset: {},
  walk: { counter: { x: -1.6, z: 1.4, r: 0 }, aqua: { x: 3.3, z: 2.6, r: 0 }, rug: { x: 1.15, z: .4, r: 0 } },
  cosy: { counter: { x: 1.15, z: .65, r: 0 }, aqua: { x: -2.6, z: 2.6, r: 0 }, rug: { x: -1.6, z: .4, r: 0 }, side: { x: -3.7, z: -.35, r: 0 } },
  market: { counter: { x: 2.4, z: 1.4, r: 1 }, aqua: { x: -2.85, z: 2.6, r: 0 }, rug: { x: -.35, z: .4, r: 0 }, shelf: { w: 'b', u: -.85 } },
};
const LPRESET_E = { reset: '↩️', walk: '🚶', cosy: '🛋️', market: '🏪' };
/* the layout a preset gives this shop (the floor things that are not in it keep their places when they still fit) */
function layPreset(p, id, cur) {
  const P = LPRESETS[id] || {}, keep = Object.assign({}, cur || (p.room && p.room.lay) || {});
  if (id === 'reset') return layOf(p, null, { _: 1 });
  for (const k of ['counter', 'side', 'shelf', 'aqua', 'cage', 'rug']) delete keep[k];
  layArea(p); rugFoot(p); const Q = {}; for (const k in P) Q[k] = laySnap(k, P[k]);          // on the 25 cm grid of this room
  return layOf(p, null, Object.assign({ _: 1 }, Q, keep));
}
