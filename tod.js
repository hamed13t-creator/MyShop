/* v37: Little one (ages 3-5). No money, no numbers, no reading: the shelves are full of toy figurines and the child
   dresses up the visitors, decorates the shop and the lounge, moves the toys, collects stars and photos.
   Big picture buttons, a voice says what each one does, everything can be undone, and a grown-up lock (hold 3 s + PIN)
   keeps the child in the game. This file only adds to the shop: other levels are not changed. */
const isTod = p => { p = p || S.cur; return !!p && p.lvl === 'little'; };
const TOD_FIGS = 12, TOD_VISIT = 8, TOD_ALBUM = 36;
const TOD_STK = ['⭐', '💖', '🌈', '🦄', '🌸', '🐞', '🎈', '🍭'];

/* ---------- a new little one: figurines on the shelves, visitors with their own looks, a lounge with the piano ---------- */
async function todEnsure(p) {
  if (!isTod(p) || S.todSeed) return; S.todSeed = true;
  try {
    let ch = false;
    if (!S.products.some(x => x.fig != null)) {
      const t0 = Date.now(), list = [];
      for (let i = 0; i < TOD_FIGS; i++) list.push({ id: uid(), pid: p.id, name: '🧸', price: 0, cur: curCode(), pr: 0, cost: 0, qty: 1, wh: 0, img: '', created: t0 + i, cat: 'toys', disc: 0, fav: false, war: false, fig: i });
      await DB.putMany('products', list); S.products = S.products.concat(list).sort((a, b) => a.created - b.created); ch = true;
    }
    if (S.customers.length < TOD_VISIT) {
      const names = NAMES[S.lang] || NAMES.en, list = [];
      for (let i = S.customers.length; i < TOD_VISIT; i++) {
        const c = normCust({ id: uid(), pid: p.id, name: names[(i * 3) % names.length], mascot: MASCOTS[i % MASCOTS.length], hat: '', color: BGS[i % BGS.length], pers: 'regular', budget: null, day: '', mode: 'manual', favs: [], orders: 0, spent: 0, created: Date.now() + i });
        if (window.PEOPLE && PEOPLE.ok !== false) c.look = PEOPLE.randomLook(h32(c.id), true);
        list.push(c);
      }
      await DB.putMany('customers', list); S.customers = S.customers.concat(list); ch = true;
    }
    if (typeof lgNorm === 'function') {
      const g = lgNorm(p);
      if (!g.own) { g.own = true; g.open = false; g.day = 1; g.t = 0; g.done = false; ch = true; }
      g.open = false;                                                          // no diners, no clock: the lounge is a place to play
      const d = lgDec(p);
      for (const id of ['fun_piano', 'fun_juke', 'fun_kids', 'fun_aqua']) if (!d.fl.some(o => o.id === id)) { const at = lgFreeSpot(p, 'fun', id); if (at) { d.fl.push(Object.assign({ id }, at)); d.own[id] = 1; ch = true; } }
    }
    p.tod = Object.assign({ stars: 0, album: [] }, p.tod || {});
    if (ch) { await saveP(); render(); }
  } finally { S.todSeed = false; }
}
const _todOpen = openProfile;
openProfile = async function (id) { await _todOpen(id); if (isTod()) { S.todU = []; await todEnsure(S.cur); setTimeout(() => todSay('todHello'), 700); } };

