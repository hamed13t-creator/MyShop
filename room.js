'use strict';
/* MyShop walk-in room: the shop is drawn in 3D (room3d.js). Here are its rules (what stands where, who walks in) and the invisible
   buttons over the 3D picture: a product, a pet, a customer, the counter. The 3D room moves each button over its thing. */

/* v12: the wall shelves sit low (2 planks x 4) so the top of the wall is free for wall things;
   the middle shelf (the side cabinet) stands on the floor (3 tiers x 4). Items that do not fit wait in the stockroom. */
const WALL_CAP = 8, MID_CAP = 6;
/* evening light: after 6 pm and before 7 am the window turns dark blue and the lamps glow */
const isEve = () => { const h = new Date().getHours(); return h >= 18 || h < 7; };
const ROOM = { walkers: [], timer: 0, n: 0, edit: false };
/* v16: the graphics level of this device. v51: the old 2D drawings are gone; a device without WebGL2 gets a message in place of the room */
const R3D_KEY = 'myshop.r3d', R3D_LOOKS = ['auto', 'real', 'full', 'light'];
const r3dPref = () => { try { const k = localStorage.getItem(R3D_KEY); return R3D_LOOKS.includes(k) ? k : 'auto'; } catch (e) { return 'auto'; } };
const HAS3D = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })();
const r3on = () => !!(window.ROOM3D && ROOM3D.on), no3d = () => !HAS3D || ROOM.late || !!(window.ROOM3D && ROOM3D.fail);
setTimeout(() => { if (HAS3D && !(window.ROOM3D && ROOM3D.ready)) { ROOM.late = true; if ($('#room')) render(); } }, 20000);      // the 3D files did not come
const no3dHtml = () => '<p class="no3d"><i>🧊</i>' + t('no3d') + '</p>';

/* which products stand where: kids choose a shelf (x.shelf = 'w' wall, 'm' middle, 's' stockroom, v23: or a bought furniture id);
   items without a choice fill the free places in order. Nothing is ever hidden: extra items are listed in the stockroom. */
const FOOD_FIRST = ['stand', 'fridge'];
const placeOk = (x, k) => k === 's' || (typeof isTod === 'function' && isTod()) || (x.cat === 'cold' ? k === 'fridge' : k !== 'luxc' || x.cat === 'lux');   // v35: cold food only in the fridge, the luxury corner only for luxuries
function placesOf(p) {                 // v23: [key, places] of every product place in the room now
  return [['w', WALL_CAP], ['m', MID_CAP]].concat(furnOn(p).filter(f => f[4] && feat(p, 'room')).map(f => [f[0], f[4]]));
}
function shelves() {
  const p = S.cur, P = placesOf(p), cap = {}, L = { s: [] }, auto = [];
  P.forEach(([k, n]) => { cap[k] = n; L[k] = []; });
  const room = k => L[k] && L[k].length < cap[k];
  /* v15 deals corner: items with a deal stand on the side cabinet first (unless the kid keeps them in the warehouse) */
  const dc = dealCorner(p), first = dc ? S.products.filter(x => x.shelf !== 's' && dealBadge(x)).slice(0, MID_CAP) : [];
  const cold = x => x.cat === 'cold' && feat(p, 'room'), only = placeOk;
  first.filter(x => !cold(x)).forEach(x => L.m.push(x));
  for (const x of S.products.filter(cold).concat(S.products.filter(x => !cold(x)))) {
    if (first.includes(x) && !cold(x)) continue;
    if (cold(x) && x.shelf !== 's') { (room('fridge') ? L.fridge : L.s).push(x); continue; }
    if (x.shelf === 's') L.s.push(x);
    else if (x.shelf && !only(x, x.shelf)) auto.push(x);
    else if (x.shelf && x.shelf !== 'w' && x.shelf !== 'm' && !cap[x.shelf]) auto.push(x);       // its furniture is put away
    else if (x.shelf && room(x.shelf)) L[x.shelf].push(x);
    else auto.push(x);
  }
  const order = ['w', 'm', 'island', 'side2', 'fridge', 'stand', 'basket'].filter(k => cap[k]);
  for (const x of auto) {
    const pref = (x.cat === 'lux' ? ['luxc'] : []).concat(x.cat === 'food' ? FOOD_FIRST : []).concat(typeof dealBadge === 'function' && dealBadge(x) ? ['basket'] : []).find(room);
    const k = pref || order.find(k => room(k) && only(x, k)); (k ? L[k] : L.s).push(x);
  }
  return L;
}
const dealCorner = p => !!(p && p.room && p.room.dealc && feat(p, 'idel') && feat(p, 'room'));
const onShow = () => { const L = shelves(); return [].concat(...Object.keys(L).filter(k => k !== 's').map(k => L[k])); };
const whereOf = x => { const L = shelves(); return Object.keys(L).find(k => L[k].includes(x)) || 's'; };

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
/* v18: the space meter is gone: the floor grid of layout.js says whether a new thing fits (fitsWith, below) */

