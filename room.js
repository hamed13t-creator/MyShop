'use strict';
/* MyShop walk-in room: a 2.5D shop drawn with SVG + CSS (no library). The kid's products stand on the back
   shelves, the kid's mascot is behind the counter, and customers walk in through the door, look at a shelf,
   pay at the counter and leave. Tapping a product opens it; tapping a customer serves them (manual) or opens
   their info (robot). The kid chooses wallpaper, paint, floor and door, and can drag decorations around.
   Coordinates are in the room's 400 x 280 drawing; HTML items use percentages of it. */

const RW = 400, RH = 280;
const rx = x => (x / RW * 100) + '%', ry = y => (y / RH * 100) + '%';
const depth = y => 0.62 + 0.5 * Math.max(0, Math.min(1, (y - 140) / 140));     // farther = smaller
const SPOTS = [[105, 88], [168, 88], [232, 88], [295, 88], [105, 137], [168, 137], [232, 137], [295, 137]];   // 2 planks x 4
const DOOR = [372, 196], COUNTER = [150, 222];
// default places of movable things: floor items stand on the floor, wall items hang on the back wall
const RPOS = { plant: [24, 262], pet: [232, 266], poster: [30, 150], clock: [330, 40], frame: [80, 40], lights: [205, 64], lamp: [345, 120], books: [70, 128], globe: [320, 128] };
const ONWALL = k => !['plant', 'pet'].includes(k);
const ROOM = { walkers: [], timer: 0, n: 0, edit: false };

/* floor point (column i = 0..8 left to right, depth line y) in the perspective floor */
const fpt = (i, y) => { const t = (y - 140) / 140, top = 60 + i * 35, bot = i * 50; return [top + (bot - top) * t, y]; };
const FROWS = [140, 158, 182, 214, 254, 280];
function floorSvg(kind) {
  if (kind === 'carpet') return '<polygon points="70,150 330,150 372,262 28,262" class="rw-rug"/><polygon points="82,156 318,156 352,252 48,252" class="rw-rug2"/>';
  if (kind === 'checker' || kind === 'stone') {
    let s = '';
    for (let r = 0; r < FROWS.length - 1; r++) for (let i = 0; i < 8; i++) {
      if (kind === 'checker' && (r + i) % 2) continue;
      const a = fpt(i, FROWS[r]), b = fpt(i + 1, FROWS[r]), c = fpt(i + 1, FROWS[r + 1]), d = fpt(i, FROWS[r + 1]);
      s += '<polygon points="' + [a, b, c, d].map(q => q[0].toFixed(1) + ',' + q[1]).join(' ') + '" class="' + (kind === 'checker' ? 'rw-chk' : 'rw-stone' + ((r * 3 + i) % 3)) + '"/>';
    }
    return s;
  }
  let s = '';                                           // wood planks: long boards going back, with staggered joins
  for (let i = 1; i < 8; i++) { const a = fpt(i, 140), b = fpt(i, 280); s += '<line x1="' + a[0] + '" y1="140" x2="' + b[0] + '" y2="280"/>'; }
  for (let r = 1; r < FROWS.length - 1; r++) for (let i = r % 2; i < 8; i += 2) { const a = fpt(i, FROWS[r]), b = fpt(i + 1, FROWS[r]); s += '<line x1="' + a[0].toFixed(1) + '" y1="' + FROWS[r] + '" x2="' + b[0].toFixed(1) + '" y2="' + FROWS[r] + '"/>'; }
  return '<g class="rw-tiles">' + s + '</g>';
}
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
    '<polygon points="60,140 340,140 400,230 400,280 0,280 0,230" class="rw-floor"/>' + floorSvg(r.floor) +
    '<polygon points="12,52 46,44 46,104 12,118" class="rw-win"/><line x1="29" y1="48" x2="29" y2="111" class="rw-frame"/><line x1="12" y1="84" x2="46" y2="74" class="rw-frame"/>' +
    '<polygon points="12,52 46,44 46,104 12,118" class="rw-frame" fill="none"/>' +
    '<polygon points="354,60 390,52 390,214 354,178" class="rw-door"/><circle cx="360" cy="122" r="2.5" class="rw-knob"/>' +
    '<rect x="62" y="87" width="276" height="6" rx="2" class="rw-plank"/><rect x="62" y="136" width="276" height="6" rx="2" class="rw-plank"/>' +
    '<rect x="60" y="138" width="280" height="4" class="rw-base"/></svg>';
}