/* ---------- the voice: what each button does is said out loud (the words are for grown-ups) ---------- */
function todSay(k, o) {
  const txt = t(k, o); if (!S.sound || !txt) return;
  try {
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') return;
    const u = new SpeechSynthesisUtterance(txt.replace(/[^\p{L}\p{N}\s.,!?'’-]/gu, '')); u.lang = S.lang === 'ar' ? 'ar-SA' : 'en-US'; u.rate = .92; u.pitch = 1.25;
    const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(S.lang === 'ar' ? 'ar' : 'en')); if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { /* no voice on this phone */ }
  const b = $('#todsay'); if (b) { b.innerHTML = '<b>🔊</b><span>' + esc(txt) + '</span>'; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(S.todSayT); S.todSayT = setTimeout(() => { const q = $('#todsay'); if (q) q.classList.remove('on'); }, 3500); }
}

/* ---------- the bar: big picture buttons instead of money and menus ---------- */
function todFace(p) { const u = window.PEOPLE && PEOPLE.ok !== false ? PEOPLE.snap(PEOPLE.keeperLook ? PEOPLE.keeperLook(p) : PEOPLE.KEEPER0, { w: 96, h: 96, frame: 'head' }) : null; return u ? '<img src="' + u + '" alt="">' : mas(p.mascot, 40); }
function todBarHtml(p) {
  const lg = S.view === 'lounge', b = (act, e, c, on) => '<button class="tbtn' + (on ? ' on' : '') + '" data-act="' + act + '" style="--c:' + c + '" aria-label="' + t(act + 'L') + '">' + e + '</button>';
  return '<div class="tstar"><span class="tface">' + todFace(p) + '</span>⭐ <b>' + String((p.tod && p.tod.stars) | 0) + '</b></div>' +
    '<div class="tcol">' + (lg ? '' : b('todDress', '👗', '#FF7AA2')) + b('todPaint', '🎨', '#4D9BFF', S.todPal) + b('todBox', '🎁', '#14B8A6') + (lg ? '' : b('todToys', '🧸', '#FFB020', S.todMove)) + b('todAlbum', '📷', '#3DDC84') +
    b(lg ? 'todShop' : 'todLounge', lg ? '🏪' : '🍽️', '#F97316') + b('todUndo', '↶', '#9B5DE5') + '</div>' +
    '<button class="tlock" id="todlock" aria-label="' + t('todLockL') + '">🔒<i></i></button><div class="tsay" id="todsay"></div>' + (S.todPal ? todPalHtml(p) : '');
}
function todBar() {
  const p = S.cur; let b = $('#fullbar'); if (!b) { b = document.createElement('div'); b.id = 'fullbar'; document.body.appendChild(b); }
  ['#fmenu', '#fbell', '#fpop'].forEach(q => { const e = $(q); if (e) e.remove(); }); S.fmenu = false; S.fbell = false;
  document.body.classList.add('todv'); if (S.view === 'lounge') { document.body.classList.remove('fullv', 'portrait', 'fill3'); document.body.classList.add('lgfull'); } else { document.body.classList.add('fullv'); document.body.classList.remove('lgfull'); }
  const keep = $('#todsay') && $('#todsay').innerHTML;
  b.innerHTML = todBarHtml(p); if (keep) $('#todsay').innerHTML = keep;
  camBtns(false); todLockBind();
  if (S.view === 'shop') fullFit();
}
const _todFull = fullBar;
fullBar = function () {
  if (isTod() && ((S.view === 'shop' && S.full) || (S.view === 'lounge' && S.lgFull))) return todBar();
  document.body.classList.remove('todv'); return _todFull.apply(this, arguments);   // other levels, and upright
};

/* ---------- the grown-up lock: hold 3 seconds, then the PIN ---------- */
function todLockBind() {
  const L = $('#todlock'); if (!L || L.dataset.b) return; L.dataset.b = '1';
  let tm = 0; const stop = () => { clearTimeout(tm); L.classList.remove('hold'); };
  L.addEventListener('pointerdown', e => { e.preventDefault(); L.classList.add('hold'); tm = setTimeout(() => { L.classList.remove('hold'); todUnlock(); }, 3000); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => L.addEventListener(k, stop));
  L.addEventListener('click', () => { if (!L.classList.contains('hold')) todSay('todLockSay'); });
}
function todUnlock() { sfx.pop(); askPin(() => { S.full = false; S.todPal = false; S.todMove = false; leaveShopBox(); }); }
const _todBack = handleBack;
handleBack = function () {                                   // little ones stay in the game: the back button only closes what is open
  if (isTod() && (S.view === 'shop' || S.view === 'lounge') && !$('#ov') && !$('#bye')) { if (S.todPal) { ACT.todPaint(); return; } if (S.todMove) { ACT.todToys(); return; } todSay('todLockSay'); return; }
  return _todBack.apply(this, arguments);
};

/* ---------- undo: the last look, colour or toy move goes back ---------- */
function todPush(u) { S.todU = (S.todU || []).concat([u]).slice(-30); }

/* ---------- dressing up a visitor: big pictures, colour dots, dice, undo, done ---------- */
const TOD_TABS = [['💇', 'hair', 'hc', 'head'], ['🎩', 'hat', 'hatc', 'head'], ['👕', 'top', 'tc', 'body'], ['👖', 'bottom', 'bc', 'full'], ['👟', null, 'shoes', 'full'], ['😊', 'eyes', 'mouth', 'head'], ['👓', 'glasses', 'extra', 'head']];
function todDressOpen(c) {
  if (!c || !window.PEOPLE || PEOPLE.ok === false) { todSay('todNo3d'); return; }
  S.td = { cid: c.id, look: PEOPLE.normLook(lookOf(c)), tab: 0, hist: [] }; sheet(todDressHtml(), 'tod'); todSay('todDressSay');
}
const lookOf = c => (c.look && typeof c.look === 'object') ? c.look : PEOPLE.lookFor(c);
function todDressHtml() {
  const D = S.td, L = D.look, [, k, ck, fr] = TOD_TABS[D.tab], LK = PEOPLE.LOOKS;
  const big = PEOPLE.snap(L, { w: 300, h: 330, frame: 'full', ry: .3 });
  const tile = (key, v) => { if ((key === 'hat' || key === 'glasses' || key === 'extra') && v === 'none') return '<button class="ttile' + (L[key] === v ? ' sel' : '') + '" data-act="todSet" data-k="' + key + '" data-v="' + v + '">🚫</button>';
    const one = Object.assign({}, L, { [key]: v }); if (key === 'hair') one.hat = 'none';
    const u = PEOPLE.snap(one, { w: 120, h: 120, frame: key === 'extra' ? 'body' : fr, ry: key === 'extra' ? .9 : .25 });
    return '<button class="ttile' + (L[key] === v ? ' sel' : '') + '" data-act="todSet" data-k="' + key + '" data-v="' + v + '">' + (u ? '<img src="' + u + '" alt="">' : '🙂') + '</button>'; };
  const tiles = key => '<div class="tgrid">' + LK[key].filter(v => !(key === 'hair' && v === 'bald')).map(v => tile(key, v)).join('') + '</div>';
  const dots = key => '<div class="tdots">' + LK[key].map(c => '<button class="tdot' + (L[key] === c ? ' sel' : '') + '" style="background:' + c + '" data-act="todSet" data-k="' + key + '" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>';
  const body = k === 'eyes' ? tiles('eyes') + tiles('mouth') : k === 'glasses' ? tiles('glasses') + tiles('extra') : (k ? tiles(k) : '') + (ck ? dots(ck) : '');
  return '<div class="todw" data-k="tod"><div class="tleft"><img src="' + (big || '') + '" alt=""></div><div class="tright">' +
    '<div class="ttabs">' + TOD_TABS.map(([e], i) => '<button class="ttab' + (i === D.tab ? ' sel' : '') + '" data-act="todTab" data-v="' + i + '">' + e + '</button>').join('') + '</div>' +
    '<div class="tbody">' + body + '</div>' +
    '<div class="tbot"><button class="tbig" style="--c:#94A3B8" data-act="todDressX" aria-label="' + t('cancel') + '">✖️</button><button class="tbig" style="--c:#9B5DE5" data-act="todRnd" aria-label="🎲">🎲</button><button class="tbig" style="--c:#64748B" data-act="todBack" aria-label="↶">↶</button><button class="tbig" style="--c:#22C55E" data-act="todDone" aria-label="' + t('done') + '">✔️</button></div></div></div>';
}
function todDressPaint() { const ov = $('#ov .todw'); if (!ov) return; const sc = (ov.querySelector('.tbody') || {}).scrollTop || 0; sheet(todDressHtml(), 'tod'); const b = $('#ov .tbody'); if (b) b.scrollTop = sc; }

/* ---------- painting: tap a colour for the walls or the floor (in the shop or the lounge); everything is free ---------- */
const TOD_PAT = { stripes: 'repeating-linear-gradient(90deg,#FBCFE8 0 7px,#fff 7px 14px)', dots: 'radial-gradient(#93C5FD 3px,#EFF6FF 4px) 0 0/12px 12px', bricks: 'repeating-linear-gradient(0deg,#E7A27C 0 9px,#fff 9px 11px)', panels: 'repeating-linear-gradient(90deg,#E2C9A6 0 12px,#CFAF85 12px 14px)', tiles: 'repeating-conic-gradient(#fff 0 25%,#BAE6FD 0 50%) 0 0/14px 14px',
  wood: 'repeating-linear-gradient(90deg,#D9A066 0 10px,#C68A4E 10px 12px)', checker: 'repeating-conic-gradient(#fff 0 25%,#F59E0B 0 50%) 0 0/16px 16px', stone: 'radial-gradient(#CBD5E1 30%,#E2E8F0 31%) 0 0/14px 14px', marble: 'linear-gradient(135deg,#F8FAFC,#E2E8F0 40%,#F8FAFC 60%,#CBD5E1)' };
function todDecOf(p) { return S.view === 'lounge' ? lgDec(p) : p.room; }
function todPalHtml(p) {
  const r = todDecOf(p), w = S.todPalK !== 'floor', sw = (k, v, bg, sel) => '<button class="tsw' + (sel ? ' sel' : '') + '" style="background:' + bg + '" data-act="todPick" data-k="' + k + '" data-v="' + v + '"></button>';
  return '<div class="tpal"><button class="ttab' + (w ? ' sel' : '') + '" data-act="todPalK" data-v="wall">🧱</button><button class="ttab' + (w ? '' : ' sel') + '" data-act="todPalK" data-v="floor">🟫</button><i class="tpsep"></i>' +
    (w ? ROOM_PAINT.map(c => sw('paint', c, c, r.wc === c && (!r.wall || r.wall === 'paint'))).join('') + ROOM_WALLS.filter(x => x[0] !== 'paint').map(([id]) => sw('wall', id, TOD_PAT[id] || '#eee', r.wall === id)).join('')
      : ROOM_FLOORS.map(([id]) => sw('floor', id, TOD_PAT[id] || '#eee', r.floor === id)).join('')) + '</div>';
}

/* ---------- the photo album: every visitor the child dressed up, with a sticker ---------- */
function todAlbumHtml(p) {
  const A = (p.tod && p.tod.album) || [];
  const ph = A.slice().reverse().map((a, i) => { const u = PEOPLE.snap(a.look, { w: 220, h: 220, frame: 'full', ry: .25, bg: ['#DBEAFE', '#FCE7F3', '#DCFCE7', '#FEF3C7', '#EDE9FE', '#FFE4E6'][a.bg % 6] });
    return '<button class="tpol" style="--r:' + ([-4, 3, -2, 5, 2, -5][i % 6]) + 'deg" data-act="todStk" data-id="' + a.id + '"><img src="' + (u || '') + '" alt=""><span>' + (TOD_STK[a.st] || '⭐') + '</span></button>'; }).join('');
  return '<div class="todalb" data-k="todalb">' + (A.length ? '<div class="tpols">' + ph + '</div>' : '<div class="tempty">📷<br>👗 ➜ ⭐</div>') + '<button class="tbig tclose" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button></div>';
}

/* ---------- the toy box: pets, pet houses, the playground, plants, posters, the aquarium, the piano... all free, tap to put in or take out ---------- */
const TOD_SHOP = () => DECOR.filter(d => !d.season || (typeof seasonOn === 'function' && seasonOn(d.season))).map(d => ({ id: d.id, e: d.e, k: 'd' }))
  .concat(FURN.filter(f => FURN_PET.includes(f[0])).map(f => ({ id: f[0], e: f[1], k: 'f' })), [{ id: 'rug', e: '🟥', k: 'r' }]);
const TOD_LG = () => LG_FUN.map(f => ({ id: f[0], e: f[1], k: 'l' })).concat(DECOR.filter(d => d.slot === 'plant' && !d.season).map(d => ({ id: d.id, e: d.e, k: 'l' })), ROOM_ITEMS.filter(x => !/^sg_/.test(x[0])).map(x => ({ id: x[0], e: x[1], k: 'l' })));
function todIn(p, x) {
  if (x.k === 'd') { const d = DECOR.find(q => q.id === x.id); return p.eq[d.slot] === x.id || p.eq2[d.slot] === x.id; }
  if (x.k === 'f') return ((p.room.furn || {})[x.id]) === true;
  if (x.k === 'r') return !!p.room.rug;
  const d = lgDec(p); return d.fl.concat(d.wl).some(o => o.id === x.id);
}
function todBoxHtml(p) {
  const L = S.view === 'lounge' ? TOD_LG() : TOD_SHOP();
  return '<div class="todalb todbox" data-k="todbox"><div class="tgrid tboxg">' + L.map(x => '<button class="ttile' + (todIn(p, x) ? ' sel' : '') + '" data-act="todPut" data-id="' + x.id + '" data-k="' + x.k + '" aria-label="' + esc(x.id) + '">' + x.e + (todIn(p, x) ? '<b class="tin">✔</b>' : '') + '</button>').join('') +
    '</div><button class="tbig tclose" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button></div>';
}
async function todPut(p, x) {                    // returns false when there is no room for it
  const r = p.room;
  if (x.k === 'd') { const d = DECOR.find(q => q.id === x.id); if (!d) return false; if (!p.owned.includes(d.id)) p.owned.push(d.id);
    if (todIn(p, x)) decorOff(p, d); else if (placeDecor(p, d) !== true) return false; await saveP(); return true; }
  if (x.k === 'f') { r.furn = r.furn || {};
    if (r.furn[x.id] === true) r.furn[x.id] = false;
    else { if (!fitsWith(p, () => { r.furn = Object.assign({}, r.furn, { [x.id]: true }); })) return false; r.furn[x.id] = true; const lo = layOf(p); if (lo.lay[x.id]) r.lay = Object.assign({}, r.lay || {}, { [x.id]: lo.lay[x.id] }); }
    await saveP(); return true; }
  if (x.k === 'r') { r.own = r.own || []; if (!r.own.includes('rug')) r.own.push('rug'); r.rug = r.rug ? '' : ROOM_RUGS[Math.floor(Math.random() * ROOM_RUGS.length)]; await saveP(); return true; }
  const d = lgDec(p), th = lgThing(x.id); if (!th) return false;
  const arr = th.kind === 'f' ? d.fl : d.wl, i = arr.findIndex(o => o.id === x.id);
  if (i >= 0) arr.splice(i, 1);
  else { const at = lgFreeSpot(p, th.fun ? 'fun' : th.kind, x.id); if (!at) return false; d.own[x.id] = Math.max(1, d.own[x.id] | 0); arr.push(Object.assign({ id: x.id }, at)); }
  await lgSave(); return true;
}

/* ---------- taps ---------- */
const _todProd = ACT.prod, _todShopAs = ACT.shopAs;
Object.assign(ACT, {
  prod(d) {
    if (!isTod()) return _todProd.call(ACT, d);
    if (!S.todMove) { sfx.pop(); const el = document.querySelector('.rprod[data-id="' + d.id + '"]'); if (el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); } return; }
    if (!S.todSel) { S.todSel = d.id; sfx.tick(); todSay('todToySel'); todMark(); return; }
    if (S.todSel === d.id) { S.todSel = null; todMark(); return; }
    todSwap(S.todSel, d.id, true);
  },
  shopAs(d) {
    if (!isTod()) return _todShopAs.call(ACT, d);
    todDressOpen(S.customers.find(c => c.id === d.id));
  },
  todBox() { S.todPal = false; S.todMove = false; S.todSel = null; todRef(); sheet(todBoxHtml(S.cur)); todSay('todBoxSay'); },
  async todPut(d) {
    const p = S.cur, x = { id: d.id, k: d.k }, was = todIn(p, x);
    if (!(await todPut(p, x))) { sfx.err(); todSay('todFull'); return; }
    todPush({ k: 'put', x }); was ? sfx.whoosh() : sfx.star(); if (!was) todSay('todPutSay');
    render(); sheet(todBoxHtml(p));
  },
  todDress() { const w = ROOM.walkers.find(x => S.customers.includes(x.c)) || null; S.todPal = false; S.todMove = false; todDressOpen(w ? w.c : S.customers[Math.floor(Math.random() * S.customers.length)]); },
  todTab(d) { S.td.tab = +d.v; sfx.tick(); todDressPaint(); },
  todSet(d) { const D = S.td; if (!D || !PEOPLE.LOOKS[d.k]) return; D.hist.push(D.look); D.look = PEOPLE.normLook(Object.assign({}, D.look, { [d.k]: d.v }, d.k === 'hair' ? {} : {})); sfx.pop(); todDressPaint(); },
  todRnd() { const D = S.td; D.hist.push(D.look); D.look = Object.assign(PEOPLE.randomLook(Math.floor(Math.random() * 1e9), true), { age: D.look.age, beard: D.look.beard }); sfx.whoosh(); todDressPaint(); },
  todBack() { const D = S.td; if (!D || !D.hist.length) { sfx.tick(); return; } D.look = D.hist.pop(); sfx.tick(); todDressPaint(); },
  todDressX() { S.td = null; closeSheet(); },
  async todDone() {
    const D = S.td, p = S.cur, c = D && S.customers.find(x => x.id === D.cid); if (!c) { closeSheet(); return; }
    todPush({ k: 'look', cid: c.id, v: c.look ? Object.assign({}, c.look) : null });
    c.look = D.look; await DB.put('customers', c);
    p.tod = Object.assign({ stars: 0, album: [] }, p.tod || {}); p.tod.stars++;
    p.tod.album = p.tod.album.concat([{ id: uid(), cid: c.id, look: D.look, st: p.tod.stars % TOD_STK.length, bg: p.tod.stars % 6, ts: Date.now() }]).slice(-TOD_ALBUM);
    await saveP(); S.td = null; closeSheet();
    if (window.ROOM3D && ROOM3D.relook) ROOM3D.relook(c.id);
    sfx.star(); todConfetti(); todSay('todDoneSay'); todRef();
  },
  todPaint() { S.todPal = !S.todPal; S.todMove = false; S.todSel = null; sfx.tick(); todRef(); todMark(); if (S.todPal) todSay('todPaintSay'); },
  todPalK(d) { S.todPalK = d.v; sfx.tick(); todRef(); },
  async todPick(d) {
    const p = S.cur, r = todDecOf(p); todPush({ k: 'dec', lg: S.view === 'lounge', v: { wc: r.wc, wall: r.wall, floor: r.floor } });
    if (d.k === 'paint') { r.wc = d.v; r.wall = 'paint'; } else if (d.k === 'wall') r.wall = d.v; else r.floor = d.v;
    sfx.pop(); S.view === 'lounge' ? await lgSave() : await saveP(); render();
  },
  todToys() { S.todMove = !S.todMove; S.todPal = false; S.todSel = null; sfx.tick(); todRef(); todMark(); if (S.todMove) todSay('todToysSay'); },
  todAlbum() { S.todPal = false; S.todMove = false; S.todSel = null; todRef(); todMark(); sheet(todAlbumHtml(S.cur), 'todalb'); todSay((S.cur.tod && S.cur.tod.album.length) ? 'todAlbumSay' : 'todAlbumNone'); },
  async todStk(d) { const p = S.cur, a = p.tod.album.find(x => x.id === d.id); if (!a) return; a.st = (a.st + 1) % TOD_STK.length; sfx.pop(); await saveP(); sheet(todAlbumHtml(p), 'todalb'); },
  todLounge() { S.todPal = false; S.todMove = false; S.todSel = null; S.full = false; setView('lounge'); todSay('todLoungeSay'); },
  todShop() { S.todPal = false; ACT.toShop(); },
  async todUndo() {
    const u = (S.todU || []).pop(), p = S.cur; if (!u) { sfx.tick(); todSay('todUndoNone'); return; }
    if (u.k === 'look') { const c = S.customers.find(x => x.id === u.cid); if (c) { c.look = u.v; await DB.put('customers', c); if (window.ROOM3D && ROOM3D.relook) ROOM3D.relook(c.id); } if (p.tod && p.tod.stars > 0) p.tod.stars--; if (p.tod) p.tod.album.pop(); await saveP(); }
    else if (u.k === 'dec') { const r = u.lg ? lgDec(p) : p.room; Object.assign(r, u.v); u.lg ? await lgSave() : await saveP(); }
    else if (u.k === 'swap') await todSwap(u.a, u.b, false);
    else if (u.k === 'put') await todPut(p, u.x);
    sfx.whoosh(); render();
  },
});
function todMark() { document.querySelectorAll('.rprod.tsel').forEach(e => e.classList.remove('tsel')); document.body.classList.toggle('todmove', !!S.todMove); if (S.todSel) { const e = document.querySelector('.rprod[data-id="' + S.todSel + '"]'); if (e) e.classList.add('tsel'); } }
async function todSwap(a, b, undo) {               // two toys change places (their place in the list and on which shelf)
  const x = S.products.find(q => q.id === a), y = S.products.find(q => q.id === b); S.todSel = null; if (!x || !y) { todMark(); return; }
  [x.created, y.created] = [y.created, x.created]; const sx = x.shelf, sy = y.shelf; if (sy == null) delete x.shelf; else x.shelf = sy; if (sx == null) delete y.shelf; else y.shelf = sx;
  S.products.sort((m, n) => m.created - n.created);
  await DB.put('products', x); await DB.put('products', y);
  if (undo) { todPush({ k: 'swap', a, b }); sfx.whoosh(); }
  render(); setTimeout(todMark, 50);
}
function todConfetti() {
  const box = document.createElement('div'); box.className = 'tconf';
  box.innerHTML = Array.from({ length: 18 }, (_, i) => '<i style="left:' + (5 + (i * 37) % 90) + '%;animation-delay:' + (i % 6) * .08 + 's">' + ['🎉', '✨', '⭐', '🎈', '💖', '🌟'][i % 6] + '</i>').join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 2200);
}

/* ---------- the screens: upright, the shop shows the room and a row of the same big buttons ---------- */
const _todShopV = VIEWS.shop;
VIEWS.shop = function () {
  const p = S.cur; if (!isTod(p)) return _todShopV();
  if (S.full) return '<div class="todfull">' + roomHtml(p, true) + '</div>';
  return '<div class="todup">' + roomHtml(p, true) + '<div class="todrow">' + todBarHtml(p) + '</div></div>';
};
const _todRender = render;
render = function () {
  document.body.classList.toggle('tod', isTod() && (S.view === 'shop' || S.view === 'lounge'));
  if (!isTod()) { S.todPal = false; S.todMove = false; S.todSel = null; }
  const r = _todRender.apply(this, arguments); if (isTod()) setTimeout(todMark, 0); return r;
};
function todRef() { if (S.full || (S.view === 'lounge' && S.lgFull)) fullBar(); else render(); }