/* pet homes, drawn small so they read as furniture */
const WALLPAT = {
  stripes: '<pattern id="wp" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="8" height="10" class="wp1"/></pattern>',
  dots: '<pattern id="wp" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.4" class="wp1"/></pattern>',
  bricks: '<pattern id="wp" width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0 .5H28M0 7.5H28M.5 0V7M14.5 7V14" class="wp2"/></pattern>',
  panels: '<pattern id="wp" width="22" height="10" patternUnits="userSpaceOnUse"><path d="M.5 0V10" class="wp2"/></pattern>',
  tiles: '<pattern id="wp" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 .5H14M.5 0V14" class="wp2"/></pattern>'
};
/* ---------- v14: the big pine tree, dressed for the season or for an event the kid picks (p.room.tree) ---------- */
const TREES = ['auto', 'winter', 'ramadan', 'eid', 'spring', 'summer', 'autumn', 'party', 'none'];
const TREE_E = { auto: '✨', winter: '❄️', ramadan: '🌙', eid: '🎁', spring: '🌸', summer: '☀️', autumn: '🍁', party: '🎈', none: '🌲' };
const treeTheme = p => { const v = (p.room || {}).tree || 'auto'; return v === 'auto' ? seasonNow() : v; };
/* ---------- v14: the aquarium (front right) and the parrot in its cage (by the door) ---------- */
const aquaHtml = p => p.eq.aqua ? '<button class="aqbox' + (aquaDirty(p) ? ' dirty' : '') + '" data-act="aquaTap" aria-label="' + t('d_pet_fish') + '">' + petMood(p, 'pet_fish') + '</button>' : '';
const parrotHtml = p => p.eq.cage ? '<button class="pcage" data-act="parrotTap" aria-label="' + t('d_pet_parrot') + '"><div class="pswing"></div><i class="pbub" hidden></i>' + petMood(p, 'pet_parrot') + '</button>' : '';
/* the parrot repeats words it hears in the shop: a speech bubble, and its voice when sounds are on */
let parrotT = 0, parrotV = 0;
function parrotSay(key, force) {
  const el = $('.pcage .pbub'); if (!el) return;
  const now = Date.now(); if (!force && now - parrotT < 9000) return;
  parrotT = now;
  const txt = t(key, { n: S.cur ? S.cur.shopName : '' }); el.textContent = txt; el.hidden = false;
  const sw = $('.pswing'); if (sw) { sw.classList.remove('talk'); void sw.offsetWidth; sw.classList.add('talk'); }
  clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 2600);
  if (force || now - parrotV > 30000) { parrotV = now; sfx.say(txt); }     // it talks out loud now and then, not for every customer
}
function roomHtml(p, open) {
  const r = p.room, L = shelves(), arr = S.view === 'arrange';         // v18: the Arrange screen
  const thing = (k, e, cls, act) => '<i class="rdec ' + cls + '" data-k="' + k + '"' + (act ? ' data-act="' + act + '"' : '') + '>' + e + '</i>';
  const spot = x => { const out = x.qty < 1;
    return '<button class="rprod' + (out ? ' out' : '') + (out && x.wh > 0 ? ' refill' : '') + '" data-act="prod" data-id="' + x.id + '" aria-label="' + esc(x.name) + '"><span class="rq">' + (out ? '0' : bdi('×' + x.qty)) + '</span></button>'; };
  const wall = Object.values(wallLayout(p)).map(k => thing(k, '', 'wall')).join('');
  const floor = floorThings(p).map(f => f.home ? thing(f.k, '', 'nest') : f.d.slot === 'pet' ? thing(f.k, petMood(p, f.d.id), 'pet', 'petTap') : f.d.id === 'plant_pine' ? thing(f.k, '', 'pine', 'treeTap') : thing(f.k, '', '')).join('');
  const style = [p.awn ? '--a1:' + p.awn : '', r.wc ? '--wall:' + r.wc : '', r.door ? '--door:' + r.door : '', woodVars(p)].filter(Boolean).join(';'), hit = (on, cls, act, label) => on && !ROOM.edit ? '<button class="r3hit ' + cls + '" data-act="' + act + '" aria-label="' + esc(label) + '"></button>' : '';
  return '<div class="room' + (open ? '' : ' closed') + (ROOM.edit ? ' edit' : '') + (arr ? ' arr' : '') + (isEve() ? ' eve' : '') + (no3d() ? '' : ' r3wait') + '" id="room" data-skin="' + p.skin + '" data-wall="' + r.wall + '"' + (style ? ' style="' + style + '"' : '') + '>' + (no3d() ? no3dHtml() : '') +
    '<div class="rsign"></div>' + wall + [].concat(...Object.keys(L).filter(k => k !== 's').map(k => L[k])).map(spot).join('') +
    '<button class="rkeeper" data-act="avOpen" data-w="keeper" aria-label="' + t('avKeeper') + '"></button><div class="rcounter"></div>' +
    (staffOn(p) ? '<button class="whdoor" data-act="wh" aria-label="' + esc(t('whT')) + '"></button>' : '') +
    hit(staffOn(p) && helperWorks(p, 'h1'), 'rhelper', 'saraDay', helperName(p, 'h1')) + hit(staffOn(p) && helperWorks(p, 'h2'), 'radam', 'adamDay', helperName(p, 'h2')) +
    hit(adsOn(p), 'radsign', 'ads', t('adsT')) + hit(adsOn(p), 'rstars', 'reviews', t('reviewsT')) + floor +
    aquaHtml(p) + parrotHtml(p) + vipRoomHtml(p) + '<div id="walkers"></div>' + (ROOM.edit ? '<div class="edtag" hidden></div><div class="edhint"></div>' : '<button class="fullb" data-act="fullView" aria-label="' + t(S.full ? 'fullOff' : 'fullOn') + '">' + (S.full ? '✕' : '⛶') + '</button>' + ucamHtml()) +
    '<button class="signhit" data-act="toggleOpen" aria-label="' + (open ? t('open') : t('closed')) + '"></button>' +
    (S.products.length ? '' : '<p class="rempty">' + t('emptyShop') + '</p>') + '</div>' +
    (L.s.length && !ROOM.edit ? '<button class="stockline" data-act="shelves">📦 ' + t('stockN', { n: L.s.length }) + ' · <u>' + t('arrange') + '</u></button>' : '');
}

function petTapFx(el) {
  if (r3on()) ROOM3D.petTap(el);
  const h = document.createElement('i'); h.className = 'pheart'; h.textContent = '❤️'; el.appendChild(h);
  setTimeout(() => h.remove(), 1000);
}

