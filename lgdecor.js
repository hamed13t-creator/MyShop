'use strict';
/* MyShop v33: the lounge's own decor and layout (p.lg.dec), separate from the shop's.
   Same catalogue as the shop: paint, wallpaper, floor and lower wall (bought once, they work in both rooms), table cloths (free),
   plants and wall things (bought for the lounge itself: each is a real thing standing in that room).
   The Arrange screen moves the 4 indoor tables, the plants and the wall things; layout rules and the walking paths are here,
   room3d.js draws them and lounge.js shows the screens. */
const LG_TAB0 = [[-2.4, -.25], [.3, -.25], [-2.4, 2.0], [.3, 2.0]];                 // the 4 indoor tables at the start (centres)
const LG_TABT = [[1.3, -.25], [1.3, 2.0], [3.75, -.25], [3.75, 2.0]];             // the terrace tables at the start (x from where the terrace begins); v35: the kid moves them too
const LG_TABX = [[3.3, -.25], [3.3, 2.0], [5.9, -.25], [5.9, 2.0]];                // v35: the tables a bigger lounge brings
const LG_R = { x0: -4, x1: 4, z0: -3, z1: 3 };                                     // the indoor floor (v35: x1 grows with the lounge)
/* v35: the lounge grows when the kid buys it, like the shop: [price in USD, level, rent more a week in USD]. Each size is 2.6 m wider with 2 more tables;
   the second size also makes the terrace twice as big (4 tables) */
