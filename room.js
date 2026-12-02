'use strict';
/* MyShop walk-in room: a 2.5D shop drawn with SVG + CSS (no library). The kid's products stand on the back
   shelves, the kid's mascot is behind the counter, and customers walk in through the door, look at a shelf,
   pay at the counter and leave. Tapping a product opens it; tapping a customer serves them (manual) or opens
   their info (robot). The kid chooses wallpaper, paint, floor and door, and can drag decorations around.
   Coordinates are in the room's 400 x 280 drawing; HTML items use percentages of it. */

const RW = 400, RH = 280;
const rx = x => (x / RW * 100) + '%', ry = y => (y / RH * 100) + '%';
const depth = y => 0.62 + 0.5 * Math.max(0, Math.min(1, (y - 140) / 140));     // farther = smaller
/* v12: the wall shelves sit low (2 planks x 4) so the top of the wall is free for wall things;
   the middle shelf (gondola) stands on the floor (3 tiers x 4). Items that do not fit wait in the stockroom. */
const WALL_CAP = 8, MID_CAP = 6;
const SPOTS = [[122, 100], [174, 100], [226, 100], [278, 100], [122, 137], [174, 137], [226, 137], [278, 137]];
const DOOR = [372, 196], COUNTER = [140, 222];
/* wall slots (bottom centre of each thing): upper back wall, then the left wall under the window, then under the sign */
const WSLOTS = [[94, 62], [306, 62], [146, 62], [254, 62], [200, 66], [330, 128]];
// default places of floor things
const RPOS = { plant: [24, 262], plant2: [384, 270], pet: [206, 266], pet2: [92, 270], nest: [52, 246], nest2: [352, 256] };
const FLOORK = ['plant', 'plant2', 'pet', 'pet2', 'nest', 'nest2'];
const ONWALL = k => !FLOORK.includes(k);
const ROOM = { walkers: [], timer: 0, n: 0, edit: false };

/* which products stand where: kids choose a shelf (x.shelf = 'w' wall, 'm' middle, 's' stockroom);
   items without a choice fill the free places in order. Nothing is ever hidden: extra items are listed in the stockroom. */
function shelves() {
  const w = [], m = [], s = [], auto = [];
  for (const x of S.products) {
    if (x.shelf === 'w' && w.length < WALL_CAP) w.push(x);
    else if (x.shelf === 'm' && m.length < MID_CAP) m.push(x);
    else if (x.shelf === 's') s.push(x);
    else auto.push(x);
  }
  for (const x of auto) (w.length < WALL_CAP ? w : m.length < MID_CAP ? m : s).push(x);
  return { w, m, s };
}
const onShow = () => { const L = shelves(); return L.w.concat(L.m); };
const whereOf = x => { const L = shelves(); return L.w.includes(x) ? 'w' : L.m.includes(x) ? 'm' : 's'; };

/* wall things: the poster plus the bought wall items, each in its own slot */
const wallCap = p => tierOf(p).ws;
const wallThings = p => (p.eq.poster ? ['poster'] : []).concat(p.room.items);
function wallLayout(p) {                 // slot index -> key
  const cap = wallCap(p), ws = p.room.ws || {}, used = {}, list = wallThings(p).slice(0, cap);
  list.forEach(k => { const i = ws[k]; if (i != null && i < cap && used[i] == null) used[i] = k; });
  list.forEach(k => { if (Object.values(used).includes(k)) return; for (let i = 0; i < cap; i++) if (used[i] == null) { used[i] = k; break; } });
  return used;
}
const wallFull = p => wallThings(p).length >= wallCap(p);