/* ---------- walkers ---------- */
function walkerEl(w) {
  const c = w.c, d = document.createElement('button');
  d.className = 'walker'; d.dataset.act = 'shopAs'; d.dataset.id = c.id; d.setAttribute('aria-label', c.name || '');
  d.innerHTML = '<i class="bub">' + w.want + '</i>';
  return d;
}
function spawnWalker() {
  const p = S.cur;
  if (!p || S.view !== 'shop' || !$('#room') || ROOM.edit || !r3on() || p.open === false || document.hidden || ROOM.walkers.length >= (typeof isTod === 'function' && isTod(p) ? 3 : tierOf(p).walk) || !S.customers.length) return;
  const free = S.customers.filter(c => !ROOM.walkers.some(w => w.c.id === c.id));
  if (!free.length) return;
  const c = free[Math.floor(Math.random() * free.length)], k = ROOM.n++;
  const show = onShow(), deal = typeof dealBadge === 'function' && show.find(x => x.qty > 0 && dealBadge(x));
  const fav = (c.favs && c.favs[0]) || (show[k % Math.max(1, show.length)] || {}).cat;
  ROOM.walkers.push({ c, k, t0: performance.now(), dur: 20000 + Math.random() * 4000, want: typeof isTod === 'function' && isTod(p) ? ['👗', '🎩', '💖'][k % 3] : deal && k % 2 ? '🏷️' : catEmoji(fav || 'other') });   // v37: little ones dress the visitors
}
function roomMount() {            // after every render: (re)draw the walkers where they are now
  clearInterval(ROOM.timer);
  const gen = ROOM.gen = (ROOM.gen || 0) + 1;              // a newer render replaces this one
  const room = $('#room'), box = $('#walkers');
  if (room && (box || room.dataset.mode)) fullBar();
  const d3 = !!room && !no3d() && !!window.ROOM3D && ROOM3D.ready && ROOM3D.mount(room);      // v16: the 3D room; until its file is there the room waits (room3d.js draws again)
  if (room && no3d() && !room.querySelector('.no3d')) room.insertAdjacentHTML('afterbegin', no3dHtml());
  if (room && no3d()) room.classList.remove('r3wait');
  if (room && room.dataset.mode) { if (room.dataset.mode === 'lounge' && typeof lgMount === 'function') lgMount(); return; }      // v28: the lounge; v24: the warehouse
  if (!room || !box) { ROOM.edit = false; if (S.full) fullOff(); else fullBar(); return; }
  fillSync(d3);                                                                    // v21: the 3D shop fills the whole screen
  if (!S.full && !ROOM.edit && S.view === 'shop' && sideOn()) setTimeout(autoFull, 0);
  coinFly();
  if (ROOM.edit) return;
  if (!d3) return;
  const now = performance.now();
  if (typeof liveResume === 'function') liveResume(now);                          // v41: live customers carry on where they were
  ROOM.walkers = ROOM.walkers.filter(w => now - w.t0 < w.dur && S.customers.some(c => c.id === w.c.id));
  const draw = w => {
    const bx = $('#walkers'); if (!bx || gen !== ROOM.gen) return;
    const el = walkerEl(w); bx.appendChild(el);
    const age0 = Math.max(0, performance.now() - w.t0);
    ROOM3D.walker(w, el); w.fx = w.fx || {};
    if (w.tod || w.live) return;                                             // v41: a live customer waits for the kid too (live.js moves the time on); v38: a little one's visitor waits to be served (tod.js moves the time on)
    const at = (k, fn) => { const ms = w.dur * k - age0; if (ms > -500 && !w.fx[k]) setTimeout(() => { if (el.isConnected && gen === ROOM.gen && !w.fx[k]) { w.fx[k] = 1; fn(); } }, Math.max(0, ms)); };
    at(0, () => { doorOpen(true); parrotSay('pWelcome'); }); at(.62, () => sfx.beep()); at(.8, () => { const b = el.querySelector('.bub'); if (b) b.textContent = '👋'; parrotSay('pThanks'); }); at(.9, () => doorOpen(false));
    setTimeout(() => { if (gen === ROOM.gen || !el.isConnected) { el.remove(); ROOM.walkers = ROOM.walkers.filter(x => x !== w); } }, Math.max(0, w.dur - age0));
  };
  ROOM.walkers.forEach(draw);
  ROOM.timer = setInterval(() => {
    if (!$('#walkers')) { clearInterval(ROOM.timer); return; }
    const before = ROOM.walkers.length; spawnWalker();
    if (ROOM.walkers.length > before) draw(ROOM.walkers[ROOM.walkers.length - 1]);
  }, 3500);
  if (!ROOM.walkers.length) setTimeout(() => { if (gen === ROOM.gen && $('#walkers') && !ROOM.walkers.length) { spawnWalker(); if (ROOM.walkers[0]) draw(ROOM.walkers[0]); } }, 600);
}