function roomHtml(p, open) {
  const r = p.room, items = S.products.slice(0, SPOTS.length);
  const eq = k => { const d = DECOR.find(x => x.id === p.eq[k]); return d ? d.e : ''; };
  const at = k => r.pos[k] || RPOS[k];
  const thing = (k, e, size, cls) => { const [x, y] = at(k); return '<i class="rdec ' + (cls || '') + '" data-k="' + k + '" style="left:' + rx(x) + ';top:' + ry(y) + ';font-size:' + Math.round(size * (ONWALL(k) ? 1 : depth(y))) + 'px;z-index:' + (ONWALL(k) ? 3 : y > COUNTER[1] ? 7 : 4) + '">' + e + '</i>'; };
  const spot = (x, i) => { const [sx, sy] = SPOTS[i], out = x.qty < 1;
    return '<button class="rprod' + (out ? ' out' : '') + '" data-act="prod" data-id="' + x.id + '" style="left:' + rx(sx) + ';top:' + ry(sy) + '">' + imgOrPh(x) +
      '<span class="rq">' + (out ? '0' : bdi('×' + x.qty)) + '</span>' + (typeof dealBadge === 'function' && dealBadge(x) ? '<span class="rdeal">' + bdi(dealBadge(x)) + '</span>' : '') + '</button>'; };
  const style = [p.awn ? '--a1:' + p.awn : '', r.wc ? '--wall:' + r.wc : '', r.door ? '--door:' + r.door : ''].filter(Boolean).join(';');
  return '<div class="room' + (open ? '' : ' closed') + (ROOM.edit ? ' edit' : '') + '" id="room" data-skin="' + p.skin + '" data-wall="' + r.wall + '"' + (style ? ' style="' + style + '"' : '') + '>' + roomSvg(p) +
    '<div class="rsign ' + (p.eq.sign || '') + '" style="left:50%;top:' + ry(14) + '">' + esc(p.shopName) + '</div>' +
    (eq('poster') ? thing('poster', eq('poster'), 22) : '') +
    r.items.map(k => { const it = ROOM_ITEMS.find(q => q[0] === k); return it ? thing(k, it[1], 20) : ''; }).join('') +
    items.map(spot).join('') +
    (eq('plant') ? thing('plant', eq('plant'), 38) : '') +
    '<div class="rkeeper" style="left:' + rx(COUNTER[0] - 6) + ';top:' + ry(COUNTER[1] - 16) + '">' + mas(p.mascot, 54) + '</div>' +
    '<div class="rcounter" style="left:' + rx(COUNTER[0] - 6) + ';top:' + ry(COUNTER[1]) + '"><span>🧾</span>' + (eq('counter') ? '<span>' + eq('counter') + '</span>' : '') + '</div>' +
    (eq('pet') ? thing('pet', eq('pet'), 34, 'pet') : '') +
    '<div id="walkers"></div>' +
    '<button class="hang ' + (open ? 'open' : 'closed') + '" data-act="toggleOpen" style="top:' + ry(58) + ';inset-inline-end:2%">' + (open ? t('open') : t('closed')) + '</button>' +
    (S.products.length ? '' : '<p class="rempty">' + t('emptyShop') + '</p>') + '</div>' +
    (ROOM.edit ? '<div class="redit"><span>✋ ' + t('roomDrag') + '</span><button class="btn sm" data-act="roomEditDone">' + t('done') + '</button></div>' : '');
}

/* ---------- moving decorations (edit mode) ---------- */
function roomDrag(room) {
  let el = null, k = '', box = null;
  const pos = e => { const x = (e.clientX - box.left) / box.width * RW, y = (e.clientY - box.top) / box.height * RH;
    return ONWALL(k) ? [Math.round(Math.max(66, Math.min(334, x))), Math.round(Math.max(30, Math.min(138, y)))] : [Math.round(Math.max(14, Math.min(386, x))), Math.round(Math.max(150, Math.min(276, y)))]; };
  room.addEventListener('pointerdown', e => {
    const t0 = e.target.closest('.rdec'); if (!t0 || !ROOM.edit) return;
    el = t0; k = el.dataset.k; box = room.getBoundingClientRect();
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    el.classList.add('drag'); e.preventDefault();
  });
  room.addEventListener('pointermove', e => { if (!el) return; const [x, y] = pos(e); el.style.left = rx(x); el.style.top = ry(y); });
  const up = async e => {
    if (!el) return; const [x, y] = pos(e); el.classList.remove('drag'); el = null;
    S.cur.room.pos[k] = [x, y]; sfx.pop();
    try { await saveP(); } catch (err) { failToast(err); }
  };
  room.addEventListener('pointerup', up); room.addEventListener('pointercancel', up);
}

/* ---------- walkers ---------- */
function walkerEl(w) {
  const c = w.c, d = document.createElement('button');
  d.className = 'walker'; d.dataset.act = 'shopAs'; d.dataset.id = c.id;
  d.innerHTML = '<span class="wb" style="background:' + (c.color || '#94A3B8') + '"></span>' + avatar(c.mascot, 40, c.hat, c.color) + '<i class="bub">' + w.want + '</i>';
  return d;
}
function walkPath(i) {          // door -> a shelf -> the counter -> door, with pauses (offsets add up to 1)
  const [sx] = SPOTS[i % SPOTS.length], shelf = [sx + (i % 2 ? 8 : -8), 162], ctr = [COUNTER[0] + 34, COUNTER[1] - 8];
  const pts = [[DOOR, 0], [[DOOR[0] - 20, DOOR[1] - 6], .06], [shelf, .26], [shelf, .44], [ctr, .6], [ctr, .78], [[DOOR[0] - 20, DOOR[1] - 6], .94], [DOOR, 1]];
  return pts.map(([[x, y], o]) => ({ offset: o, left: rx(x), top: ry(y), transform: 'translate(-50%,-100%) scale(' + depth(y).toFixed(3) + ')' }));
}
function spawnWalker() {
  const p = S.cur;
  if (!p || S.view !== 'shop' || !$('#room') || ROOM.edit || p.open === false || document.hidden || ROOM.walkers.length >= 3 || !S.customers.length) return;
  const free = S.customers.filter(c => !ROOM.walkers.some(w => w.c.id === c.id));
  if (!free.length) return;
  const c = free[Math.floor(Math.random() * free.length)], k = ROOM.n++;
  const deal = typeof dealBadge === 'function' && S.products.find(x => x.qty > 0 && dealBadge(x));
  const fav = (c.favs && c.favs[0]) || (S.products[k % Math.max(1, S.products.length)] || {}).cat;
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