/* floor things: up to two plants and two pets, and each shown pet's home */
const DUO = ['plant', 'pet', 'counter'];
const eqOf = (p, s, two) => { const id = two ? (p.eq2 || {})[s] : p.eq[s]; return id ? DECOR.find(x => x.id === id) : null; };
function floorThings(p) {
  const out = [];
  [['plant', 'plant', 0], ['plant2', 'plant', 1], ['pet', 'pet', 0], ['pet2', 'pet', 1]].forEach(([k, s, two]) => {
    const d = eqOf(p, s, two); if (!d) return;
    out.push({ k, d });
    if (s === 'pet' && (p.homes || {})[d.id] !== false) out.push({ k: two ? 'nest2' : 'nest', d, home: true });
  });
  return out;
}
/* the space meter: the counter and the middle shelf take some room; each plant, pet, home and counter thing takes more */
const SPACE = { base: 44, plant: 10, pet: 12, home: 8, counter: 4 };
function spaceUsed(p) {
  let n = SPACE.base;
  floorThings(p).forEach(f => { n += f.home ? SPACE.home : SPACE[f.d.slot]; });
  if (p.eq.counter) n += SPACE.counter;
  if ((p.eq2 || {}).counter) n += SPACE.counter;
  return n;
}
function spaceHtml(p, extra) {
  const n = Math.min(100, spaceUsed(p) + (extra || 0)), c = n >= 95 ? '#F87171' : n >= 80 ? '#FBBF24' : '#22C55E';
  return '<div class="space"><span>📐 ' + t('spaceT') + '</span><div class="xp"><i style="width:' + n + '%;background:' + c + '"></i></div><b>' + bdi(n + '%') + '</b></div>';
}

/* pet homes, drawn small so they read as furniture */
const NESTS = {
  pet_cat: '<svg viewBox="0 0 40 26"><ellipse cx="20" cy="17" rx="18" ry="8" fill="#B7793F"/><ellipse cx="20" cy="14" rx="15" ry="5.5" fill="#F3C9D6"/><path d="M3 16q17 12 34 0" stroke="#8A5527" stroke-width="2" fill="none"/></svg>',
  pet_dog: '<svg viewBox="0 0 40 34"><path d="M4 16L20 3l16 13v17H4z" fill="#C0392B"/><path d="M2 17L20 2l18 15" stroke="#7F1D1D" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M13 33V22a7 7 0 0114 0v11z" fill="#3B2314"/></svg>',
  pet_parrot: '<svg viewBox="0 0 34 40"><path d="M4 38V16a13 13 0 0126 0v22z" fill="none" stroke="#B8860B" stroke-width="2"/><path d="M10 38V12M17 38V3M24 38V12" stroke="#B8860B" stroke-width="1.5"/><path d="M8 26h18" stroke="#8B5A2B" stroke-width="2.5"/><rect x="2" y="36" width="30" height="4" rx="2" fill="#8B5A2B"/></svg>',
  pet_turtle: '<svg viewBox="0 0 44 22"><ellipse cx="22" cy="12" rx="20" ry="9" fill="#9CA3AF"/><ellipse cx="22" cy="11" rx="16" ry="6.5" fill="#60A5FA"/><path d="M12 10q4-2 8 0M24 13q4-2 8 0" stroke="#DBEAFE" stroke-width="1.5" fill="none"/></svg>',
  pet_bunny: '<svg viewBox="0 0 40 32"><rect x="3" y="8" width="34" height="22" rx="3" fill="#D6A56B"/><path d="M1 10L20 1l19 9" stroke="#92400E" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="8" y="13" width="14" height="13" rx="2" fill="#FDF6E3" stroke="#92400E"/><path d="M12 13v13M17 13v13" stroke="#92400E"/><circle cx="29" cy="20" r="3" fill="#F97316"/></svg>'
};
const nestSvg = id => NESTS[id] || NESTS.pet_cat;