/* ---------- v14 full view: the shop fills the whole screen, turned sideways (landscape) where the phone allows it ---------- */
const FULL_W = 720;                       // the room is laid out at tablet size, then scaled to fit the screen
function fullFit() {
  const r = $('#room'); if (!r || !S.full) return;
  const k = document.body.classList.contains('fill3') ? 1 : Math.min(innerWidth / FULL_W, innerHeight / (FULL_W * .7));
  r.style.setProperty('--fs', k.toFixed(4));
  const cs = getComputedStyle(r), B = document.body.style;            // the side walls and the floor go on past the edges of the room
  B.setProperty('--fw2', cs.getPropertyValue('--wall2').trim() || '#E9D6BC'); B.setProperty('--ff', cs.getPropertyValue('--floor').trim() || '#E2B887');
  document.body.classList.toggle('portrait', innerHeight > innerWidth * 1.1);
}
/* v21: in the full view the shop's buttons wait in a menu that opens from the side (☰); the shop fills the screen */
function fmenuHtml(p, todo) {
  const nx = nextStop(p), T = tierOf(p), [xi, xn] = xpIn(p);
  const it = (v, e, label, badge) => '<button class="fmi" data-act="fmGo" data-v="' + v + '"><i>' + e + '</i><span>' + label + '</span>' + (badge ? '<b class="nb">' + badge + '</b>' : '') + '</button>';
  return '<div class="fmsh" data-act="fmenu"></div><div class="fmp"><div class="fmhd">' + updBtn() + '<button class="fx" data-act="fmenu" aria-label="' + t('nMenuX') + '">✕</button></div><button class="fmlv" data-act="fmGo" data-v="goals"><b>' + T.e + ' ' + t('level', { n: level(p) }) + ' · ' + t('tier_' + T.id) + '</b><div class="xp"><i style="width:' + Math.round(xi / xn * 100) + '%"></i></div>' +
    (nx ? '<small>' + nx.e + ' ' + t('rdNext', { l: nx.lv }) + ' ' + stopName(nx) + '</small>' : '') + '</button><div class="fmg">' +
    it('orders', '🛒', t('orders'), todo) + it('addItem', '➕', t('addItem')) + it('custs', '👥', t('customers')) + it('goals', '🎯', t('goals')) +
    it('decor', '🎨', t('decor')) + (feat(p, 'room') ? it('shelves', '🧺', t('shelvesT'), shelves().s.length || '') + it('furn', '🛒', t('furnT')) : '') + (staffOn(p) ? it('wh', '🏬', t('whT')) + it('staff', '🧑‍🔧', t('staffT')) : '') + (adsOn(p) ? it('ads', '📣', t('adsT')) + it('reviews', '⭐', t('reviewsT')) : '') + (loanOn(p) ? it('bank', '🏦', t('bankT')) : '') + (typeof lgShow === 'function' && lgShow(p) ? it('lounge', '🍽️', t('lgT')) : '') + (feat(p, 'jars') ? it('jars', '🫙', t('jars')) : '') +
    (feat(p, 'coupons') || feat(p, 'idel') || feat(p, 'fee') ? it('deals', '🏷️', t('deals')) : '') + (feat(p, 'exch') ? it('exch', '💱', t('exchange')) : '') + (feat(p, 'ledger') ? it('ledger', '📒', t('ledger')) : '') +
    it('sound', S.sound ? '🔊' : '🔇', t('sound')) + it('holdSheet', '📱', t('holdT')) + it('gfxSheet', '🖥️', t('gfxT')) + it('customize', '⚙️', t('customize')) + (feat(p, 'pic') ? it('msgLog', '💬', t('msgLog')) : '') + it('back', '🚪', t('toProfiles')) +   // v31: sideways there is no page header, so these live here
    '</div></div>';
}
function fillSync(d3) {           // the 3D room fills a sideways screen; the classic room (or an upright phone) keeps the scaled room
  if (!S.full) return; const on = !!d3 && innerWidth >= innerHeight;
  if (document.body.classList.contains('fill3') !== on) { document.body.classList.toggle('fill3', on); fullFit(); if (window.ROOM3D && ROOM3D.refit) ROOM3D.refit(); }
}
const phoneLand = () => innerWidth > innerHeight && innerHeight <= 520;     // v21: a phone turned sideways plays the shop in the full view
/* v31: the game plays sideways (landscape), like most games. An upright phone shows a "turn your phone" card;
   "play upright" (kept on this device) brings back the old upright page instead. */
const landOn = () => innerWidth > innerHeight;
function upright() { try { return localStorage.getItem('myshop.upright') === '1'; } catch (e) { return !!S.uprightMem; } }
/* v40: each grown-up chooses how to hold the phone: 'side' (sideways, the default), 'up' (upright) or 'free' (the game follows the phone).
   A little one always plays sideways. Before v40 "play upright anyway" (on this device) meant: follow the phone. */
const HOLDS = ['side', 'up', 'free'];
const todNow = () => typeof isTod === 'function' && isTod();
function holdOf(p) {
  p = p || S.cur; if (p && typeof isTod === 'function' && isTod(p)) return 'side';
  if (p && HOLDS.includes(p.hold)) return p.hold;
  return upright() ? 'free' : 'side';
}
const sideOn = () => landOn() && holdOf() !== 'up';              // v40: the game screens fill a sideways screen (not when this player plays upright)
const upCard = () => holdOf() === 'up' && phoneLand();            // v40: an upright player's phone turned sideways: "turn it back"
/* v40: Android: the turn lock for the chosen way. An installed app can lock without the full screen; in the browser the lock needs the full screen,
   which a tap on "turn the screen" asks for (for phones with auto-rotate off), and which then comes back with the next tap after the back button left it. */
function holdGrab(force) {
  const h = holdOf(); if (!S.cur || h === 'free' || S.todFree || (!gameView() && S.view !== 'arrange') || todNow()) return;
  if (!screen.orientation || !screen.orientation.lock) return;
  const o = h === 'up' ? 'portrait' : 'landscape', d = document.documentElement;
  const fs = () => { if (!(force || S.holdFs) || !d.requestFullscreen || document.fullscreenElement) return; try { d.requestFullscreen({ navigationUI: 'hide' }).then(() => { S.holdFs = true; return screen.orientation.lock(o); }).catch(() => {}); } catch (e) { /* not allowed here */ } };
  try { screen.orientation.lock(o).then(() => { S.holdLk = o; }, fs); } catch (e) { fs(); }
}
function holdFree() { try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* ignore */ } S.holdLk = ''; }
const isTouch = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
document.addEventListener('click', e => { if (todNow() || (e.target && e.target.closest && e.target.closest('[data-act=holdSet],[data-act=holdGrab],[data-act=goProfiles],[data-act=exitNow]'))) return; holdGrab(); }, true);
/* v40: the turn and zoom buttons on the upright room (sideways they sit at the sides of the screen) */
const ucamHtml = () => '<div class="ucam"><button class="fcam ucb" data-act="camTurn" data-d="-1" aria-label="' + t('turnL') + '">⟲</button><button class="fcam ucb" data-act="camTurn" data-d="1" aria-label="' + t('turnR') + '">⟳</button>' +
  '<button class="fcam ucb fzoom" data-act="camZoom" data-d="1" aria-label="' + t('zoomIn') + '">＋</button><button class="fcam ucb fzoom end" data-act="camZoom" data-d="-1" aria-label="' + t('zoomOut') + '">－</button></div>';