const LG_SZ = [[60, 55, 2], [100, 65, 3]];
function lgGeo(p) {
  const g = (p && p.lg) || {}, sz = Math.max(0, Math.min(LG_SZ.length, g.sz | 0)), x1 = 4 + 2.6 * sz, terr = !!(g.own && g.terr), tw = sz >= 2 ? 5.2 : 2.75;
  return { sz, x1, nIn: 4 + 2 * sz, terr, tw, tx1: x1 + tw, nT: terr ? (sz >= 2 ? 4 : 2) : 0 };
}
let LGG = lgGeo(null);                                                              // the lounge now (set by lgDec)
const lgOff = q => !!(q && q[2]);                                                  // v42: a table put in the box: [x, z, 1] (its number and its place stay)
const lgTabsAll = (L, terr) => L.tabs.concat(terr && L.tt ? L.tt : []);
const lgWallZ = w => w === 'b' && LGG.x1 > 4.5 ? LG_WALLZ.b.concat([[3.6, LGG.x1 - .3]]) : LG_WALLZ[w];
const LG_TH = 1.05, LG_PR = .35;                                                   // a table with its chairs (half a side), a plant (radius)
const LG_NOGO = [[-3.95, -3, -.7, -1.6, 'counter'], [1.85, -3, 3.55, -1.7, 'door'], [1.15, -2.1, 1.85, -1.35, 'waiter']];   // x0, z0, x1, z1: the counter, the way in, where the waiter waits
const LG_WALLZ = { b: [[-.75, 1.75]], l: [[.55, 2.95]] };                          // where wall things may hang: the back wall between the menu board and the door, the left wall after the windows
const LG_WW = .8, LG_WY = 2.0;                                                     // a wall thing's width and height on the wall
const LG_FLOORC = { wood: ['#D9A36A', '#B07A45'], checker: ['#F3E3C7', '#C98B4F'], tiles: ['#F1EEE8', '#CFC6B8'], stone: ['#CFCAC2', '#A39C90'], marble: ['#F4F4F5', '#C4C4CC'] };
const LG_CLOTH = ['#FFFFFF', '#FDE2E4', '#E0F2F1', '#FFF3C4', '#DDF1FB', '#ECE6FB', '#E76F51', '#2A9D8F'];
const LG_MAXP = 8, LG_MAXW = 6, LG_MINT = 2;
const LG_FREE = ['f_checker', 'd_zel_g'];                                          // the lounge came with these
const lgPlants = p => DECOR.filter(d => d.slot === 'plant' && (!d.season || typeof seasonOn !== 'function' || seasonOn(d.season) || ((p.lg.dec || {}).own || {})[d.id]));
const lgWallThings = () => ROOM_ITEMS.filter(x => !SIGN_K(x[0]));
const lgThing = id => { if (isFun(id)) { const f = lgFunDef(id); return f ? { id, kind: 'f', e: f[1], usd: f[2], lv: f[3], fun: true } : null; } const d = DECOR.find(x => x.id === id && x.slot === 'plant'); if (d) return { id, kind: 'f', e: d.e, usd: d.p, lv: 1 }; const w = ROOM_ITEMS.find(x => x[0] === id && !SIGN_K(x[0])); return w ? { id, kind: 'w', e: w[1], usd: w[2], lv: w[3] } : null; };
const lgThingName = id => isFun(id) ? t('lgf_' + id.slice(4)) : lgThing(id) && lgThing(id).kind === 'f' ? t('d_' + id) : t('ri_' + id);
const LG_TER = ['hedge', 'glass'];
function lgDec(p) {
  const g = p.lg, d = g.dec = isObj(g.dec) ? g.dec : {};
  if (typeof d.wc !== 'string') d.wc = '';
  if (!ROOM_WALLS.some(w => w[0] === d.wall)) d.wall = 'paint';
  if (!ROOM_FLOORS.some(f => f[0] === d.floor)) d.floor = 'checker';
  if (d.dado !== '' && !DADO_IDS().includes(d.dado)) d.dado = 'zel_g';
  if (typeof d.cloth !== 'string') d.cloth = '';
  if (!LG_TER.includes(d.ter)) d.ter = LG_TER[0];                                  // v46.1: what closes the terrace to the street
  if (!isObj(d.own)) d.own = { plant_pot: 2 };
  if (!LG_PFIN.some(f => f[0] === d.pfin)) d.pfin = 'black';                       // v36: the piano's finish, the finishes and table covers bought, a cover per table
  if (!Array.isArray(d.pown)) d.pown = []; if (!Array.isArray(d.covOwn)) d.covOwn = [];
  if (!Array.isArray(d.cov)) d.cov = []; d.cov = d.cov.map(c => LG_COV.some(x => x[0] === c) ? c : '');
  const ok2 = a => Array.isArray(a) && (a.length === 2 || a.length === 3) && a.every(v => typeof v === 'number' && isFinite(v));
  LGG = lgGeo(p);
  if (!Array.isArray(d.tabs) || d.tabs.length < 4 || !d.tabs.every(ok2)) d.tabs = LG_TAB0.map(a => a.slice());
  if (!Array.isArray(d.tt) || !d.tt.every(ok2)) d.tt = LG_TABT.slice(0, 2).map(a => a.slice());       // v35: the terrace tables (x from where the terrace begins)
  if (d.tt.length > 4) d.tt.length = 4; while (d.tt.length < 4) d.tt.push(LG_TABT[d.tt.length].slice());
  if (d.tabs.length > LGG.nIn) d.tabs.length = LGG.nIn;
  if (!Array.isArray(d.fl)) d.fl = [{ id: 'plant_pot', x: -3.6, z: 2.65 }, { id: 'plant_pot', x: 3.7, z: -2.45 }];
  if (!Array.isArray(d.wl)) d.wl = [];
  d.fl = d.fl.filter(o => isObj(o) && lgThing(o.id) && lgThing(o.id).kind === 'f' && isFinite(o.x) && isFinite(o.z));
  d.fl.forEach(o => { if (o.r != null && !(o.r >= 0 && o.r < 4)) delete o.r; });   // v36.2: quarter turns
  d.wl = d.wl.filter(o => isObj(o) && lgThing(o.id) && lgThing(o.id).kind === 'w' && (o.w === 'b' || o.w === 'l') && isFinite(o.u));
  d.fl.concat(d.wl).forEach(o => { const n = d.fl.concat(d.wl).filter(q => q.id === o.id).length; if ((d.own[o.id] | 0) < n) d.own[o.id] = n; });   // v44.1: what stands in the room is the kid's
  d.fl = d.fl.filter(o => !o.away); d.wl = d.wl.filter(o => !o.away);                // v44.1: a thing put away waits in the box (it is counted there)
  const n0 = d.tabs.length; while (d.tabs.length < LGG.nIn) d.tabs.push((LG_TABX[d.tabs.length - 4] || [LGG.x1 - 1.3, .9]).slice());   // v35: a bigger lounge brings new tables
  while (d.tabs.length > 1 && d.tabs.filter(q => !lgOff(q)).length < LG_MINT) d.tabs.find(lgOff).length = 2;       // v42: two tables always stay out (the party needs them)
  lgMend(d, n0 < d.tabs.length ? n0 : null);
  return d;
}
/* v44.1: a saved lounge always follows the rules. A bigger lounge after an update (or an older version's own rules) could leave two tables
   on top of each other; then the whole layout was "wrong": one table looked lost and nothing could be moved any more.
   Now everything that fits stays exactly where the kid put it, the rest goes to the nearest free spot, and what finds none waits in the box. */