/* floor point (column i = 0..8 left to right, depth line y) in the perspective floor */
const fpt = (i, y) => { const t = (y - 140) / 140, top = 60 + i * 35, bot = i * 50; return [top + (bot - top) * t, y]; };
const FROWS = [140, 158, 182, 214, 254, 280];
const quad = (i, r, n) => { const a = fpt(i, FROWS[r]), b = fpt(i + n, FROWS[r]), c = fpt(i + n, FROWS[r + 1]), d = fpt(i, FROWS[r + 1]); return [a, b, c, d].map(q => q[0].toFixed(1) + ',' + q[1]).join(' '); };
function floorSvg(kind) {
  let s = '';
  if (kind === 'checker' || kind === 'stone' || kind === 'tiles') {
    for (let r = 0; r < FROWS.length - 1; r++) for (let i = 0; i < 8; i++) {
      if (kind === 'checker' && (r + i) % 2) continue;
      s += '<polygon points="' + quad(i, r, 1) + '" class="' + (kind === 'checker' ? 'rw-chk' : kind === 'tiles' ? 'rw-tile' : 'rw-stone' + ((r * 3 + i) % 3)) + '"/>';
    }
    return s;
  }
  if (kind === 'marble') {
    s = '<polygon points="60,140 340,140 400,230 400,280 0,280 0,230" class="rw-marble"/>';
    for (let r = 0; r < FROWS.length - 1; r++) for (let i = 0; i < 8; i += 2) s += '<polygon points="' + quad(i, r, 2) + '" class="rw-mtile"/>';
    return s + '<path d="M90 150q30 20 10 45t40 50M250 146q-20 30 15 50t5 70M330 170q-25 15-10 40" class="rw-vein"/>';
  }
  for (let i = 1; i < 8; i++) { const a = fpt(i, 140), b = fpt(i, 280); s += '<line x1="' + a[0] + '" y1="140" x2="' + b[0] + '" y2="280"/>'; }   // wood planks
  for (let r = 1; r < FROWS.length - 1; r++) for (let i = r % 2; i < 8; i += 2) { const a = fpt(i, FROWS[r]), b = fpt(i + 1, FROWS[r]); s += '<line x1="' + a[0].toFixed(1) + '" y1="' + FROWS[r] + '" x2="' + b[0].toFixed(1) + '" y2="' + FROWS[r] + '"/>'; }
  return '<g class="rw-tiles">' + s + '</g>';
}
const rugSvg = c => c ? '<polygon points="96,186 300,186 318,258 70,258" style="fill:' + c + '" class="rw-rug"/><polygon points="105,191 291,191 306,252 82,252" class="rw-rug2"/>' : '';
const WALLPAT = {
  stripes: '<pattern id="wp" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="8" height="10" class="wp1"/></pattern>',
  dots: '<pattern id="wp" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.4" class="wp1"/></pattern>',
  bricks: '<pattern id="wp" width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0 .5H28M0 7.5H28M.5 0V7M14.5 7V14" class="wp2"/></pattern>',
  panels: '<pattern id="wp" width="22" height="10" patternUnits="userSpaceOnUse"><path d="M.5 0V10" class="wp2"/></pattern>',
  tiles: '<pattern id="wp" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 .5H14M.5 0V14" class="wp2"/></pattern>'
};
function roomSvg(p) {
  const r = p.room, pat = WALLPAT[r.wall];
  const over = pat ? '<rect x="60" y="10" width="280" height="130" fill="url(#wp)"/><polygon points="0,0 60,10 60,140 0,230" fill="url(#wp)" opacity=".7"/><polygon points="400,0 340,10 340,140 400,230" fill="url(#wp)" opacity=".7"/>' : '';
  return '<svg class="rsvg" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true"><defs>' + (pat || '') + '</defs>' +
    '<polygon points="0,0 60,10 60,140 0,230" class="rw-side"/>' +
    '<polygon points="400,0 340,10 340,140 400,230" class="rw-side"/>' +
    '<rect x="60" y="10" width="280" height="130" class="rw-back"/>' + over +
    '<polygon points="60,140 340,140 400,230 400,280 0,280 0,230" class="rw-floor"/>' + floorSvg(r.floor) + rugSvg(r.rug) +
    '<polygon points="' + sq(14, 46, .1, .38) + '" class="rw-win"/><line x1="30" y1="' + wy(30, .1) + '" x2="30" y2="' + wy(30, .38) + '" class="rw-frame"/><line x1="14" y1="' + wy(14, .24) + '" x2="46" y2="' + wy(46, .24) + '" class="rw-frame"/>' +
    '<polygon points="' + sq(14, 46, .1, .38) + '" class="rw-frame" fill="none"/><polygon points="' + sq(11, 49, .38, .41) + '" fill="#fff"/>' +
    '<polygon points="354,60 390,52 390,214 354,178" class="rw-door"/><circle cx="360" cy="122" r="2.5" class="rw-knob"/>' +
    '<rect x="94" y="100" width="212" height="5" rx="2" class="rw-plank"/><rect x="94" y="136" width="212" height="5" rx="2" class="rw-plank"/>' +
    '<path d="M100 105v4M300 105v4" class="rw-brk"/>' +
    '<rect x="60" y="138" width="280" height="4" class="rw-base"/></svg>';
}
/* v13: the side shelf is a cabinet on the left wall under the window, drawn in the wall's perspective (h = 0 top .. 1 floor) */
const wy = (x, h) => x / 6 + h * (230 - 1.5 * x - x / 6);
const sq = (xa, xb, ha, hb) => [[xa, wy(xa, ha)], [xb, wy(xb, ha)], [xb, wy(xb, hb)], [xa, wy(xa, hb)]].map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
const SIDE_D = 13, SIDE_ROWS = [.70, .96];
const sideAt = (r, i) => { const h = SIDE_ROWS[r], cx = 11 + i * 18, mid = cx + SIDE_D * .5, sl = (1 / 6 - h * (1.5 + 1 / 6)) * .35; return { x: mid, y: wy(cx, h) + 1.2, deg: Math.atan(sl) * 180 / Math.PI }; };
function sideHtml(items, spot) {
  const P = pts => pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const W = (x, h) => [x, wy(x, h)], F = (x, h) => [x + SIDE_D, wy(x, h) + 2];        // on the wall / at the front edge
  let s = '<svg class="rsvg gsvg" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true">';
  s += '<polygon points="' + P([W(4, .44), W(58, .44), W(58, 1), W(4, 1)]) + '" class="rw-gback"/>';
  s += '<polygon points="' + P([W(58, .44), F(58, .44), F(58, 1), W(58, 1)]) + '" class="rw-gbase"/>';
  s += '<polygon points="' + P([W(4, .44), W(58, .44), F(58, .44), F(4, .44)]) + '" class="rw-gtop"/>';
  SIDE_ROWS.forEach(h => {
    s += '<polygon points="' + P([W(4, h), W(58, h), F(58, h), F(4, h)]) + '" class="rw-plank"/>';
    s += '<polygon points="' + P([F(4, h), F(58, h), F(58, h + .02), F(4, h + .02)]) + '" class="rw-gbase"/>';
  });
  s += '</svg>';
  return s + items.map((x, k) => spot(x, sideAt(Math.floor(k / 3), k % 3))).join('');
}
/* a small wooden ledge under wall things that stand (clock, lamp, books, globe) */
const STANDS = ['clock', 'lamp', 'books', 'globe'];
/* the OPEN / CLOSED sign hangs on the door, drawn in the door's own perspective (door: 354,60 390,52 390,214 354,178) */
const dp = (u, v) => [354 + 36 * u, (60 - 8 * u) + v * ((178 + 36 * u) - (60 - 8 * u))];   // u across, v down the door
function doorSign(open) {
  const P = pts => pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
  const a = dp(.1, .24), b = dp(.9, .24), c = dp(.9, .36), d = dp(.1, .36), hk = dp(.5, .14), m = dp(.5, .3);
  const k = (b[1] - a[1]) / (b[0] - a[0]), sy = ((c[1] - b[1]) + (d[1] - a[1])) / 2 / 14;
  return '<svg class="rsvg dsign" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true">' +
    '<polygon points="' + P([dp(.18, .05), dp(.82, .05), dp(.82, .19), dp(.18, .19)]) + '" class="rw-dglass"/>' +
    '<path d="M' + a[0] + ' ' + a[1] + 'L' + hk[0] + ' ' + hk[1] + 'L' + b[0] + ' ' + b[1] + '" class="rw-string"/><circle cx="' + hk[0] + '" cy="' + hk[1] + '" r="1.3" class="rw-knob"/>' +
    '<polygon points="' + P([a, b, c, d]) + '" class="rw-sign ' + (open ? 'open' : 'closed') + '"/>' +
    '<text transform="matrix(1,' + k.toFixed(3) + ',0,' + sy.toFixed(3) + ',' + m[0].toFixed(1) + ',' + (m[1] + 3).toFixed(1) + ')" text-anchor="middle" class="rw-stext">' + esc(open ? t('open') : t('closed')) + '</text></svg>' +
    '<button class="signhit" data-act="toggleOpen" aria-label="' + (open ? t('open') : t('closed')) + '" style="left:' + rx(a[0]) + ';top:' + ry(hk[1]) + ';width:' + rx(b[0] - a[0]) + ';height:' + ry(c[1] - hk[1]) + '"></button>';
}
function roomHtml(p, open) {
  const r = p.room, L = shelves();
  const thing = (k, e, size, cls, act) => { const [x, y] = r.pos[k] || RPOS[k]; const fl = !ONWALL(k);
    return '<i class="rdec ' + (cls || '') + '" data-k="' + k + '"' + (act ? ' data-act="' + act + '"' : '') + ' style="left:' + rx(x) + ';top:' + ry(y) + ';font-size:' + Math.round(size * (fl ? depth(y) : 1)) + 'px;z-index:' + (fl ? (y > COUNTER[1] + 6 ? 7 : 4) : 3) + '">' + e + '</i>'; };
  const spot = (x, at) => { const out = x.qty < 1, side = !Array.isArray(at), [sx, sy] = side ? [at.x, at.y] : at;
    return '<button class="rprod' + (side ? ' side' : '') + (out ? ' out' : '') + (out && x.wh > 0 ? ' refill' : '') + '" data-act="prod" data-id="' + x.id + '" style="left:' + rx(sx) + ';top:' + ry(sy) + (side ? ';--sk:' + at.deg.toFixed(1) + 'deg' : '') + '">' + imgOrPh(x) +
      '<span class="rq">' + (out ? '0' : bdi('×' + x.qty)) + '</span>' + (typeof dealBadge === 'function' && dealBadge(x) ? '<span class="rdeal">' + bdi(dealBadge(x)) + '</span>' : '') + '</button>'; };
  const wl = wallLayout(p), wall = Object.keys(wl).map(i => { const k = wl[i], [x, y] = WSLOTS[i];
    const e = k === 'poster' ? (eqOf(p, 'poster') || {}).e : (ROOM_ITEMS.find(q => q[0] === k) || [])[1];
    return e ? (STANDS.includes(k) ? '<b class="ledge" style="left:' + rx(x) + ';top:' + ry(y) + '"></b>' : '<b class="nail" style="left:' + rx(x) + ';top:' + ry(y - 20) + '"></b>') + '<i class="rdec wall" data-k="' + k + '" style="left:' + rx(x) + ';top:' + ry(y) + '">' + e + '</i>' : ''; }).join('');
  const floor = floorThings(p).map(f => f.home ? thing(f.k, nestSvg(f.d.id), 30, 'nest') :
    f.d.slot === 'pet' ? thing(f.k, '<span class="pb">' + f.d.e + '</span>' + petMood(p, f.d.id), 32, 'pet', 'petTap') : thing(f.k, f.d.e, 36)).join('');
  const ctr = [eqOf(p, 'counter'), eqOf(p, 'counter', 1)].filter(Boolean).map(d => '<span>' + d.e + '</span>').join('');
  const style = [p.awn ? '--a1:' + p.awn : '', r.wc ? '--wall:' + r.wc : '', r.door ? '--door:' + r.door : ''].filter(Boolean).join(';');
  return '<div class="room' + (open ? '' : ' closed') + (ROOM.edit ? ' edit' : '') + '" id="room" data-skin="' + p.skin + '" data-wall="' + r.wall + '"' + (style ? ' style="' + style + '"' : '') + '>' + roomSvg(p) +
    '<div class="rsign ' + (p.eq.sign || (tierOf(p).id === 'mega' ? 'gold' : '')) + '" style="left:50%;top:' + ry(14) + '">' + (tierIx(p) ? tierOf(p).e + ' ' : '') + esc(p.shopName) + '</div>' + wall +
    (ROOM.edit ? WSLOTS.slice(0, wallCap(p)).map(([x, y]) => '<b class="wslot" style="left:' + rx(x) + ';top:' + ry(y) + '"></b>').join('') : '') +
    L.w.map((x, i) => spot(x, SPOTS[i])).join('') + sideHtml(L.m, spot) +
    '<div class="rkeeper" style="left:' + rx(COUNTER[0] - 6) + ';top:' + ry(COUNTER[1] - 16) + '">' + mas(p.mascot, 54) + '</div>' +
    '<div class="rcounter" style="left:' + rx(COUNTER[0] - 6) + ';top:' + ry(COUNTER[1]) + '"><span>🧾</span>' + ctr + '</div>' + floor +
    vipRoomHtml(p) + '<div id="walkers"></div>' +
    doorSign(open) +
    (S.products.length ? '' : '<p class="rempty">' + t('emptyShop') + '</p>') + '</div>' +
    (ROOM.edit ? '<div class="redit"><span>✋ ' + t('roomDrag') + '</span><button class="btn sm" data-act="roomEditDone">' + t('done') + '</button></div>' : '') +
    (L.s.length && !ROOM.edit ? '<button class="stockline" data-act="shelves">📦 ' + t('stockN', { n: L.s.length }) + ' · <u>' + t('arrange') + '</u></button>' : '');
}