const gameView = () => !!S.cur && (S.view === 'lounge' || (S.view === 'shop' && feat(S.cur, 'room')));
function turnCard() {
  if (S.holdLk && (!S.cur || (!gameView() && S.view !== 'arrange'))) holdFree();   // v40: forms and lists are free to turn (typing is easier upright)
  if (!S.cur && document.fullscreenElement && !todNow()) { S.fsMine = true; try { document.exitFullscreen().catch(() => {}); } catch (e) { /* ignore */ } }
  const tod = typeof isTod === 'function' && isTod() && !S.todFree;                     // v38: a little one plays sideways only: a picture, no words, no way round it
  const h0 = holdOf(), up = !tod && upCard();                                          // v40: upright players get the card the other way round
  let c = $('#turnph'); const on = !S.todFree && gameView() && (up || (!landOn() && (tod || h0 === 'side')));
  document.body.classList.toggle('turnon', on);
  if (!on) { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('div'); c.id = 'turnph'; document.body.appendChild(c); }
  c.classList.toggle('tod', tod); c.classList.toggle('upc', up); if (tod && typeof todLockBind === 'function') setTimeout(() => todLockBind($('#todlock2')), 0);
  const h = tod ? '<div class="tpbox"><div class="tpph"><i></i></div><div class="tpgo">🔄</div></div><button class="tlock" id="todlock2" aria-label="' + t('todLockL') + '">🔒<i></i></button>' : (up ? '<div class="tpbox up"><div class="tpph"><i></i></div><b>' + t('turnUpT') + '</b><p>' + t('turnUpH') + '</p><button class="btn ghost sm" data-act="holdSet" data-v="side">' + t('turnSide') + '</button></div>'
    : '<div class="tpbox"><div class="tpph"><i></i></div><b>' + t('turnT') + '</b><p>' + t('turnH') + '</p>' + (isTouch() && document.documentElement.requestFullscreen ? '<button class="btn sm" data-act="holdGrab">🔄 ' + t('turnGo') + '</button>' : '') + '<button class="btn ghost sm" data-act="holdSet" data-v="up">' + t('turnUp') + '</button></div>');
  if (c.dataset.h !== h) { c.dataset.h = h; c.innerHTML = h; }
}
/* v31: the top bar of the game screens (shop and lounge) */
function topBarHtml(p, mode) {
  const [xi, xn] = xpIn(p), lg = mode === 'lounge' || mode === 'wh';
  let go = '';
  if (mode === 'wh') go = '<button class="fgo shop" data-act="toShop">🏪 ' + t('goShop') + '</button>';   // v34: the warehouse's bar
  else   if (lg) go = (p.lg && p.lg.own ? '<button class="fx flgdec" data-act="lgDecor" aria-label="' + t('lgDecT') + '">🎨</button>' : '') + '<button class="fgo shop" data-act="toShop">🏪 ' + t('goShop') + '</button>';   // v33: the lounge's own decor
  else if (lgOn(p)) go = '<button class="fgo" data-act="lounge">🍽️ ' + (p.lg && p.lg.own ? t('goLounge') : lgOpenOk(p) ? t('goLounge') + ' ✨' : t('goLounge') + ' 🔒 ' + bdi(t('level', { n: LG_BUY.lv }))) + '</button>';
  return '<span class="fcash" id="fcash">' + ic('coin', 16) + ' <b>' + money(p.cash) + '</b></span>' + (feat(p, 'jars') ? '<button class="fcash fjar" data-act="fmGo" data-v="jars">🫙 ' + money(p.jars.save) + '</button>' : '') +
    '<button class="fcash flv" data-act="fmGo" data-v="goals">⭐ ' + bdi(String(level(p))) + '<i><i style="width:' + Math.round(xi / xn * 100) + '%"></i></i></button>' +
    (lg ? '' : '<button class="fx" data-act="toggleOpen" aria-label="' + t(p.open !== false ? 'open' : 'closed') + '">' + (p.open !== false ? '🟢' : '🔴') + '</button>') + '<span class="fsp"></span>' + go;
}
/* v31: the notifications: the cards that used to sit under the shop (events, daily goals, pets, plans, low stock) */
function notesOf(p) {
  if (!p) return [];
  const todo = S.orders.filter(o => o.status !== 'delivered').length, ev = todayEvent(p), low = feat(p, 'lowstock') ? S.products.filter(x => x.qty > 0 && x.qty <= 2) : [];
  const h = (todo ? '<div class="card2 nord"><span class="te2">🛒</span><span class="gr"><b>' + t('nOrders', { n: todo }) + '</b></span><button class="btn sm" style="width:auto;margin:0" data-act="fmGo" data-v="orders">' + t('nOpen') + '</button></div>' : '') +
    (ev ? '<div class="evt">' + ev.e + ' ' + t('ev_' + ev.id) + '</div>' : '') + growCards(p) + goalHtml(p) + shopCards(p) + (typeof lgPartyNote === 'function' ? lgPartyNote(p) : '') +
    (low.length ? '<div class="card2 nlow"><span class="te2">⚠️</span><span class="gr"><b>' + (low.length === 1 ? t('lowStock1') : t('lowStock', { n: low.length })) + '</b><small class="muted"> ' + low.slice(0, 3).map(x => esc(x.name) + ' ×' + x.qty).join(' · ') + '</small></span><button class="btn sm" style="width:auto;margin:0" data-act="shelves">🧺</button></div>' : '');
  const d = document.createElement('div'); d.innerHTML = h;
  return [...d.children].map(el => { const c = el.cloneNode(true); c.querySelectorAll('button,input,.seg').forEach(x => { if (x !== c) x.remove(); }); c.querySelectorAll('*').forEach(x => x.append(' '));   // v34: words of two parts keep a space between them
    const tx = ((el.tagName === 'BUTTON' ? el : c).textContent || '').replace(/\s+/g, ' ').trim();
    const k = el.classList.contains('nlow') ? 'nlow|' + low.length : el.tagName + '.' + el.className + '|' + (el.dataset.act || '') + '|' + tx.replace(/[\d٠-٩.,:/×%-]+/g, '#').slice(0, 80);   // v34: low stock pops again only when more things run low
    return { html: el.outerHTML, text: tx, k }; });
}
function noteSeen(p) {                                   // v34: kept on this device for the day, so the same notes do not pop again each time the app opens
  const k = 'ns' + p.id; if (S[k]) return S[k];
  let a = []; try { const o = JSON.parse(localStorage.getItem('myshop.seen.' + p.id) || 'null'); if (o && o.d === today()) a = o.k || []; } catch (e) { /* private mode */ }
  const s = S[k] = new Set(a), add = s.add.bind(s);
  s.add = v => { if (!s.has(v)) { add(v); clearTimeout(S.nsT); S.nsT = setTimeout(() => { try { localStorage.setItem('myshop.seen.' + p.id, JSON.stringify({ d: today(), k: [...s].slice(-200) })); } catch (e) { /* private mode */ } }, 300); } return s; };
  return s;
}
const noteOn = () => !!S.full || (S.view === 'lounge' && !!S.lgFull) || (S.view === 'wh' && !!S.whFull);   // v34: the bell is in the shop, the lounge and the warehouse
const bellBtn = () => '<button class="fx fbellb" id="fbellb" data-act="fbell" aria-label="' + t('nTitle') + '">🔔</button>';
function bellSync(p) {
  if (!p) { ['#fbell', '#fpop'].forEach(q => { const e = $(q); if (e) e.remove(); }); S.fbell = false; return; }
  const seen = noteSeen(p);
  if (!noteOn() && S.view === 'shop' && !S.full) notesOf(p).forEach(n => seen.add(n.k));   // v34: upright, the notes are the cards under the shop: seen there means seen sideways too
  const N = noteOn() ? notesOf(p) : [];
  if (S.fbell) N.forEach(n => seen.add(n.k));                     // the list is open: everything in it is seen
  const fresh = N.filter(n => !seen.has(n.k));
  const bb = $('#fbellb'); if (bb) bb.innerHTML = '🔔' + (fresh.length ? '<b class="nb">' + fresh.length + '</b>' : '');
  let w = $('#fbell');
  if (!noteOn()) { if (w) w.remove(); S.fbell = false; const q = $('#fpop'); if (q) q.remove(); return; }
  if (w && w.dataset.lang !== S.lang) { w.remove(); w = null; }    // v34: a new language: the list is made again (its title stayed in the old language)
  if (!w) { w = document.createElement('div'); w.id = 'fbell'; w.dataset.lang = S.lang; w.innerHTML = '<div class="fbsh" data-act="fbell"></div><div class="fbp"><div class="fbh"><b>🔔 ' + t('nTitle') + '</b><button class="fx" data-act="fbell" aria-label="' + t('done') + '">✕</button></div><div class="fbl"></div></div>'; document.body.appendChild(w); }
  w.classList.toggle('on', !!S.fbell);
  const L = w.querySelector('.fbl'), html = N.length ? N.map(n => '<div class="fbi' + (seen.has(n.k) ? '' : ' new') + '">' + n.html + '</div>').join('') : '<p class="muted center">' + t('nNone') + '</p>';
  if (L.dataset.h !== html && !(document.activeElement && L.contains(document.activeElement))) { L.innerHTML = html; L.dataset.h = html; }
  if (S.fbell) return;
  const popped = S.npop = S.npop || new Set(), nw = fresh.filter(n => !popped.has(n.k));
  if (nw.length && !$('#ov')) { nw.forEach(n => popped.add(n.k)); notePop(nw[0].text, nw.length - 1); }
}
function notePop(text, more) {
  if (typeof toastBusy !== 'undefined' && toastBusy) { S.npend = [text, more]; return; }   // v34: one message at a time in one place: it waits for the messages before it
  let q = $('#fpop'); if (!q) { q = document.createElement('button'); q.id = 'fpop'; q.dataset.act = 'fbell'; document.body.appendChild(q); }
  q.innerHTML = '<span>' + esc(text.length > 90 ? text.slice(0, 88) + '…' : text) + '</span>' + (more > 0 ? '<small>+' + bdi(String(more)) + '</small>' : '');
  q.classList.remove('on'); void q.offsetWidth; q.classList.add('on'); sfx.pop();
  clearTimeout(S.npopT); S.npopT = setTimeout(() => { const z = $('#fpop'); if (z) z.classList.remove('on'); }, 4500);
}
function fullBar() {
  let b = $('#fullbar');
  const side = (S.view === 'lounge' && S.lgFull) || (S.view === 'wh' && S.whFull);     // v34: the warehouse fills the screen sideways too
  if (!S.full && !side) {
    if (b) b.remove(); const m = $('#fmenu'); if (m) m.remove(); S.fmenu = false; document.body.classList.remove('fullv', 'portrait', 'fill3', 'lgfull', 'lgarr'); bellSync(S.cur); camBtns(S.view === 'arrange' && sideOn()); return; }   // v34: turn the room while arranging it
  if (!b) { b = document.createElement('div'); b.id = 'fullbar'; document.body.appendChild(b); }
  const p = S.cur;
  if (!S.full) {                                                   // v31: the lounge's bar
    const m = $('#fmenu'); if (m) m.remove(); S.fmenu = false; document.body.classList.remove('fullv', 'portrait', 'fill3');
    b.innerHTML = topBarHtml(p, S.view === 'wh' ? 'wh' : 'lounge') + bellBtn(); bellSync(p); camBtns(true); return; }   // v34: the bell in the lounge and the warehouse too
  document.body.classList.add('fullv'); document.body.classList.remove('lgfull');
  const todo = S.orders.filter(o => o.status !== 'delivered').length, land = sideOn();
  b.innerHTML = topBarHtml(p, 'shop') + bellBtn() +
    '<button class="fx fmb" data-act="fmenu" aria-label="' + t('fmenu') + '">☰' + (todo ? '<b class="nb">' + todo + '</b>' : '') + '</button>' +
    (land ? '' : '<button class="fx" data-act="fullView" aria-label="' + t('fullOff') + '">✕</button>' + (holdOf() === 'free' ? '<i class="fturn">📱↻ ' + t('fullTurn') + '</i>' : ''));
  let m = $('#fmenu'); if (!m) { m = document.createElement('div'); m.id = 'fmenu'; document.body.appendChild(m); }
  m.innerHTML = fmenuHtml(p, todo); m.classList.toggle('on', !!S.fmenu);
  bellSync(p); camBtns(!ROOM.edit);
  fullFit();
}
/* v32: the two turn buttons at the sides of the room (shown only while the room is drawn in 3D: body.r3on) */
function camBtns(on) {
  let c = $('#fcamb'); if (!on) { if (c) c.remove(); return; }
  if (!c) { c = document.createElement('div'); c.id = 'fcamb';
    c.innerHTML = '<button class="fcam l" data-act="camTurn" data-d="-1" aria-label="' + t('turnL') + '">⟲</button><button class="fcam r" data-act="camTurn" data-d="1" aria-label="' + t('turnR') + '">⟳</button>' +
      '<button class="fcam fzoom zi" data-act="camZoom" data-d="1" aria-label="' + t('zoomIn') + '">＋</button><button class="fcam fzoom zo end" data-act="camZoom" data-d="-1" aria-label="' + t('zoomOut') + '">－</button>';   // v34: zoom
    document.body.appendChild(c); }
  if (window.ROOM3D && ROOM3D.yawBtns) ROOM3D.yawBtns();
  if (window.ROOM3D && ROOM3D.zmBtns) ROOM3D.zmBtns();
}
async function fullOn() {
  S.full = true; S.autoF = false; render();
  const d = document.documentElement;
  void d; fullFit();                                                // v40: no sideways lock here: an upright full view stays upright (the lock follows the player's choice: holdGrab)
}
function autoFull() { if (!S.full && !ROOM.edit && S.view === 'shop' && sideOn() && $('#room')) { S.full = true; S.autoF = true; render(); } }   // v31: any sideways screen
function fullOff(kid) {
  if (!S.full) return;
  void kid; S.full = false; S.fmenu = false;                       // v40: the full screen and the turn lock stay: they belong to the player's choice
  fullBar();
  if ($('#room')) render();
}
window.addEventListener('resize', () => {
  turnCard();
  if (S.view === 'arrange') { document.body.classList.toggle('edfull', sideOn()); camBtns(sideOn()); return; }   // v34: the Arrange screen turns with the phone
  if (S.view === 'lounge' && S.cur && !!S.lgFull !== sideOn()) { render(); return; }
  if (S.view === 'wh' && S.cur && !!S.whFull !== sideOn()) { render(); return; }   // v34       // v31: the lounge turns between its full screen and the page
  if (!sideOn()) { if (S.full && S.autoF) { S.autoF = false; fullOff(); return; } }
  else if (!S.full) autoFull();
  fillSync(r3on());
  fullFit();
});
/* v38: iPad and iPhone keep a zoom after the screen turns upright and back: set the page scale back to 1 each time it turns */
function unzoom() {
  const m = document.querySelector('meta[name=viewport]'); if (!m) return;
  const c = 'width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover';
  m.setAttribute('content', c + ',user-scalable=no'); setTimeout(() => { m.setAttribute('content', c); window.scrollTo(0, 0); }, 300);
}
function turnedFit() {                  // v38: after a turn the new screen size comes late on iPad: fit the room again a moment later
  if (isIOS()) unzoom();
  [350, 900].forEach(ms => setTimeout(() => { turnCard(); fillSync(r3on()); fullFit(); if (window.ROOM3D && ROOM3D.refit) ROOM3D.refit(); }, ms));
}
window.addEventListener('orientationchange', turnedFit);
/* v40: one back rule. Android's back button first leaves the browser's full screen (and the page hears no back): that press counts as a back press
   like any other (close what is open, go up one screen), the game keeps its view, and the next tap brings the full screen and the turn lock back. */
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && S.fsOn && !S.fsMine && !todNow() && S.cur) {
    S.fsExitT = Date.now(); clearTimeout(S.fsBackT); S.fsBackT = setTimeout(() => { S.fsBackT = 0; if (!S.exiting && typeof handleBack === 'function') handleBack(); }, 260);
  }
  S.fsMine = false; S.fsOn = !!document.fullscreenElement; });