let lgMendK = '';
const lgMendSig = d => JSON.stringify([LGG.sz, LGG.terr, d.tabs, d.tt, d.fl, d.wl]);
function lgMend(d, n0) {                          // n0: how many indoor tables there were before the lounge grew
  if (n0 == null && lgMendSig(d) === lgMendK) return;
  if (n0 != null || !lgFit(lgLayOf(d), LGG.terr).ok) {
    let r = lgSettle(d, n0 == null ? 99 : n0, false);
    if (r.lost) { const r2 = lgSettle(d, 99, true); if (r2.lost < r.lost) r = r2; }   // a table found no place: the tables choose first, plants and fun things after them
    const L = r.L; d.tabs = L.tabs; d.fl = L.fl.filter(o => !o.away); d.wl = L.wl.filter(o => !o.away);
    if (LGG.terr) L.tt.forEach(([x, z, o], i) => { d.tt[i] = o ? [+(x - LGG.x1).toFixed(2), z, 1] : [+(x - LGG.x1).toFixed(2), z]; });
  }
  lgMendK = lgMendSig(d);
}
function lgSettle(d, n0, tabsFirst) {
  const terr = LGG.terr, W = lgLayOf(d), L = lgLayOf(d), put = [], ok = () => lgFit(L, terr).ok;
  L.tabs.forEach(q => { q[2] = 1; }); if (terr) L.tt.forEach(q => { q[2] = 1; }); L.fl.forEach(o => { o.away = true; }); L.wl.forEach(o => { o.away = true; });
  const tk = W.tabs.map((q, i) => lgOff(q) ? '' : 't' + i).concat(terr ? W.tt.map((q, i) => lgOff(q) ? '' : 'u' + i) : []).filter(Boolean), old = tk.filter(k => k[0] === 'u' || +k.slice(1) < n0);
  const rest = W.fl.map((o, i) => [o, 'f' + i]).concat(W.wl.map((o, i) => [o, 'w' + i])).filter(([o]) => !o.away).map(x => x[1]);
  const listOf = k => L[{ t: 'tabs', u: 'tt', f: 'fl', w: 'wl' }[k[0]]], isT = k => k[0] === 't' || k[0] === 'u';
  const at = (k, x, z) => { const a = listOf(k), i = +k.slice(1); if (isT(k)) a[i] = [x, z]; else if (k[0] === 'f') { a[i].x = x; a[i].z = z; delete a[i].away; } else { a[i].w = x; a[i].u = z; delete a[i].away; } if (ok()) return true; if (isT(k)) a[i] = [x, z, 1]; else a[i].away = true; return false; };
  const home = k => { const q = W[{ t: 'tabs', u: 'tt', f: 'fl', w: 'wl' }[k[0]]][+k.slice(1)]; return isT(k) ? [q[0], q[1]] : k[0] === 'f' ? [q.x, q.z] : [q.w, q.u]; };
  const near = k => {                             // the nearest free spot
    const [hx, hz] = home(k); let c = [];
    if (k[0] === 't') { for (let x = -2.9; x <= LGG.x1 - 1; x += .25) for (let z = -1.85; z <= 1.96; z += .25) c.push([+x.toFixed(2), +z.toFixed(2)]); }
    else if (k[0] === 'u') { for (let x = LGG.x1 + 1.15; x <= LGG.tx1 - 1.4; x += .25) for (let z = -2; z <= 2.01; z += .25) c.push([+x.toFixed(2), +z.toFixed(2)]); }
    else if (k[0] === 'f') c = lgSpots(isFun(W.fl[+k.slice(1)].id) ? 'fun' : 'f', terr);
    else for (const w of ['b', 'l']) for (const [a, e] of lgWallZ(w)) for (let u = a + LG_WW / 2; u <= e - LG_WW / 2 + .001; u += .25) c.push([w, +u.toFixed(2)]);
    const far = k[0] === 'w' ? q => Math.abs(q[1] - hz) + (q[0] === hx ? 0 : 6) : q => Math.hypot(q[0] - hx, q[1] - hz);
    if (c.sort((a, b) => far(a) - far(b)).some(q => at(k, q[0], q[1]))) return true;
    const o = W[{ t: 'tabs', u: 'tt', f: 'fl', w: 'wl' }[k[0]]][+k.slice(1)]; if (isT(k)) { listOf(k)[+k.slice(1)] = [o[0], o[1], 1]; put.push(k); } return false;
  };
  const go = ks => { const wait = ks.filter(k => !at(k, ...home(k))); wait.forEach(near); };
  if (tabsFirst) { go(tk); go(rest); }
  else { const w = old.concat(rest).filter(k => !at(k, ...home(k))); w.filter(isT).forEach(near); w.filter(k => !isT(k)).forEach(near); go(tk.filter(k => !old.includes(k))); }
  return { L, lost: put.length };
}
function lgSpots(kind, terr) {
  if (kind === 'fun') {
    const sp = []; for (let x = .5; x <= LGG.x1 - .9; x += .25) sp.push([+x.toFixed(2), -2.66]); for (let x = -.25; x >= -.6; x -= .25) sp.push([+x.toFixed(2), -2.66]);
    for (let z = 1.6; z <= 2.6; z += .25) sp.push([-3.66, +z.toFixed(2)]); for (let z = 1.35; z >= .5; z -= .25) sp.push([-3.66, +z.toFixed(2)]);
    for (let x = -3.2; x <= (terr ? LGG.tx1 - 1 : LGG.x1 - 1); x += .5) for (let z = -1.2; z <= 2.2; z += .5) sp.push([+x.toFixed(2), +z.toFixed(2)]);
    return sp;
  }
  const spots = [[-3.6, 2.65], [3.7, -2.45], [3.6, 2.6], [-3.55, -1.25], [3.6, -1.0], [3.6, .6], [-1.1, 2.6], [1.7, 2.6], [-3.55, .9], [1.7, .85]];
  for (let x = -3.5; x <= (terr ? LGG.tx1 - .6 : LGG.x1 - .4); x += .5) for (let z = -1.2; z <= 2.7; z += .5) spots.push([+x.toFixed(2), +z.toFixed(2)]);
  return spots;
}
/* the layout as the rules and the 3D room use it (terrace tables where they stand now) */
const lgLayOf = d => ({ tabs: d.tabs.map(a => a.slice()), tt: d.tt.slice(0, LGG.nT || (LGG.sz >= 2 ? 4 : 2)).map(([x, z, o]) => o ? [+(LGG.x1 + x).toFixed(2), z, 1] : [+(LGG.x1 + x).toFixed(2), z]), fl: d.fl.map(o => Object.assign({}, o)), wl: d.wl.map(o => Object.assign({}, o)) });
const DADO_IDS = () => DADOS.map(x => x[0]);
const lgPlaced = (d, id) => d.fl.filter(o => o.id === id).length + d.wl.filter(o => o.id === id).length;
const lgStored = (d, id) => Math.max(0, (d.own[id] | 0) - lgPlaced(d, id));
const lgOwnsLook = (p, key) => LG_FREE.includes(key) || ((p.room && p.room.own) || []).includes(key);   // wallpaper, floor, lower wall: shared with the shop
/* where the tables stand (indoor ones from the layout, then the terrace) */
const lgOffs = p => lgTabsOf(p).map(lgOff);                                         // v42: which tables wait in the box (nobody sits there)
function lgTabsOf(p) { const d = lgDec(p), L = lgLayOf(d); return lgTabsAll(L, LGG.terr); }
/* ---------- the rules: everything inside the room, nothing on top of anything, the way in and the counter free, every table can be reached ---------- */
const lgBoxHit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const lgTabBox = ([x, z], m) => [x - LG_TH - (m || 0), z - LG_TH - (m || 0), x + LG_TH + (m || 0), z + LG_TH + (m || 0)];
const lgPlBox = (o, m) => isFun(o.id) ? lgFunBox(o, m) : [o.x - LG_PR - (m || 0), o.z - LG_PR - (m || 0), o.x + LG_PR + (m || 0), o.z + LG_PR + (m || 0)];   // v36: the fun things are bigger
function lgFitOne(L, key, terr) {             // why one thing does not fit ('' = it fits)
  const R = LG_R, X1 = LGG.x1, k = key[0], i = +key.slice(1), all = lgTabsAll(L, terr), me = k === 'u' ? L.tabs.length + i : i;
  if (k === 't' || k === 'u') {
    const [x, z] = all[me], b = lgTabBox([x, z]);
    if (k === 't' && (b[0] < R.x0 + .02 || b[1] < R.z0 + .02 || b[2] > X1 + .05 || b[3] > R.z1 + .05)) return 'out';
    if (k === 'u' && (b[0] < X1 + .05 || b[1] < -3.12 || b[2] > LGG.tx1 - .38 || b[3] > 3.12)) return 'out';     // v35: a terrace table stays on the deck
    if (LG_NOGO.some(n => lgBoxHit(b, n))) return 'nogo';
    if (all.some((q, j) => j !== me && !lgOff(q) && lgBoxHit(b, lgTabBox(q, -.05)))) return 'hit';
    if (L.fl.some(o => !o.away && lgBoxHit(lgTabBox([x, z], -.2), lgPlBox(o, -.05)))) return 'hit';
    return '';
  }
  if (k === 'f') {
    const o = L.fl[i], b = lgPlBox(o), w = isFun(o.id) ? .01 : .05;                   // v36: a fun thing may stand against the wall
    if (b[0] < R.x0 + w || b[1] < R.z0 + w || b[2] > (terr ? LGG.tx1 - .3 : X1 + .2) || b[3] > R.z1 + .2) return 'out';    // v35: plants may stand on the terrace
    if ([LG_NOGO[0], [2.05, -3, 3.35, -1.7], LG_NOGO[2]].some(n => lgBoxHit(b, n))) return 'nogo';        // the counter, the doorway itself, the waiter's spot
    if (all.some(q => !lgOff(q) && lgBoxHit(b, lgTabBox(q, -.2)))) return 'hit';
    if (L.fl.some((q, j) => j !== i && !q.away && lgBoxHit(b, lgPlBox(q, -.02)))) return 'hit';
    return '';
  }
  const o = L.wl[i], Z = lgWallZ(o.w);
  if (!Z || !Z.some(([a, c]) => o.u - LG_WW / 2 >= a - .01 && o.u + LG_WW / 2 <= c + .01)) return 'wall';
  if (L.wl.some((q, j) => j !== i && !q.away && q.w === o.w && Math.abs(q.u - o.u) < LG_WW - .01)) return 'hit';
  return '';
}
function lgFit(L, terr) {                       // the whole layout: { ok, key, why }
  const keys = L.tabs.map((q, i) => lgOff(q) ? '' : 't' + i).concat(terr && L.tt ? L.tt.map((q, i) => lgOff(q) ? '' : 'u' + i) : [], L.fl.map((o, i) => o.away ? '' : 'f' + i), L.wl.map((o, i) => o.away ? '' : 'w' + i)).filter(Boolean);   // put away things wait in storage
  for (const k of keys) { const w = lgFitOne(L, k, terr); if (w) return { ok: false, key: k, why: w }; }
  const G = lgGrid(L, terr), st = lgCell(G, LG_DOOR[0], LG_DOOR[1]), seen = lgFlood(G, st);
  const tabs = lgTabsAll(L, terr), nIn = L.tabs.length;
  for (let i = 0; i < tabs.length; i++) if (!lgOff(tabs[i]) && !lgRing(tabs[i]).some(q => { const c = lgCell(G, q[0], q[1]); return c >= 0 && seen[c]; })) return { ok: false, key: i < nIn ? 't' + i : 'u' + (i - nIn), why: 'path' };
  const wh = lgCell(G, 1.45, -1.65); if (wh < 0 || !seen[wh]) return { ok: false, key: '', why: 'path' };
  return { ok: true, key: '', why: '' };
}
/* ---------- walking: a grid of 25 cm squares; people go round the tables, the plants and the counter ---------- */
const LG_DOOR = [2.7, -2.55], LG_STEP = .25;
function lgGrid(L, terr) {
  const x0 = LG_R.x0, x1 = terr ? LGG.tx1 : LGG.x1, z0 = LG_R.z0, z1 = LG_R.z1, nx = Math.round((x1 - x0) / LG_STEP), nz = Math.round((z1 - z0) / LG_STEP), b = new Uint8Array(nx * nz);
  const tabs = lgTabsAll(L, terr).filter(q => !lgOff(q));
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + .5) * LG_STEP, z = z0 + (j + .5) * LG_STEP;
    let bl = x < x0 + .3 || (z < z0 + .3 && !(x > 2.15 && x < 3.25)) || x > x1 - .2 || z > z1 - .2;
    if (!bl && x < -.7 && x > -3.95 && z < -1.55) bl = true;                       // the counter and the cook
    if (!bl) bl = tabs.some(q => Math.abs(x - q[0]) < LG_TH - .05 && Math.abs(z - q[1]) < LG_TH - .05);
    if (!bl) bl = L.fl.some(o => { if (o.away) return false; if (!isFun(o.id)) return Math.hypot(x - o.x, z - o.z) < LG_PR + .12; const q = lgFunBox(o, .1); return x > q[0] && x < q[2] && z > q[1] && z < q[3]; });
    b[j * nx + i] = bl ? 1 : 0;
  }
  return { b, nx, nz, x0, z0 };
}
function lgCell(G, x, z) { const i = Math.floor((x - G.x0) / LG_STEP), j = Math.floor((z - G.z0) / LG_STEP); return i < 0 || j < 0 || i >= G.nx || j >= G.nz || G.b[j * G.nx + i] ? -1 : j * G.nx + i; }
const LG_NB = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function lgFlood(G, st, from) {                 // breadth first from one square: seen (and where each square was reached from)
  const seen = new Uint8Array(G.nx * G.nz); if (st < 0) return seen; const q = [st]; seen[st] = 1; if (from) from[st] = -1;
  for (let h = 0; h < q.length; h++) { const c = q[h], i = c % G.nx, j = (c / G.nx) | 0;
    for (const [di, dj] of LG_NB) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= G.nx || b >= G.nz) continue; const n = b * G.nx + a; if (seen[n] || G.b[n]) continue;
      if (di && dj && (G.b[j * G.nx + a] || G.b[b * G.nx + i])) continue; seen[n] = 1; if (from) from[n] = c; q.push(n); } }
  return seen;
}
const lgRing = ([x, z]) => [[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3], [-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].map(([a, b]) => [x + a, z + b]);
function lgLine(G, a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .1); for (let k = 1; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; if (lgCell(G, x, z) < 0) return false; } return true; }
/* the way from a to the table's chair (or to its side for the waiter): a list of points; straight lines where nothing is in the way */
function lgRoute(L, terr, a, ti, toPt) {
  const tabs = lgTabsAll(L, terr), T = tabs[ti]; if (!T) return [a, toPt];
  const G = lgGrid(L, terr), from = new Int32Array(G.nx * G.nz), st = lgCell(G, a[0], a[1]), seen = lgFlood(G, st, from);
  const ring = lgRing(T).map(q => [q, lgCell(G, q[0], q[1])]).filter(([, c]) => c >= 0 && seen[c]).sort((p, q) => Math.hypot(p[0][0] - toPt[0], p[0][1] - toPt[1]) - Math.hypot(q[0][0] - toPt[0], q[0][1] - toPt[1]));
  if (st < 0 || !ring.length) return [a, toPt];
  const cells = []; for (let c = ring[0][1]; c >= 0; c = from[c]) cells.push(c);
  const pts = [a].concat(cells.reverse().slice(1, -1).map(c => [G.x0 + (c % G.nx + .5) * LG_STEP, G.z0 + (((c / G.nx) | 0) + .5) * LG_STEP]), [ring[0][0]]);
  const out = [pts[0]]; let k = 0;                 // pull the string: skip corners when the way is free
  while (k < pts.length - 1) { let m = pts.length - 1; while (m > k + 1 && !lgLine(G, pts[k], pts[m])) m--; out.push(pts[m]); k = m; }
  out.push(toPt); return out;
}
/* a free spot for a new plant or wall thing (null = the room is full) */
function lgFreeSpot(p, kind, fid) {
  const d = lgDec(p), terr = LGG.terr, L = lgLayOf(d);
  if (kind === 'w') { for (const w of ['b', 'l']) for (const [a, c] of lgWallZ(w)) for (let u = a + LG_WW / 2; u <= c - LG_WW / 2 + .001; u += .25) { L.wl = d.wl.concat({ w, u: +u.toFixed(2) }); if (lgFit(L, terr).ok) return { w, u: +u.toFixed(2) }; } return null; }
  if (kind === 'fun') { for (const [x, z] of lgSpots('fun', terr)) { L.fl = d.fl.concat({ id: fid, x, z }); if (lgFit(L, terr).ok) return { x, z }; } return null; }
  for (const [x, z] of lgSpots('f', terr)) { L.fl = d.fl.concat({ x, z }); if (lgFit(L, terr).ok) return { x, z }; }
  return null;
}