/* ---------- moving decorations (edit mode): floor things go anywhere on the floor, wall things snap to a wall slot ---------- */
function roomDrag(room) {
  let el = null, k = '', box = null;
  const raw = e => [(e.clientX - box.left) / box.width * RW, (e.clientY - box.top) / box.height * RH];
  const pos = e => { const [x, y] = raw(e);
    return ONWALL(k) ? [Math.round(Math.max(14, Math.min(334, x))), Math.round(Math.max(24, Math.min(200, y)))] : [Math.round(Math.max(14, Math.min(386, x))), Math.round(Math.max(150, Math.min(276, y)))]; };
  room.addEventListener('pointerdown', e => {
    const t0 = e.target.closest('.rdec'); if (!t0 || !ROOM.edit) return;
    el = t0; k = el.dataset.k; box = room.getBoundingClientRect();
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    el.getAnimations().forEach(a => a.cancel());
    el.classList.add('drag'); e.preventDefault();
  });
  room.addEventListener('pointermove', e => { if (!el) return; const [x, y] = pos(e); el.style.left = rx(x); el.style.top = ry(y); });
  const up = async e => {
    if (!el) return; const [x, y] = pos(e); el.classList.remove('drag'); el = null;
    const p = S.cur, r = p.room;
    if (ONWALL(k)) {                                  // nearest wall slot; a thing already there swaps places
      const cap = wallCap(p), wl = wallLayout(p), from = +Object.keys(wl).find(i => wl[i] === k);
      let best = 0, bd = 1e9;
      for (let i = 0; i < cap; i++) { const d = Math.hypot(WSLOTS[i][0] - x, WSLOTS[i][1] - y); if (d < bd) { bd = d; best = i; } }
      if (wl[best] != null && wl[best] !== k) wl[from] = wl[best]; else delete wl[from];
      wl[best] = k; r.ws = {}; Object.keys(wl).forEach(i => { r.ws[wl[i]] = +i; });
    } else r.pos[k] = [x, y];
    sfx.pop();
    try { await saveP(); } catch (err) { failToast(err); }
    render();
  };
  room.addEventListener('pointerup', up); room.addEventListener('pointercancel', up);
}