/* the door swings open while someone goes in or out; the bell rings when they come in */
function doorOpen(bell) {
  const r = $('#room'); if (!r) return;
  r.classList.add('dopen'); clearTimeout(ROOM.dt); ROOM.dt = setTimeout(() => { const q = $('#room'); if (q) q.classList.remove('dopen'); }, 1300);
  if (bell) sfx.door();
}

/* ---------- flying coins: after a sale or a tip, coins fly from the counter to the cash button ---------- */
function coinFly() {
  const p = S.cur, from = S.flyFrom; S.flyFrom = null;
  if (from == null || !p || !(p.cash > from)) return;
  const cash = S.full ? $('#fcash') : $('#cash'), b = cash && cash.querySelector('b'), src = $('.rcounter') || $('.scene');
  if (!cash || !b || !src) return;
  if (r3on()) ROOM3D.coins();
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
/* v19: what the Arrange screen's storage tray holds: things the shop owns that are not out now */
const layAwayOk = k => /^(plant2?|nest2?|aqua|cage|rug)$/.test(k) || k.startsWith('w:') || FURN.some(f => f[0] === k);
function trayList(p) {
  const out = [], r = p.room, own = r.own || [], room = feat(p, 'room');
  if (!room) return out;
  DECOR.filter(x => ['plant', 'pet', 'aqua', 'cage', 'poster'].includes(x.slot) && (p.owned || []).includes(x.id) && p.eq[x.slot] !== x.id && (p.eq2 || {})[x.slot] !== x.id)
    .forEach(x => out.push({ k: 'decor', id: x.id, e: x.e, name: t('d_' + x.id) }));
  ['pet', 'pet2'].forEach((s, i) => { const d = eqOf(p, 'pet', i === 1); if (d && p.homes[d.id] === false) out.push({ k: 'home', id: d.id, e: '🏠', name: t('d_' + d.id) }); });
  ROOM_ITEMS.forEach(([id, e]) => { if ((own.includes('i_' + id) || (p.tod && p.tod.own && p.tod.own['i:' + id])) && !r.items.includes(id)) out.push({ k: 'item', id, e, name: t('ri_' + id) }); });
  if (!r.rug && (own.includes('rug') || own.includes('f_carpet'))) out.push({ k: 'rug', id: 'rug', e: '🧶', name: t('rugT') });
  FURN.forEach(f => { if ((r.furn || {})[f[0]] === false) out.push({ k: 'furn', id: f[0], e: f[1], name: t('fu_' + f[0]) }); });
  return out;
}
/* v18: the floor grid replaces the space meter: a new thing fits when the layout still finds a free spot for everything */
function fitsWith(p, change) {
  const keep = JSON.stringify([p.eq, p.eq2, p.homes, p.room.items, p.room.furn || {}, p.room.rugk || '']); change();
  const ok = typeof layRoomFor !== 'function' || layRoomFor(p);
  const [a, b, c, d, e, f] = JSON.parse(keep); p.eq = a; p.eq2 = b; p.homes = c; p.room.items = d; p.room.furn = e; p.room.rugk = f;
  return ok;
}
function placeDecor(p, x) {
  const s = x.slot, room = feat(p, 'room');
  if (!room || !DUO.includes(s)) {
    if (s === 'poster' && room && !p.eq.poster && wallFull(p)) return 'wall';
    if (room && (s === 'aqua' || s === 'cage' || s === 'poster') && !p.eq[s] && !fitsWith(p, () => { p.eq[s] = x.id; })) return s === 'poster' ? 'wall' : 'space';
    if (s === 'aqua') { p.pets = p.pets || {}; p.pets.pet_fish = Object.assign({ days: 0 }, p.pets.pet_fish); if (!p.pets.pet_fish.cl) p.pets.pet_fish.cl = today(); }
    p.eq[s] = x.id; return true;
  }
  if (p.eq[s] && p.eq2[s]) return 'two';
  const home = s === 'pet' && p.homes[x.id] !== false, put = () => { if (p.eq[s]) p.eq2[s] = x.id; else p.eq[s] = x.id; };
  if (!fitsWith(p, put)) {
    if (home) p.homes[x.id] = false;                    // no room for the home: the pet comes without it (pets walk; they need no spot)
    else return 'space';
  }
  put();
  return true;
}

/* ---------- v15: furniture materials (p.room.wood) ---------- */
function woodVars(p) {
  const id = (p.room || {}).wood || 'oak', w = WOODS.find(q => q[0] === id) || WOODS[0];
  if (id === 'shop') return '--w1:color-mix(in srgb,var(--a1) 75%,#fff);--w2:color-mix(in srgb,var(--a1) 70%,#000);--w3:var(--a1);--w4:color-mix(in srgb,var(--a1) 45%,#fff)';
  return id === 'oak' ? '' : '--w1:' + w[1] + ';--w2:' + w[2] + ';--w3:' + w[3] + ';--w4:' + w[4];
}

/* ---------- v15: event garlands on the shelves, the cabinet, the desk and the aquarium stand (same choice as the tree) ---------- */
const EVT = {
  winter: { cord: '#166534', w: 2.6, drops: ['#DC2626', '#FBBF24', '#2563EB'], lights: ['#FEF08A', '#FCA5A5'] },
  ramadan: { cord: '#B45309', w: 1, drops: 'lantern', lights: ['#FDE68A'] },
  eid: { cord: '#7C3AED', w: 1, drops: 'flag', cols: ['#A78BFA', '#FBBF24', '#34D399', '#F472B6'], lights: ['#FDE68A'] },
  spring: { cord: '#16A34A', w: 1.4, drops: 'flower', cols: ['#F9A8D4', '#FBCFE8', '#FDE68A'] },
  summer: { cord: '#0EA5E9', w: .8, drops: 'flag', cols: ['#EF4444', '#FBBF24', '#22C55E', '#3B82F6', '#EC4899'] },
  autumn: { cord: '#78350F', w: 1, drops: 'leaf', cols: ['#EA580C', '#DC2626', '#F59E0B', '#92400E'] },
  party: { cord: '#F472B6', w: .8, drops: 'flag', cols: ['#EF4444', '#3B82F6', '#22C55E', '#FBBF24', '#A855F7'], lights: ['#fff'] },
  none: null
};
const evtTheme = p => treeTheme(p);
const SIGN_K = k => k.startsWith('sg_');
const signHtml = k => '<b class="tsign ' + k + '"' + (k === 'sg_half' ? ' dir="ltr"' : '') + '>' + esc(t('sgt_' + k.slice(3))) + '</b>';