/* ---------- the Lounge decor sheet (the lounge clock waits while it is open: data-lgp) ---------- */
function lgDecorHtml(p) {
  const d = lgDec(p), lv = level(p);
  const card = (k, id, pic, usd, need, on, owned, label) => { const lock = lv < need, own = !usd || owned;
    return '<button class="rcard' + (on ? ' sel' : '') + '" data-act="lgDecPick" data-k="' + k + '" data-v="' + id + '"' + (lock ? ' disabled' : '') + '>' + pic + '<b>' + label + '</b><small>' + (lock ? '🔒 ' + t('level', { n: need }) : own ? (on ? '✓' : t('equip')) : money(lp(usd))) + '</small></button>'; };
  const sw = (k, id) => '<svg viewBox="0 0 40 28" class="rsw rsw-' + k + '-' + id + '"><rect width="40" height="28" rx="6"/>' + (k === 'w' && WALLPAT[id] ? '<defs>' + WALLPAT[id].replace('id="wp"', 'id="lwps' + id + '"') + '</defs><rect width="40" height="28" rx="6" fill="url(#lwps' + id + ')"/>' : '') + (k === 'f' ? floorSwatch(id) : '') + '</svg>';
  const thing = (x, kind) => { const n = lgPlaced(d, x.id), st = lgStored(d, x.id), lock = lv < x.lv;
    return '<div class="dcard lgthing' + (n ? ' eq' : '') + '"><i>' + x.e + '</i><b>' + lgThingName(x.id) + '</b><small class="muted">' + (n || st ? bdi('×' + (n + st)) + (st ? ' · ' + t('lgStored', { n: bdi(String(st)) }) : '') : '&nbsp;') + '</small>' +
      (st ? '<button class="btn sm" data-act="lgThingPlace" data-id="' + x.id + '">' + t('lgPlace') + '</button>' : '') +
      '<button class="btn sm blue" data-act="lgThingBuy" data-id="' + x.id + '"' + (lock ? ' disabled' : '') + '>' + (lock ? '🔒 ' + t('level', { n: x.lv }) : '+1 · ' + money(lp(x.usd))) + '</button></div>'; };
  const nf = d.fl.filter(o => !isFun(o.id)).length, nw = d.wl.length;
  return '<div data-lgp="1"><div class="oh"><h2 style="margin:0">🎨 ' + t('lgDecT') + '</h2><span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span></div>' +
    '<p class="muted small">' + t('lgDecH') + '</p><button class="btn ghost avkb" data-act="lgArr">🔀 ' + t('lgArrB') + '</button>' +
    '<div class="chips wrap" style="margin:8px 0"><button class="chip" data-act="lgJump" data-v="lgfun">✨ ' + t('lgFunT') + '</button><button class="chip" data-act="lgJump" data-v="lgwins">🪟 ' + t('winT') + '</button>' + (G3D && p.lg.terr ? '<button class="chip" data-act="lgJump" data-v="lgters">⛱️ ' + t('lgTerrT') + '</button>' : '') + '<button class="chip" data-act="lgJump" data-v="lgcovs">🍽️ ' + t('lgCovT') + '</button></div>' +   // v36: straight to the new parts
    '<div class="muted small" style="margin-top:10px">' + t('roomPaint') + '</div><div class="swr"><button class="auto ' + (d.wc ? '' : 'sel') + '" data-act="lgDecPick" data-k="paint" data-v="">' + t('auto') + '</button>' + ROOM_PAINT.map(c => '<button class="' + (d.wc === c ? 'sel' : '') + '" style="background:' + c + '" data-act="lgDecPick" data-k="paint" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">' + t('roomWall') + '</div><div class="rcards">' + ROOM_WALLS.map(([id, pr, nd]) => card('wall', id, sw('w', id), pr, nd, d.wall === id, lgOwnsLook(p, 'w_' + id), t('rw_' + id))).join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">' + t('roomFloor') + '</div><div class="rcards">' + ROOM_FLOORS.map(([id, pr, nd]) => card('floor', id, sw('f', id), pr, nd, d.floor === id, lgOwnsLook(p, 'f_' + id), t('rf_' + id))).join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">🧱 ' + t('dadoT') + '</div><div class="rcards">' + card('dado', '', '<svg viewBox="0 0 40 28" class="rsw"><rect width="40" height="28" rx="6" fill="#F6E9D6"/></svg>', 0, 1, !d.dado, true, t('none')) + DADOS.map(([id, pr, nd]) => card('dado', id, dadoSw(id), pr, nd, d.dado === id, lgOwnsLook(p, 'd_' + id), t('rd_' + id))).join('') + '</div>' +
    (typeof winHtml === 'function' ? winHtml(p) + terHtml(p) : '') +                                              // v43: glass walls, curtains and blinds
    '<div class="muted small" style="margin-top:10px">🍽️ ' + t('lgClothT') + '</div><div class="swr"><button class="auto ' + (d.cloth ? '' : 'sel') + '" data-act="lgDecPick" data-k="cloth" data-v="">' + t('auto') + '</button>' + LG_CLOTH.map(c => '<button class="' + (d.cloth === c ? 'sel' : '') + '" style="background:' + c + '" data-act="lgDecPick" data-k="cloth" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
    '<h3 class="sech">🪴 ' + t('lgPlantsT') + ' <small class="muted">' + bdi(nf + '/' + LG_MAXP) + '</small></h3><div class="dgrid">' + lgPlants(p).map(x => thing(lgThing(x.id), 'f')).join('') + '</div>' +
    '<h3 class="sech">🖼️ ' + t('roomItems') + ' <small class="muted">' + bdi(nw + '/' + LG_MAXW) + '</small></h3><div class="dgrid">' + lgWallThings().map(x => thing(lgThing(x[0]), 'w')).join('') + '</div>' + lgFunHtml(p) +
    '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button></div>';
}
/* the Arrange screen's bar and name tag (lounge.js draws them in loungeView) */
function lgArrHtml() {
  return '<div class="lgarrtop">🔀 <b>' + t('lgArrT') + '</b> · ' + t('lgArrH') + '</div><div class="lgtag" id="lgtag" hidden></div>' +
    '<div class="lgarrbar"><button class="btn" data-act="lgArrUndo" id="lgundo" disabled>↶ ' + t('arrUndo') + '</button><button class="btn" data-act="arDice">🎲 ' + t('arDice') + '</button><button class="btn" data-act="lgArrTurn" id="lgturn" disabled>⟳ ' + t('arrTurn') + '</button><button class="btn" data-act="lgArrAway" id="lgaway" disabled>📦 ' + t('arrAway') + '</button>' + (G3D ? '<button class="btn" data-act="lgArrShop">🏪 ' + t('arrShop') + '</button>' : '') + '<button class="btn gold" data-act="lgArrDone">✓ ' + t('done') + '</button></div>';
}
const lgCanBox = L => !!L && L.tabs.filter(q => !lgOff(q)).length > LG_MINT;
function lgArrTag(st) {                                 // called by room3d.js after each change (v36.2: Turn is on for floor things)
  const el = $('#lgtag'), u = $('#lgundo'), a = $('#lgaway'), tn = $('#lgturn'); if (u) u.disabled = !st.undo; if (tn) tn.disabled = !st.sel || st.sel[0] !== 'f'; if (a) a.disabled = !st.sel || !!st.busy || (st.sel[0] === 't' && !lgCanBox(st.lay));   // v42: tables too, two inside always stay
  if (!el) return; if (!st.sel) { el.hidden = true; return; }
  const nm = st.sel[0] === 't' || st.sel[0] === 'u' ? (st.sel[0] === 'u' ? '⛱️ ' : '🪑 ') + t('lgTable', { n: +st.sel.slice(1) + 1 + (st.sel[0] === 'u' ? LGG.nIn : 0) }) : (lgThing(st.id) || {}).e + ' ' + lgThingName(st.id);
  el.hidden = false; el.className = 'lgtag ' + (st.busy || !st.ok ? 'bad' : 'ok'); el.textContent = nm + ' · ' + (st.busy ? t('lgW_busy') : st.ok ? t('lgFits') : t('lgW_' + st.why));
}
function lgArrNo(why) { toast(t('lgW_' + (why || 'hit')), '✋'); sfx.err(); }
Object.assign(ACT, {
  lgDecorGo() { ACT.lounge(); setTimeout(() => { if (S.view === 'lounge') ACT.lgDecor(); }, 350); },
  lgDecor() { const p = S.cur; if (!p.lg || !p.lg.own) return; sheet(lgDecorHtml(p)); },
  async lgDecPick(dt) {
    const p = S.cur, d = lgDec(p), k = dt.k, v = dt.v;
    if (k === 'paint') d.wc = v; else if (k === 'cloth') d.cloth = v;
    else {
      const list = k === 'wall' ? ROOM_WALLS : k === 'floor' ? ROOM_FLOORS : DADOS, it = list.find(x => x[0] === v);
      if (v && !it) return;
      const key = (k === 'wall' ? 'w_' : k === 'floor' ? 'f_' : 'd_') + v;
      if (it && it[1] && !lgOwnsLook(p, key)) {
        if (level(p) < it[2]) { toast(t('lockedLevel', { n: it[2] }), '🔒'); sfx.err(); return; }
        const price = lp(it[1]); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
        pay(p, price, 'decor'); p.room.own = (p.room.own || []).concat(key); p.st.decor++; sfx.cha(); checkBadges();
      } else sfx.pop();
      if (k === 'wall') d.wall = v; else if (k === 'floor') d.floor = v; else d.dado = v;
    }
    await lgSave(); sheet(lgDecorHtml(p)); render();
  },
  async lgThingBuy(dt) {
    const p = S.cur, d = lgDec(p), x = lgThing(dt.id); if (!x) return;
    if (level(p) < x.lv) { toast(t('lockedLevel', { n: x.lv }), '🔒'); sfx.err(); return; }
    const all = Object.keys(d.own).filter(id => lgThing(id) && lgThing(id).kind === x.kind && !isFun(id)).reduce((a, id) => a + (d.own[id] | 0), 0);
    if (x.fun ? (d.own[x.id] | 0) >= 1 : all >= (x.kind === 'f' ? LG_MAXP : LG_MAXW)) { toast(t(x.fun ? 'lgFunOne' : 'lgMax'), '✋'); sfx.err(); return; }   // v36: one of each fun thing
    const price = lp(x.usd); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'decor'); p.st.decor++; d.own[x.id] = (d.own[x.id] | 0) + 1; sfx.cha(); checkBadges();
    const at = lgFreeSpot(p, x.fun ? 'fun' : x.kind, x.id); if (at) (x.kind === 'f' ? d.fl : d.wl).push(Object.assign({ id: x.id }, at)); else toast(t('lgBoughtStore'), '📦');
    await lgSave(); sheet(lgDecorHtml(p)); render();
  },
  async lgThingPlace(dt) {
    const p = S.cur, d = lgDec(p), x = lgThing(dt.id); if (!x || !lgStored(d, x.id)) return;
    const at = lgFreeSpot(p, x.fun ? 'fun' : x.kind, x.id); if (!at) { toast(t('lgRoomFull'), '📐'); sfx.err(); return; }
    (x.kind === 'f' ? d.fl : d.wl).push(Object.assign({ id: x.id }, at)); sfx.pop();
    await lgSave(); sheet(lgDecorHtml(p)); render();
  },
  lgArr() {
    const p = S.cur; if (!p.lg || !p.lg.own || !G3D || !window.ROOM3D || !ROOM3D.on) { toast(t('lgArrNo3d'), '🧊'); return; }
    closeSheet(); S.lgArr = true; S.lgDraw = false; render();
  },
  lgArrUndo() { if (window.ROOM3D && ROOM3D.lgArrUndo) ROOM3D.lgArrUndo(); },
  lgArrTurn() { if (window.ROOM3D && ROOM3D.lgArrTurn && ROOM3D.lgArrTurn()) sfx.tick(); },
  lgArrAway() { if (window.ROOM3D && ROOM3D.lgArrAway && ROOM3D.lgArrAway()) sfx.pop(); },
  async lgArrDone() {                                   // v36.2: floor things keep how they are turned (r); v42: arrange.js saves the layout
    const L = window.ROOM3D && ROOM3D.lgArrLay && ROOM3D.lgArrLay(); S.lgArr = false;
    if (L && lgArrSave(L)) { await lgSave(); toast(t('lgArrSaved'), '🔀'); sfx.star(); }
    render();
  },
});
ACT.lgArrShop = async () => { await ACT.lgArrDone(); S.lgArr = false; ACT.toShop(); setTimeout(() => { if (S.view === 'shop') ACT.roomEdit(); }, 60); };   // v34: arrange the shop next
function lgArrCancel() {                                // back without saving: the places from before (v42: things that came out of the box go back in too)
  S.lgArr = false;
  if (S.lgArr0 && S.cur && S.cur.lg) { const d = lgDec(S.cur), now = JSON.stringify([d.tabs, d.tt, d.fl, d.wl]); if (now !== S.lgArr0) { [d.tabs, d.tt, d.fl, d.wl] = JSON.parse(S.lgArr0); lgSave(); } }
  render();
}