/* ---------- pets: they wander along the front of the shop; a tap makes them hop, show a heart and make their sound ---------- */
function petWander(el, gen) {
  const go = () => {
    if (!el.isConnected || gen !== ROOM.gen || ROOM.edit) return;
    const x0 = parseFloat(el.style.left) / 100 * RW, y0 = parseFloat(el.style.top) / 100 * RH;
    const x1 = 30 + Math.random() * 340, y1 = 246 + Math.random() * 28, d = Math.hypot(x1 - x0, y1 - y0);
    const pb = el.querySelector('.pb'); if (pb) pb.classList.toggle('flip', x1 > x0);
    el.classList.add('walk');
    const a = el.animate([{ left: rx(x0), top: ry(y0) }, { left: rx(x1), top: ry(y1) }], { duration: Math.max(1200, d * 45), easing: 'ease-in-out', fill: 'forwards' });
    a.onfinish = () => { el.style.left = rx(x1); el.style.top = ry(y1); a.cancel(); el.classList.remove('walk'); setTimeout(go, 1800 + Math.random() * 3500); };
  };
  setTimeout(go, 800 + Math.random() * 2500);
}
function petTapFx(el) {
  const pb = el.querySelector('.pb'); if (!pb) return;
  pb.classList.remove('hop'); void pb.offsetWidth; pb.classList.add('hop');
  const h = document.createElement('i'); h.className = 'pheart'; h.textContent = '❤️'; el.appendChild(h);
  setTimeout(() => h.remove(), 1000);
}

/* ---------- walkers ---------- */
function walkerEl(w) {
  const c = w.c, d = document.createElement('button');
  d.className = 'walker'; d.dataset.act = 'shopAs'; d.dataset.id = c.id;
  d.innerHTML = '<span class="wb" style="background:' + (c.color || '#94A3B8') + '"></span>' + avatar(c.mascot, 40, c.hat, c.color) + '<i class="bub">' + w.want + '</i>';
  return d;
}
function walkPath(i) {          // door -> the wall shelf or the middle shelf -> the counter -> door, with pauses (offsets add up to 1)
  const mid = i % 3 === 2, [sx] = SPOTS[i % SPOTS.length];
  const shelf = mid ? [70, 238] : [Math.min(206, sx + (i % 2 ? 8 : -8)), 160], ctr = [COUNTER[0] + 40, COUNTER[1] - 8];
  const pts = [[DOOR, 0], [[DOOR[0] - 20, DOOR[1] - 6], .06], [shelf, .26], [shelf, .44], [ctr, .6], [ctr, .78], [[DOOR[0] - 20, DOOR[1] - 6], .94], [DOOR, 1]];
  return pts.map(([[x, y], o]) => ({ offset: o, left: rx(x), top: ry(y), transform: 'translate(-50%,-100%) scale(' + depth(y).toFixed(3) + ')' }));
}
function spawnWalker() {
  const p = S.cur;
  if (!p || S.view !== 'shop' || !$('#room') || ROOM.edit || p.open === false || document.hidden || ROOM.walkers.length >= tierOf(p).walk || !S.customers.length) return;
  const free = S.customers.filter(c => !ROOM.walkers.some(w => w.c.id === c.id));
  if (!free.length) return;
  const c = free[Math.floor(Math.random() * free.length)], k = ROOM.n++;
  const show = onShow(), deal = typeof dealBadge === 'function' && show.find(x => x.qty > 0 && dealBadge(x));
  const fav = (c.favs && c.favs[0]) || (show[k % Math.max(1, show.length)] || {}).cat;
  ROOM.walkers.push({ c, k, t0: performance.now(), dur: 11000 + Math.random() * 3000, want: deal && k % 2 ? '🏷️' : catEmoji(fav || 'other') });
}
function roomMount() {            // after every render: (re)draw the walkers where they are now
  clearInterval(ROOM.timer);
  const gen = ROOM.gen = (ROOM.gen || 0) + 1;              // a newer render replaces this one
  const room = $('#room'), box = $('#walkers');
  if (!room || !box) { ROOM.edit = false; return; }
  roomDrag(room);
  coinFly();
  if (ROOM.edit) return;
  const reduce0 = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce0) room.querySelectorAll('.rdec.pet').forEach(el => petWander(el, gen));
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const now = performance.now();
  ROOM.walkers = ROOM.walkers.filter(w => now - w.t0 < w.dur && S.customers.some(c => c.id === w.c.id));
  const draw = w => {
    const bx = $('#walkers'); if (!bx || gen !== ROOM.gen) return;
    const el = walkerEl(w); bx.appendChild(el);
    if (reduce) { const k = walkPath(w.k)[4]; Object.assign(el.style, { left: k.left, top: k.top, transform: k.transform }); return; }
    const a = el.animate(walkPath(w.k), { duration: w.dur, easing: 'linear', fill: 'forwards' });
    a.currentTime = Math.max(0, performance.now() - w.t0);
    el.animate([{ marginTop: '0px' }, { marginTop: '-3px' }, { marginTop: '0px' }], { duration: 420, iterations: Infinity });   // little steps
    a.onfinish = () => { el.remove(); ROOM.walkers = ROOM.walkers.filter(x => x !== w); };
  };
  ROOM.walkers.forEach(draw);
  ROOM.timer = setInterval(() => {
    if (!$('#walkers')) { clearInterval(ROOM.timer); return; }
    const before = ROOM.walkers.length; spawnWalker();
    if (ROOM.walkers.length > before) draw(ROOM.walkers[ROOM.walkers.length - 1]);
  }, 3500);
  if (!ROOM.walkers.length) setTimeout(() => { if (gen === ROOM.gen && $('#walkers') && !ROOM.walkers.length) { spawnWalker(); if (ROOM.walkers[0]) draw(ROOM.walkers[0]); } }, 600);
}

/* ---------- flying coins: after a sale or a tip, coins fly from the counter to the cash button ---------- */
function coinFly() {
  const p = S.cur, from = S.flyFrom; S.flyFrom = null;
  if (from == null || !p || !(p.cash > from)) return;
  const cash = $('#cash'), b = cash && cash.querySelector('b'), src = $('.rcounter') || $('.scene');
  if (!cash || !b || !src) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = src.getBoundingClientRect(), z = cash.getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('i'); c.className = 'flycoin'; c.textContent = '🪙';
    c.style.left = (a.left + a.width / 2) + 'px'; c.style.top = a.top + 'px'; document.body.appendChild(c);
    const dx = z.left + 24 - (a.left + a.width / 2), dy = z.top + z.height / 2 - a.top;
    c.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: 'translate(' + (dx * .3 + (i - 3) * 14) + 'px,' + (dy * .3 - 50) + 'px) scale(1.1)', opacity: 1, offset: .35 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7)', opacity: 1 }],
      { duration: 900, delay: i * 90, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'both' }).onfinish = () => c.remove();
  }
  const to = p.cash, t0 = performance.now() + 500;
  const step = now => { const k = Math.max(0, Math.min(1, (now - t0) / 700)); if (!b.isConnected) return; b.textContent = money(rnd(from + (to - from) * k)); if (k < 1) requestAnimationFrame(step); else { cash.classList.remove('bump'); void cash.offsetWidth; cash.classList.add('bump'); sfx.coin(); } };
  requestAnimationFrame(step);
}

/* put a decoration out: true, or why not ('two' = already two of this kind, 'space' = the shop would be too full, 'wall' = no free wall slot) */
function placeDecor(p, x) {
  const s = x.slot, room = feat(p, 'room');
  if (!room || !DUO.includes(s)) {
    if (s === 'poster' && room && !p.eq.poster && wallFull(p)) return 'wall';
    p.eq[s] = x.id; return true;
  }
  if (p.eq[s] && p.eq2[s]) return 'two';
  const home = s === 'pet' && p.homes[x.id] !== false;
  if (spaceUsed(p) + SPACE[s] + (home ? SPACE.home : 0) > 100) {
    if (home && spaceUsed(p) + SPACE.pet <= 100) p.homes[x.id] = false;      // no room for the home: the pet comes without it
    else return 'space';
  }
  if (p.eq[s]) p.eq2[s] = x.id; else p.eq[s] = x.id;
  return true;
}
