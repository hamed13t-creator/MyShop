/* v37: Little one (ages 3-5). No money, no numbers to read: the shelves are full of toy figurines and the child
   dresses up the visitors, decorates the shop and the lounge, collects stars and stickers.
   v38: sideways only; the biggest shop and the biggest lounge with its terrace from the start; stars are earned with jobs
   (serving visitors who show a picture of a toy, feeding and washing the pets, wiping paw prints, cleaning the fish tank,
   serving diners in the lounge and wiping their tables) and spent in the star store; a wish jar; a sticker book;
   Arrange for little hands. Big picture buttons, a voice says what each one does (the asked toy in both languages),
   and a grown-up lock (hold 3 s + PIN) keeps the child in the game. Other levels are not changed. */
const isTod = p => { p = p || S.cur; return !!p && p.lvl === 'little'; };
const TOD_VISIT = 8, TOD_ALBUM = 36;
const TOD_STK = ['⭐', '💖', '🌈', '🦄', '🌸', '🐞', '🎈', '🍭'];
const TOD_MIN = 60000, TOD_HUNGRY = 25 * TOD_MIN, TOD_MUD = 40 * TOD_MIN, TOD_TANK = 30 * TOD_MIN, TOD_SPOT = 4 * TOD_MIN, TOD_RUB = 3;
const TOD_FOOD = [['croissant', '🥐'], ['pizza', '🍕'], ['salad', '🥗'], ['cakeslice', '🍰'], ['juice', '🧃'], ['pastadish', '🍝']];
const todNight = () => { const h = new Date().getHours(); return h >= 20 || h < 7; };   // the pets sleep at night

/* ---------- the little one's own things in the profile ---------- */
function todNorm(p) {
  if (!isObj(p.tod)) p.tod = {};
  const T = p.tod;                                                           // kept in place: code that holds T keeps seeing the same stars
  ['own', 'care', 'dirty', 'n'].forEach(k => { if (!isObj(T[k])) T[k] = {}; });
  if (!Array.isArray(T.album)) T.album = []; if (!Array.isArray(T.spots)) T.spots = [];
  T.stars = Math.max(0, T.stars | 0);
  return T;
}
const todCount = (p, k) => (p.tod && p.tod.n && p.tod.n[k]) | 0;
function todAdd(p, k, n) { const T = todNorm(p); T.n[k] = (T.n[k] | 0) + (n || 1); }

/* ---------- a new (or a v37) little one: the biggest shop full of figurines, friends, the big lounge with its terrace ---------- */
async function todEnsure(p) {
  if (!isTod(p) || S.todSeed) return; S.todSeed = true;
  try {
    const T = todNorm(p); let ch = false;
    if (!T.big) {                                                              // once: the biggest shop and lounge (what the child puts away later stays away)
      T.big = 1; ch = true;
      const r = p.room; r.sz = 2; r.furn = Object.assign({}, r.furn || {});
      for (const f of FURN) { if (FURN_PET.includes(f[0]) || r.furn[f[0]] === true) continue;
        if (fitsWith(p, () => { r.furn = Object.assign({}, r.furn, { [f[0]]: true }); })) { r.furn[f[0]] = true; const lo = layOf(p); if (lo.lay[f[0]]) r.lay = Object.assign({}, r.lay || {}, { [f[0]]: lo.lay[f[0]] }); } }
      if (!p.owned.includes('pet_cat')) p.owned.push('pet_cat'); if (!p.owned.includes('pet_fish')) p.owned.push('pet_fish');
      ['pet_cat', 'pet_fish'].forEach(id => { const d = DECOR.find(q => q.id === id); if (!(p.eq[d.slot] === id || (p.eq2 || {})[d.slot] === id)) placeDecor(p, d); });
      TOD_SHOP().forEach(x => { if (todIn(p, x)) T.own[x.k + ':' + x.id] = 1; });   // what is out already is the child's
    }
    if (!T.f42) {                                                              // v42: every shelf, table and stand is the child's: what is not out waits in the box
      T.f42 = 1; ch = true; const r = p.room; r.furn = Object.assign({}, r.furn || {});
      for (const f of FURN) if (!FURN_PET.includes(f[0])) { T.own['f:' + f[0]] = 1; if (r.furn[f[0]] == null) r.furn[f[0]] = false; }
    }
    { const L = normStock(); if (L.length) await saveStock(L, true); }          // v42: toys that got lost with a shelf come back
    if (T.figv !== 47) {                                                       // v47: the old toys (3 animals and little people that look alike) become things from the library, all different
      T.figv = 47; ch = true; const L = S.products.filter(x => x.fig != null); L.forEach((x, i) => { x.fig = i % LIB_TOD.length; }); if (L.length) await DB.putMany('products', L);
    }
    const cap = placesOf(p).reduce((a, [, n]) => a + n, 0), figs = S.products.filter(x => x.fig != null);
    if (figs.length < cap) {                                                   // a figurine for every place on the shelves
      const t0 = Date.now(), list = [];
      for (let i = figs.length; i < cap; i++) list.push({ id: uid(), pid: p.id, name: '🧸', price: 0, cur: curCode(), pr: 0, cost: 0, qty: 1, wh: 0, img: '', created: t0 + i, cat: 'toys', disc: 0, fav: false, war: false, fig: i % LIB_TOD.length });
      await DB.putMany('products', list); S.products = S.products.concat(list).sort((a, b) => a.created - b.created); ch = true;
    }
    if (S.customers.length < TOD_VISIT) {
      const names = NAMES[S.lang] || NAMES.en, list = [];
      for (let i = S.customers.length; i < TOD_VISIT; i++) {
        const c = normCust({ id: uid(), pid: p.id, name: names[(i * 3) % names.length], mascot: MASCOTS[i % MASCOTS.length], hat: '', color: BGS[i % BGS.length], pers: 'regular', budget: null, day: '', mode: 'manual', favs: [], orders: 0, spent: 0, created: Date.now() + i });
        if (window.PEOPLE && PEOPLE.ok !== false) c.look = PEOPLE.personLook(h32(c.id), nameSex(c.name));
        list.push(c);
      }
      await DB.putMany('customers', list); S.customers = S.customers.concat(list); ch = true;
    }
    if (typeof lgNorm === 'function') {
      const g = lgNorm(p);
      if (!g.own) { g.own = true; g.day = 1; g.t = 0; g.done = false; ch = true; }
      if (!g.terr || (g.sz | 0) < LG_SZ.length) { g.terr = true; g.sz = LG_SZ.length; lgNorm(p); ch = true; }   // the biggest lounge and the big terrace
      g.open = false;                                                          // no grown-up lounge clock: tod.js brings its own easy diners
      const d = lgDec(p);
      for (const id of ['fun_piano', 'fun_kids']) if (!T.lgSeed && !d.fl.some(o => o.id === id)) { const at = lgFreeSpot(p, 'fun', id); if (at) { d.own[id] = 1; lgDec(p).fl.push(Object.assign({ id }, at)); ch = true; } }
      if (!T.lgSeed) { T.lgSeed = 1; TOD_LG().forEach(x => { if (todIn(p, x)) T.own[x.k + ':' + x.id] = 1; }); ch = true; }
    }
    if (ch) { await saveP(); render(); }
  } finally { S.todSeed = false; }
}
const _todOpen = openProfile;
openProfile = async function (id) { S.todFree = false; window.TOD_ART = null; S.ws = null; await _todOpen(id); if (typeof wsArtLoad === 'function') wsArtLoad(S.cur); if (typeof TOD_JOB !== 'undefined') TOD_JOB.clear(); if (isTod()) { S.todSay0 = 0; S.todNextW = Date.now() + 6000; await (S.todWait = todEnsure(S.cur)); setTimeout(() => todSay('todHello'), 700); } };

/* ---------- the voice: what each button does is said out loud (the words are for grown-ups) ---------- */
function todVoice(txt, lang, keep) {
  try {
    if (!S.sound || !txt || !window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') return;
    const u = new SpeechSynthesisUtterance(txt.replace(/[^\p{L}\p{N}\s.,!?'’-]/gu, '')); u.lang = lang === 'ar' ? 'ar-SA' : 'en-US'; u.rate = .92; u.pitch = 1.25;
    const v = speechSynthesis.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith(lang === 'ar' ? 'ar' : 'en')); if (v) u.voice = v;
    if (!keep) speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { /* no voice on this phone */ }
}
function todBubble(txt) { const b = $('#todsay'); if (b) { b.innerHTML = '<b>🔊</b><span>' + esc(txt) + '</span>'; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(S.todSayT); S.todSayT = setTimeout(() => { const q = $('#todsay'); if (q) q.classList.remove('on'); }, 3800); } }
function todSay(k, o) { const txt = t(k, o); if (!txt) return; todVoice(txt, S.lang); todBubble(txt); }
const tIn = (lang, k, o) => { const L = S.lang; S.lang = lang; try { return t(k, o); } finally { S.lang = L; } };
function todSay2(k, f) {                         // the asked toy: in the app's language, then in the other one (two languages)
  const other = S.lang === 'ar' ? 'en' : 'ar', o = L => ({ x: libName(figLib(f.f), L, f.n > 1) });
  const a = t(k, o(S.lang)), b = tIn(other, k, o(other)); todVoice(a, S.lang); todVoice(b, other, true); todBubble(a);
}

/* ---------- the bar: big picture buttons instead of money and menus ---------- */
function todFace(p) { const u = window.PEOPLE && PEOPLE.ok !== false ? PEOPLE.snap(PEOPLE.keeperLook ? PEOPLE.keeperLook(p) : PEOPLE.KEEPER0, { w: 96, h: 96, frame: 'head' }) : null; return u ? '<img src="' + u + '" alt="">' : mas(p.mascot, 40); }
function todWishOf(p) { const w = p.tod && p.tod.wish; if (!w) return null; const x = todList(p).find(q => q.k === w.k && q.id === w.id); return x && !todOwn(p, x) ? x : null; }
function todJar(p, big) {
  const x = todWishOf(p); if (!x) return '<span class="tjar' + (big ? ' big' : '') + '"><i style="height:0"></i><span>💖</span></span>';
  const pc = Math.min(100, Math.round(p.tod.stars / x.price * 100));
  return '<span class="tjar' + (big ? ' big' : '') + '"><i style="height:' + pc + '%"></i><span>' + x.e + '</span></span>';
}
function todBarHtml(p) {
  const lg = S.view === 'lounge', T = todNorm(p), w = todWishOf(p), b = (act, e, c, on) => '<button class="tbtn' + (on ? ' on' : '') + '" data-act="' + act + '" style="--c:' + c + '" aria-label="' + t(act + 'L') + '">' + e + '</button>';
  return '<div class="tstar"><span class="tface">' + todFace(p) + '</span>⭐ <b id="tstarn">' + String(T.stars) + '</b>' +
    '<button class="tjarb" data-act="todWish" aria-label="' + t('todWishL') + '">' + todJar(p) + (w ? '<small>' + bdi(Math.min(T.stars, w.price) + '/' + w.price) + '</small>' : '') + '</button><span class="tday">' + (todNight() ? '🌙' : '☀️') + '</span><button class="tbookb" data-act="todBook" aria-label="' + t('todBookL') + '">📒</button></div>' +
    '<div class="tcol">' + (lg ? '' : b('todDress', '👗', '#FF7AA2')) + b('todArr', '🔀', '#8B5CF6') + b('todPaint', '🎨', '#4D9BFF', S.todPal) + b('todStore', '🛍️', '#14B8A6') + b('todWs', '🖍️', '#F59E0B') + (lg ? b('todParty', '🎂', '#EC4899', S.todPt) : '') +
    b(lg ? 'todShop' : 'todLounge', lg ? '🏪' : '🍽️', '#F97316') + '</div>' +
    '<button class="tlock" id="todlock" aria-label="' + t('todLockL') + '">🔒<i></i></button><div class="tsay" id="todsay"></div>' + (S.todMove || S.todPal ? '' : todPadHtml()) + (S.todPal ? todPalHtml(p) : '') + (S.todMove ? todBasketHtml(p) : '') +
    (lg ? todTrayHtml(p) : '<button class="tserve" id="tserve" data-act="todServe" aria-label="' + t('todServeL') + '">🛍️</button>');
}
function todPadHtml() {                         // v39: move the view (arrows), closer / further, and back to the whole room
  const a = (x, y, e, k) => '<button class="tpk" data-act="todPan" data-x="' + x + '" data-y="' + y + '" aria-label="' + t(k) + '">' + e + '</button>';
  return '<div class="tpad" id="tpad"><span></span>' + a(0, 1, '⬆️', 'panU') + '<span></span>' + a(-1, 0, '⬅️', 'panL') + '<button class="tpk" data-act="todPanR" aria-label="' + t('panR0') + '">🎯</button>' + a(1, 0, '➡️', 'panR') +
    '<button class="tpk z" data-act="camZoom" data-d="-1" aria-label="' + t('zoomOut') + '">－</button>' + a(0, -1, '⬇️', 'panD') + '<button class="tpk z" data-act="camZoom" data-d="1" aria-label="' + t('zoomIn') + '">＋</button></div>';
}
function todBar() {
  const p = S.cur; let b = $('#fullbar'); if (!b) { b = document.createElement('div'); b.id = 'fullbar'; document.body.appendChild(b); }
  ['#fmenu', '#fbell', '#fpop'].forEach(q => { const e = $(q); if (e) e.remove(); }); S.fmenu = false; S.fbell = false;
  document.body.classList.add('todv'); if (S.view === 'lounge') { document.body.classList.remove('fullv', 'portrait', 'fill3'); document.body.classList.add('lgfull'); } else { document.body.classList.add('fullv'); document.body.classList.remove('lgfull'); }
  const keep = $('#todsay') && $('#todsay').innerHTML, on = $('#todsay') && $('#todsay').classList.contains('on');
  b.innerHTML = todBarHtml(p); if (keep) { $('#todsay').innerHTML = keep; if (on) $('#todsay').classList.add('on'); }
  camBtns(false); todLockBind(); todServeSync();
  if (S.view === 'shop') fullFit();
}
const _todFull = fullBar;
fullBar = function () {
  if (isTod() && ((S.view === 'shop' && S.full) || (S.view === 'lounge' && S.lgFull && !S.lgArr))) return todBar();
  document.body.classList.remove('todv'); return _todFull.apply(this, arguments);   // other levels, Arrange, and upright
};

/* ---------- sideways only: on Android the full screen and the sideways lock come back with the next tap ---------- */
document.addEventListener('click', () => {
  if (!isTod() || !S.cur || S.todFree || !['shop', 'lounge', 'arrange'].includes(S.view)) return;
  const d = document.documentElement;
  try { if (d.requestFullscreen && !document.fullscreenElement) d.requestFullscreen({ navigationUI: 'hide' }).then(() => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* iPhone */ } }).catch(() => {}); } catch (e) { /* not allowed here */ }
}, true);

/* ---------- the grown-up lock: hold 3 seconds, then the PIN ---------- */
function todLockBind(L) {
  L = L || $('#todlock'); if (!L || L.dataset.b) return; L.dataset.b = '1';
  let tm = 0; const stop = () => { clearTimeout(tm); L.classList.remove('hold'); };
  L.addEventListener('pointerdown', e => { e.preventDefault(); L.classList.add('hold'); tm = setTimeout(() => { L.classList.remove('hold'); todUnlock(); }, 3000); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => L.addEventListener(k, stop));
  L.addEventListener('click', () => { if (!L.classList.contains('hold')) todSay('todLockSay'); });
}
function todUnlock() { sfx.pop(); askPin(() => { S.todFree = true; setTimeout(turnCard, 0); S.full = false; S.todPal = false; S.todMove = false; try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { /* ignore */ } leaveShopBox(); }); }
const _todBack = handleBack;
handleBack = function () {                                   // little ones stay in the game: the back button only closes what is open
  if (isTod() && S.cur && !$('#ov') && !$('#bye')) {
    if (S.view === 'arrange') { ACT.edDone(); return; }
    if (S.view === 'lounge' && S.lgArr) { ACT.lgArrDone(); return; }
    if (S.view === 'shop' || S.view === 'lounge') { if (S.todPal) { ACT.todPaint(); return; } if (S.todMove) { ACT.todToysDone(); return; } todSay('todLockSay'); return; }
  }
  return _todBack.apply(this, arguments);
};

/* ---------- stars: every job gives one (the fish tank two); the wish comes true when the jar is full ---------- */
async function todStar(p, n, k) {
  const T = todNorm(p); T.stars += n; if (k) todAdd(p, k);
  const el = document.createElement('div'); el.className = 'tfly'; el.textContent = '+' + n + ' ⭐'; document.body.appendChild(el); setTimeout(() => el.remove(), 1300);
  sfx.star(); const w = todWishOf(p);
  if (w && T.stars >= w.price) { T.stars -= w.price; T.own[w.k + ':' + w.id] = 1; T.wish = null; todAdd(p, 'wish'); if (!todIn(p, w)) await todPut(p, w); todConfetti(); setTimeout(() => todSay('todWishDone'), 900); }
  await saveP(); const sn = $('#tstarn'); if (sn) sn.textContent = String(T.stars); if (w) todRef();
}

/* ---------- dressing up a visitor: big pictures, colour dots, dice, done (v38: beards too; no ↶) ---------- */
const TOD_TABS = [['💇', 'hair', 'hc', 'head'], ['🎩', 'hat', 'hatc', 'head'], ['👕', 'top', 'tc', 'body'], ['👖', 'bottom', 'bc', 'full'], ['👟', 'shoe', 'shoes', 'full'], ['😊', 'eyes', 'mouth', 'head'], ['👓', 'glasses', 'extra', 'head'], ['🧔', 'beard', null, 'head']];
function todDressOpen(c) {
  if (!c || !window.PEOPLE || PEOPLE.ok === false) { todSay('todNo3d'); return; }
  S.td = { cid: c.id, look: PEOPLE.normLook(lookOf(c)), tab: 0 }; sheet(todDressHtml(), 'tod'); todSay('todDressSay');
}
const lookOf = c => (c.look && typeof c.look === 'object') ? c.look : PEOPLE.lookFor(c);
function todDressHtml() {
  const D = S.td, L = D.look, [, k, ck, fr] = TOD_TABS[D.tab], LK = PEOPLE.LOOKS;
  const big = PEOPLE.snap(L, { w: 300, h: 330, frame: 'full', ry: .3 });
  const tile = (key, v) => { if ((key === 'hat' || key === 'glasses' || key === 'extra' || key === 'beard') && v === 'none') return '<button class="ttile' + (L[key] === v ? ' sel' : '') + '" data-act="todSet" data-k="' + key + '" data-v="' + v + '">🚫</button>';
    const one = Object.assign({}, L, { [key]: v }); if (key === 'hair') one.hat = 'none';
    const u = PEOPLE.snap(one, { w: 120, h: 120, frame: key === 'extra' ? 'body' : fr, ry: key === 'extra' ? .9 : .25 });
    return '<button class="ttile' + (L[key] === v ? ' sel' : '') + '" data-act="todSet" data-k="' + key + '" data-v="' + v + '">' + (u ? '<img src="' + u + '" alt="">' : '🙂') + '</button>'; };
  const tiles = key => '<div class="tgrid">' + avList(L, key).filter(v => !(key === 'hair' && v === 'bald')).map(v => tile(key, v)).join('') + '</div>';
  const dots = key => '<div class="tdots">' + LK[key].map(c => '<button class="tdot' + (L[key] === c ? ' sel' : '') + '" style="background:' + c + '" data-act="todSet" data-k="' + key + '" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>';
  const body = k === 'eyes' ? tiles('eyes') + tiles('mouth') : k === 'glasses' ? tiles('glasses') + tiles('extra') : k === 'beard' ? tiles('beard') + dots('hc') : (k ? tiles(k) : '') + (ck ? dots(ck) : '');
  return '<div class="todw" data-k="tod"><div class="tleft"><img src="' + (big || '') + '" alt=""></div><div class="tright">' +
    sexHtml(L, 'todSex', L.age === 'kid' || L.age === 'teen') + '<div class="ttabs">' + TOD_TABS.map(([e, kk], i) => kk === 'beard' && PEOPLE.sexOf(L) === 'f' ? '' : '<button class="ttab' + (i === D.tab ? ' sel' : '') + '" data-act="todTab" data-v="' + i + '">' + e + '</button>').join('') + '</div>' +
    '<div class="tbody">' + body + '</div>' +
    '<div class="tbot"><button class="tbig" style="--c:#94A3B8" data-act="todDressX" aria-label="' + t('cancel') + '">✖️</button><button class="tbig" style="--c:#9B5DE5" data-act="todRnd" aria-label="🎲">🎲</button><button class="tbig" style="--c:#22C55E" data-act="todDone" aria-label="' + t('done') + '">✔️</button></div></div></div>';
}
function todDressPaint() { const ov = $('#ov .todw'); if (!ov) return; const sc = (ov.querySelector('.tbody') || {}).scrollTop || 0; sheet(todDressHtml(), 'tod'); const b = $('#ov .tbody'); if (b) b.scrollTop = sc; }

/* ---------- painting: tap a colour for the walls or the floor (in the shop or the lounge); painting is free ---------- */
const TOD_PAT = { stripes: 'repeating-linear-gradient(90deg,#FBCFE8 0 7px,#fff 7px 14px)', dots: 'radial-gradient(#93C5FD 3px,#EFF6FF 4px) 0 0/12px 12px', bricks: 'repeating-linear-gradient(0deg,#E7A27C 0 9px,#fff 9px 11px)', panels: 'repeating-linear-gradient(90deg,#E2C9A6 0 12px,#CFAF85 12px 14px)', tiles: 'repeating-conic-gradient(#fff 0 25%,#BAE6FD 0 50%) 0 0/14px 14px',
  wood: 'repeating-linear-gradient(90deg,#D9A066 0 10px,#C68A4E 10px 12px)', checker: 'repeating-conic-gradient(#fff 0 25%,#F59E0B 0 50%) 0 0/16px 16px', stone: 'radial-gradient(#CBD5E1 30%,#E2E8F0 31%) 0 0/14px 14px', marble: 'linear-gradient(135deg,#F8FAFC,#E2E8F0 40%,#F8FAFC 60%,#CBD5E1)' };
function todDecOf(p) { return S.view === 'lounge' ? lgDec(p) : p.room; }
/* v42: as many choices as the grown-ups have: furniture colours, the lower wall, carpets; table covers and the piano in the lounge */
const TOD_PALS = p => S.view === 'lounge' ? [['wall', '🧱'], ['floor', '🟫'], ['dado', '🧩'], ['cov', '🍽️'], ['win', '🪟']].concat(p.lg && p.lg.terr ? [['ter', '⛱️']] : [], lgDec(p).fl.some(o => o.id === 'fun_piano') ? [['pfin', '🎹']] : []) : [['wall', '🧱'], ['floor', '🟫'], ['dado', '🧩'], ['mat', '🪵'], ['rug', '🟥'], ['win', '🪟']];
const TOD_COVBG = { check: 'repeating-conic-gradient(#fff 0 25%,#F87171 0 50%) 0 0/16px 16px', stripe: 'repeating-linear-gradient(90deg,#FFF3C4 0 7px,#F59E0B 7px 12px)', lace: 'radial-gradient(#fff 3px,#E2E8F0 4px) 0 0/11px 11px', flower: 'radial-gradient(#F472B6 4px,transparent 5px) 0 0/16px 16px,#E0F2F1', party: 'radial-gradient(#7C3AED 3px,transparent 4px) 0 0/13px 13px,radial-gradient(#FFD23F 3px,transparent 4px) 6px 6px/13px 13px,#fff' };
const TOD_WINS = [['curtain', '#C1121F', '', 1], ['curtain', '#2546C9', 'star', 1], ['curtain', '#EC4899', 'dots', 0], ['roller', '#F59E0B', 'dots', 1], ['roller', '#0F9D8A', 'stripe', 1], ['slats', '#F1EEE8', '', 0]];      // v43: curtains to pick by picture
function todWinHtml(p, sw) {
  if (S.view !== 'lounge') { const f = frontOf(p); return sw('glass', '0', '#F6E9D6', !f.on, '🧱') + sw('glass', '1', '#BDE6FF', f.on, '🪟'); }
  const w = winOf(p); return sw('glass', '0', '#F6E9D6', !w.on, '🧱') + sw('glass', '1', '#BDE6FF', w.on && !w.k, '🪟') + TOD_WINS.map(([k, c, q, o], i) => sw('curt', String(i), '#BDE6FF', w.on && w.k === k && w.c === c && w.pat === q, curPic(k, c))).join('');
}
function todPalHtml(p) {
  const r = todDecOf(p), P = TOD_PALS(p), k0 = P.some(q => q[0] === S.todPalK) ? S.todPalK : 'wall', sw = (k, v, bg, sel, inn) => '<button class="tsw' + (sel ? ' sel' : '') + '" style="background:' + bg + '" data-act="todPick" data-k="' + k + '" data-v="' + v + '">' + (inn || '') + '</button>', none = (k, sel) => sw(k, '', '#fff', sel, '🚫');
  const body = k0 === 'wall' ? ROOM_PAINT.map(c => sw('paint', c, c, !r.th && r.wc === c && (!r.wall || r.wall === 'paint'))).join('') + ROOM_WALLS.filter(x => x[0] !== 'paint').map(([id]) => sw('wall', id, TOD_PAT[id] || '#eee', !r.th && r.wall === id)).join('')
    : k0 === 'floor' ? ROOM_FLOORS.map(([id]) => sw('floor', id, TOD_PAT[id] || '#eee', !r.th && r.floor === id)).join('')
    : k0 === 'dado' ? none('dado', !r.dado) + DADOS.map(([id]) => sw('dado', id, '#fff', r.dado === id, dadoSw(id))).join('')
    : k0 === 'mat' ? WOODS.filter(w => w[1]).map(([id, c1, c2]) => sw('mat', id, 'linear-gradient(135deg,' + c1 + ' 50%,' + c2 + ' 50%)', (r.wood || 'oak') === id)).join('')
    : k0 === 'rug' ? none('rug', !r.rug) + ROOM_RUGS.map(c => sw('rug', c, c, r.rug === c)).join('') + '<i class="tpsep"></i>' + RUGK.map(k => sw('rugk', k[0], '#fff', !!r.rug && (r.rugk || 'oval') === k[0], rugSw(k, r.rug || ROOM_RUGS[0]))).join('')
    : k0 === 'win' ? todWinHtml(p, sw)
    : k0 === 'ter' ? LG_TER.map(k => sw('ter', k, '#BDE6FF', r.ter === k, terPic(k))).join('')
    : k0 === 'cov' ? LG_CLOTH.map(c => sw('cloth', c, c, r.cloth === c)).join('') + '<i class="tpsep"></i>' + none('cov', !r.cov.some(Boolean)) + LG_COV.filter(c => c[0]).map(([id]) => sw('cov', id, TOD_COVBG[id] || '#eee', r.cov[0] === id)).join('')
    : LG_PFIN.map(([id, c]) => sw('pfin', id, c, r.pfin === id)).join('');
  return '<div class="tpal">' + P.map(([k, e]) => '<button class="ttab' + (k === k0 ? ' sel' : '') + '" data-act="todPalK" data-v="' + k + '" aria-label="' + t('todPal_' + k) + '">' + e + '</button>').join('') + '<i class="tpsep"></i>' + body + '<button class="ttab tpx" data-act="todPaint">✔️</button></div>';
}

/* ---------- the star store: pets, pet houses, the playground, plants, wall things, rugs, the aquarium, the piano... ---------- */
const todPrice = usd => Math.max(3, Math.min(30, Math.round(usd / 2.5)));
const TOD_SHOP = () => DECOR.filter(d => !d.season || (typeof seasonOn === 'function' && seasonOn(d.season)) || (S.cur && (S.cur.owned || []).includes(d.id))).map(d => ({ id: d.id, e: d.e, k: 'd', tab: ['pet', 'cage', 'aqua'].includes(d.slot) ? 'pets' : d.slot === 'plant' ? 'plants' : d.slot === 'counter' ? 'things' : 'wall', price: todPrice(d.p) }))
  .concat(FURN.map(f => ({ id: f[0], e: f[1], k: 'f', tab: FURN_PET.includes(f[0]) ? 'pets' : 'furn', price: todPrice(f[2]) })),
    ROOM_ITEMS.filter(x => !SIGN_K(x[0])).map(x => ({ id: x[0], e: x[1], k: 'i', tab: 'wall', price: todPrice(x[2] * 1.5) })), [{ id: 'rug', e: '🟥', k: 'r', tab: 'things', price: 4 }]);
const TOD_LG = () => LG_FUN.map(f => ({ id: f[0], e: f[1], k: 'l', tab: 'fun', price: todPrice(f[2]) })).concat(DECOR.filter(d => d.slot === 'plant' && !d.season).map(d => ({ id: d.id, e: d.e, k: 'l', tab: 'plants', price: todPrice(d.p) })), ROOM_ITEMS.filter(x => !SIGN_K(x[0])).map(x => ({ id: x[0], e: x[1], k: 'l', tab: 'wall', price: todPrice(x[2] * 1.5) })));
const todList = p => S.view === 'lounge' ? TOD_LG() : TOD_SHOP();
const TOD_TABS_SHOP = [['pets', '🐾'], ['furn', '🗄️'], ['plants', '🪴'], ['wall', '🖼️'], ['things', '🎁']], TOD_TABS_LG = [['fun', '🎠'], ['plants', '🪴'], ['wall', '🖼️']];
const todOwn = (p, x) => !!(p.tod && p.tod.own && p.tod.own[x.k + ':' + x.id]);
function todIn(p, x) {
  if (x.k === 'd') { const d = DECOR.find(q => q.id === x.id); return !!d && (p.eq[d.slot] === x.id || (p.eq2 || {})[d.slot] === x.id); }
  if (x.k === 'f') return ((p.room.furn || {})[x.id]) === true;
  if (x.k === 'i') return (p.room.items || []).includes(x.id);
  if (x.k === 'r') return !!p.room.rug;
  const d = lgDec(p); return d.fl.concat(d.wl).some(o => o.id === x.id);
}
function todStoreHtml(p) {
  const tabs = S.view === 'lounge' ? TOD_TABS_LG : TOD_TABS_SHOP, tab = tabs.some(q => q[0] === S.todTab) ? S.todTab : tabs[0][0], T = todNorm(p), w = todWishOf(p);
  const tile = x => { const own = todOwn(p, x), inn = own && todIn(p, x), ok = own || T.stars >= x.price, key = x.k + ':' + x.id, buy = S.todBuy === key && !own;
    return '<button class="ttile tst' + (own ? ' own' : '') + (inn ? ' sel' : '') + (ok ? '' : ' dear') + (w && w.id === x.id && w.k === x.k ? ' wish' : '') + '" data-act="todPick2" data-id="' + x.id + '" data-k="' + x.k + '" aria-label="' + esc(x.id) + '">' + x.e +
      (own ? '<b class="tin">' + (inn ? '✔' : '📦') + '</b>' : '<b class="tpr">⭐ ' + x.price + '</b>') + (w && w.id === x.id && w.k === x.k ? '<i class="twh">💖</i>' : '') + (buy ? '<span class="tok" data-act="todBuy" data-id="' + x.id + '" data-k="' + x.k + '">✔️</span>' : '') + '</button>'; };
  return '<div class="todalb todbox" data-k="todstore"><div class="tsttabs">' + tabs.map(([k, e]) => '<button class="ttab' + (k === tab ? ' sel' : '') + '" data-act="todTabS" data-v="' + k + '">' + e + '</button>').join('') + '</div>' +
    '<div class="tstmain"><div class="tsthead"><span class="tchip">⭐ ' + T.stars + '</span><button class="tchip tjarb" data-act="todWish">' + todJar(p) + (w ? ' ' + bdi(Math.min(T.stars, w.price) + '/' + w.price) : '') + '</button></div>' +
    '<div class="tgrid tboxg">' + todList(p).filter(x => x.tab === tab).map(tile).join('') + '</div></div>' +
    '<button class="tbig tclose" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button></div>';
}
async function todPut(p, x) {                    // put it in, or take it out; returns false when there is no room for it
  const r = p.room;
  if (x.k === 'd') { const d = DECOR.find(q => q.id === x.id); if (!d) return false; if (!p.owned.includes(d.id)) p.owned.push(d.id);
    if (todIn(p, x)) decorOff(p, d); else if (placeDecor(p, d) !== true) return false; await saveP(); return true; }
  if (x.k === 'f') { r.furn = r.furn || {};
    if (r.furn[x.id] === true) r.furn[x.id] = false;
    else { if (!fitsWith(p, () => { r.furn = Object.assign({}, r.furn, { [x.id]: true }); })) return false; r.furn[x.id] = true; const lo = layOf(p); if (lo.lay[x.id]) r.lay = Object.assign({}, r.lay || {}, { [x.id]: lo.lay[x.id] }); }
    { const L = normStock(); if (L.length) await saveStock(L, true); }          // v42: the toys go with their shelf and come back with it
    await saveP(); return true; }
  if (x.k === 'i') { r.items = r.items || [];
    if (r.items.includes(x.id)) r.items = r.items.filter(q => q !== x.id);
    else { if (wallFull(p) || !fitsWith(p, () => { r.items = r.items.concat(x.id); })) return false; r.items = r.items.concat(x.id); }
    await saveP(); return true; }
  if (x.k === 'r') { r.own = r.own || []; if (!r.own.includes('rug')) r.own.push('rug'); r.rug = r.rug ? '' : ROOM_RUGS[Math.floor(Math.random() * ROOM_RUGS.length)]; await saveP(); return true; }
  const th = lgThing(x.id); if (!th) return false;
  let d = lgDec(p), arr = th.kind === 'f' ? d.fl : d.wl, i = arr.findIndex(o => o.id === x.id);
  if (i >= 0) arr.splice(i, 1);
  else { const at = lgFreeSpot(p, th.fun ? 'fun' : th.kind, x.id); if (!at) return false;
    d = lgDec(p); arr = th.kind === 'f' ? d.fl : d.wl;                 // v38: lgFreeSpot reads the lounge again and makes new lists: add to the new one (v37 added to the old one: nothing came)
    d.own[x.id] = Math.max(1, d.own[x.id] | 0); arr.push(Object.assign({ id: x.id }, at)); }
  await lgSave(); return true;
}

/* ---------- the wish jar ---------- */
function todWishHtml(p) {
  const T = todNorm(p), w = todWishOf(p);
  if (!w) return '<div class="todalb twish" data-k="todwish"><div class="tempty">💖<br>🛍️ <span class="flip">➜</span> 💖</div><button class="tbig tclose" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button></div>';
  const n = Math.min(T.stars, w.price), dots = Array.from({ length: w.price }, (_, i) => '<i class="' + (i < n ? 'on' : '') + '">' + (i < n ? '⭐' : '') + '</i>').join('');
  return '<div class="todalb twish" data-k="todwish"><div class="twjar">' + todJar(p, true) + '</div><div class="twr"><div class="twtop"><span class="twpic">' + w.e + '</span><b>' + bdi(n + '/' + w.price) + ' ⭐</b></div><div class="twdots">' + dots + '</div>' +
    '<div class="tbot"><button class="tbig" style="--c:#FF7AA2" data-act="todStore" aria-label="' + t('todWishL') + '">💖 🔁</button><button class="tbig" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button></div></div></div>';
}

/* ---------- the sticker book: a sticker for every pet, thing, friend dressed up, wish and job; the photos too ---------- */
const TOD_JOBS = [['traced', '✏️', [1, 10, 30]], ['drawn', '🖍️', [1, 5]], ['solved', '🧩', [1, 10]], ['served', '🛍️', [1, 10, 30]], ['fed', '🥣', [1, 10]], ['washed', '🧼', [1, 10]], ['wiped', '🐾', [1, 10]], ['tank', '🐠', [1, 5]], ['diner', '🍽️', [1, 10]], ['table', '🧽', [1, 10]], ['piano', '🎹', [1, 10]], ['party', '🎂', [1, 5]], ['wish', '💖', [1, 3]]];
function todBookHtml(p) {
  const T = todNorm(p), pg = S.todPg || 'pets', A = T.album || [];
  const st = (e, has, i) => '<span class="tstk' + (has ? '' : ' no') + '" style="--r:' + (((i * 37) % 15) - 7) + 'deg"><span>' + e + '</span></span>';
  let body = '';
  if (pg === 'pets' || pg === 'things') { const L = TOD_SHOP().concat(TOD_LG().filter(x => x.tab === 'fun')).filter(x => (pg === 'pets') === (x.tab === 'pets' || x.tab === 'fun')); body = L.map((x, i) => st(x.e, todOwn(p, x), i)).join(''); }
  else if (pg === 'friends') { body = S.customers.map((c, i) => { const has = A.some(a => a.cid === c.id), u = window.PEOPLE && PEOPLE.ok !== false ? PEOPLE.face(c) : null; return '<span class="tstk' + (has ? '' : ' no') + '" style="--r:' + (((i * 37) % 15) - 7) + 'deg"><span>' + (u ? '<img src="' + u + '" alt="">' : '🙂') + '</span></span>'; }).join(''); }
  else if (pg === 'art') { const L = (T.art || []).slice().reverse(); body = L.length ? '<div class="tpols">' + L.map((a, i) => '<button class="tpol wsart2' + (T.hang === a.id ? ' sel' : '') + '" style="--r:' + ([-4, 3, -2, 5, 2, -5][i % 6]) + 'deg" data-act="wsHangB" data-id="' + a.id + '"><img src="' + a.url + '" alt="">' + (T.hang === a.id ? '<span>🖼️</span>' : '') + '</button>').join('') + '</div>' : '<div class="tempty">🖍️ ➜ 🖼️</div>'; }
  else if (pg === 'jobs') { let i = 0; body = TOD_JOBS.map(([k, e, steps]) => steps.map(n => st(e + (n > 1 ? '<sub>' + n + '</sub>' : ''), todCount(p, k) >= n, i++)).join('')).join(''); }
  else body = A.length ? '<div class="tpols">' + A.slice().reverse().map((a, i) => { const u = PEOPLE.snap(a.look, { w: 220, h: 220, frame: 'full', ry: .25, bg: ['#DBEAFE', '#FCE7F3', '#DCFCE7', '#FEF3C7', '#EDE9FE', '#FFE4E6'][a.bg % 6] });
    return '<button class="tpol" style="--r:' + ([-4, 3, -2, 5, 2, -5][i % 6]) + 'deg" data-act="todStk" data-id="' + a.id + '"><img src="' + (u || '') + '" alt=""><span>' + (TOD_STK[a.st] || '⭐') + '</span></button>'; }).join('') + '</div>' : '<div class="tempty">📷<br>👗 <span class="flip">➜</span> ⭐</div>';
  const tabs = [['pets', '🐾'], ['things', '🎁'], ['friends', '👫'], ['jobs', '🌟'], ['photos', '📷'], ['art', '🖼️']];
  return '<div class="todalb todbook" data-k="todbook"><div class="tsttabs">' + tabs.map(([k, e]) => '<button class="ttab' + (k === pg ? ' sel' : '') + '" data-act="todPg" data-v="' + k + '">' + e + '</button>').join('') + '</div>' +
    '<div class="tbookp' + (pg === 'photos' || pg === 'art' ? ' ph' : '') + '">' + body + '</div><button class="tbig tclose" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button></div>';
}

/* ---------- care: hungry pets (🥣), muddy pets (🧼, rub 3 times), paw prints on the floor, the green fish tank (rub 3 times) ---------- */
const todPetsOut = p => [p.eq.pet, (p.eq2 || {}).pet].filter(Boolean);
function todCare(p, id) { const T = todNorm(p); return T.care[id] = Object.assign({ fed: 0, wash: Date.now() }, T.care[id]); }
const todHungry = (p, id) => !todNight() && Date.now() - todCare(p, id).fed > TOD_HUNGRY;
const todMuddy = (p, id) => !todNight() && !todHungry(p, id) && Date.now() - todCare(p, id).wash > TOD_MUD;
const todAquaDirty = p => !!p.eq.aqua && Date.now() - ((p.tod && p.tod.aq) || 0) > TOD_TANK;
function todMood(p, id) {
  if (id === 'pet_fish') return todAquaDirty(p) ? '<i class="pmood tmood">🧽</i>' : '';
  if (id === 'pet_parrot') return '';
  if (todNight()) return '<i class="pmood tmood">💤</i>';
  return todHungry(p, id) ? '<i class="pmood tmood">🥣</i>' : todMuddy(p, id) ? '<i class="pmood tmood">🧼</i><i class="tmud"></i>' : '';
}
const todCareSig = p => todPetsOut(p).map(id => id + (todHungry(p, id) ? 'h' : todMuddy(p, id) ? 'm' : '')).join() + '|' + todAquaDirty(p) + '|' + todNight() + '|' + (p.tod.spots || []).length;
function todSpotTick(p) {                         // a pet on the floor leaves paw prints now and then (up to 3)
  const T = todNorm(p); if (!todPetsOut(p).length || todNight() || T.spots.length >= 3 || !(window.ROOM3D && ROOM3D.on && ROOM3D.freeSpots)) return false;
  if (!T.spotT) { T.spotT = Date.now() - TOD_SPOT + 60000; return false; }
  if (Date.now() - T.spotT < TOD_SPOT) return false;
  T.spotT = Date.now(); const s = ROOM3D.freeSpots(3, Date.now() & 0xffff).filter(q => T.spots.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > 1));
  if (!s.length) return false; T.spots.push(s[0]); return true;
}
window.todBind = (roomEl, A) => {                 // called by room3d.js when the tap areas are placed: the paw prints get theirs
  roomEl.querySelectorAll('.tspot').forEach(e => e.remove());
  if (!isTod() || S.view !== 'shop' || ROOM.edit) return;
  (S.cur.tod.spots || []).forEach(([x, z], i) => { const b = document.createElement('button'); b.className = 'tspot'; b.dataset.act = 'todWipe'; b.dataset.i = i; b.setAttribute('aria-label', '🐾'); b.innerHTML = '<i>🐾</i><i>🐾</i>'; roomEl.appendChild(b); A(b, x, z, .35, .12); });
};
function todRubFx(el, e) { if (!el) return; const r = el.getBoundingClientRect(), f = document.createElement('i'); f.className = 'trub'; f.textContent = e; f.style.left = (r.left + r.width / 2 + (Math.random() - .5) * r.width * .6) + 'px'; f.style.top = (r.top + r.height * .4) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 800); }
function todRub(key, el, e) { const R = S.todRub && S.todRub.k === key ? S.todRub : (S.todRub = { k: key, n: 0 }); R.n++; todRubFx(el, e); sfx.bubble(); if (R.n >= TOD_RUB) { S.todRub = null; return true; } return false; }

/* ---------- visitors: one shows a picture of a toy; the child taps that toy on the shelf, then Serve at the cashier ---------- */
const TOD_HOLD1 = .3, TOD_HOLD2 = .64, TOD_GAP = [25000, 15000], TOD_LGAP = [30000, 20000];   // v38.1: the next visitor 25-40 s after one leaves; the next diners 30-50 s
const todFigPic = f => { const u = window.ROOM3D && ROOM3D.figSnap ? ROOM3D.figSnap(f) : null; return u ? '<img class="tfig" src="' + u + '" alt="">' : '🧸'; };
function todShown() { try { const L = shelves(); return Object.keys(L).filter(k => k !== 's' && Array.isArray(L[k])).reduce((a, k) => a.concat(L[k]), []).filter(x => x.fig != null); } catch (e) { return []; } }
const _todSpawn = spawnWalker;
spawnWalker = function () {
  const p = S.cur; if (!isTod(p)) return _todSpawn.apply(this, arguments);
  if (ROOM.walkers.length >= 1 || Date.now() < (S.todNextW || 0)) return;   // v38.1: one visitor at a time, with a calm gap between them
  const n0 = ROOM.walkers.length; _todSpawn.apply(this, arguments); if (ROOM.walkers.length === n0) return;
  const w = ROOM.walkers[ROOM.walkers.length - 1], shown = todShown();
  if (!(window.ROOM3D && ROOM3D.on) || !shown.length) return;                 // the classic room: visitors only walk by
  const n = todCount(p, 'served') >= 15 && todTwins(shown).length && Math.random() < .5 ? 2 : 1, f = todPickWish(shown, n);
  w.tod = { f, n, got: 0, st: 'in', pic: todFigPic(f) }; todWant(w);
  w.dur = 12000; doorOpen(true);
};
const todKind = x => x.fig % LIB_TOD.length, todTwins = L => L.filter(x => L.some(y => y !== x && todKind(y) === todKind(x)));
const todReach = x => { const e = gdVis('.rprod[data-id="' + x.id + '"]'); return !!e && gdFree(e); };                 // the child can tap it now: on the screen, nothing in front
function todPickWish(shown, n) {                 // v47: nearly every toy is there only once, so visitors ask for one within reach
  const all = n > 1 ? todTwins(shown) : shown, near = all.filter(todReach), L = near.length ? near : all;
  return todKind(L[Math.floor(Math.random() * L.length)]);
}
function todWant(w) { const T = w.tod; w.want = Array.from({ length: T.n }, (_, i) => i < T.got ? T.pic.replace('class="tfig"', 'class="tfig got"') : T.pic).join(''); }
function todWalkerEl(w) { return document.querySelector('.walker[data-id="' + w.c.id + '"]'); }
function todRewish(w) {                          // they stand in front of the very toy they want: they ask for another one
  const T = w.tod, shown = todShown(); if (T.got || shown.some(x => todKind(x) === T.f && todReach(x)) || !shown.some(todReach)) return;
  const f = todPickWish(shown, T.n); if (!shown.some(x => todKind(x) === f && todReach(x))) return;
  T.f = f; T.pic = todFigPic(f); todWant(w); const el = todWalkerEl(w), q = el && el.querySelector('.bub'); if (q) q.innerHTML = w.want;
}
function todTick() {
  const p = S.cur; if (!isTod(p) || S.view !== 'shop') { clearInterval(S.todT); S.todT = 0; return; }
  const now = performance.now(); let serve = false;
  for (const w of ROOM.walkers.slice()) {
    if (!w.tod) continue; const T = w.tod, k = (now - w.t0) / w.dur;
    const hold = T.st === 'got' || T.st === 'fetch' ? TOD_HOLD2 : T.st === 'paid' ? 2 : TOD_HOLD1;
    if (k >= hold) w.t0 = now - hold * w.dur;                                  // they wait there until the child does their part
    if (T.st === 'in' && k >= .27) { T.st = 'shelf'; todRewish(w); if (!S.todAsk || now - S.todAsk > 2500) { S.todAsk = now; todSay2('todWant', T); } }
    if (T.st === 'got' && k >= TOD_HOLD2 - .01) serve = true;
    if (T.st === 'paid' && k >= .9 && !T.door) { T.door = 1; doorOpen(false); }
    if (k >= 1) { const el = todWalkerEl(w); if (el) el.remove(); ROOM.walkers = ROOM.walkers.filter(q => q !== w); S.todNextW = Date.now() + TOD_GAP[0] + Math.random() * TOD_GAP[1]; }
  }
  S.todServe = serve; todServeSync(); todHelpTick(p, now);
  if (now - (S.todCareT || 0) > 2000) { S.todCareT = now; const sp = todSpotTick(p), sig = todCareSig(p); if (sp || (S.todSig && S.todSig !== sig && !$('#ov'))) { S.todSig = sig; if (sp) saveP(); render(); } else S.todSig = sig; }
}
function todServeSync() { const b = $('#tserve'); if (b) b.classList.toggle('on', !!S.todServe && S.view === 'shop'); }
function todFigTap(p, x) {                       // a toy on the shelf was tapped: is it the one a visitor asked for?
  const w = ROOM.walkers.find(q => q.tod && (q.tod.st === 'in' || q.tod.st === 'shelf'));
  const el = document.querySelector('.rprod[data-id="' + x.id + '"]'); if (el) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
  if (!w) { sfx.pop(); return; }
  if (x.fig % LIB_TOD.length !== w.tod.f) { sfx.tick(); todSay2('todNotThis', w.tod); return; }
  w.tod.got++; todWant(w); sfx.pop(); todRubFx(el, '✨');
  const b = todWalkerEl(w); if (b) { const q = b.querySelector('.bub'); if (q) { const imgs = q.querySelectorAll('.tfig'); if (imgs[w.tod.got - 1]) imgs[w.tod.got - 1].classList.add('got'); } }
  if (w.tod.got >= w.tod.n) todFetch(p, w, x);                                  // v47: the helper brings it (todhelp.js)
}

/* ---------- the lounge for a little one: easy diners show food pictures; tap the food on the tray; wipe the table after ---------- */
function todTrayHtml(p) {
  const g = p.lg, want = g && g.tables.some(x => x && x.tod && x.st === 'wait' && !x.brg);
  return '<div class="ttray' + (want ? ' on' : '') + '" id="ttray">' + TOD_FOOD.map(([id, e]) => '<button data-act="todFood" data-v="' + id + '" aria-label="' + t('lgd_' + id) + '">' + e + '</button>').join('') + '</div>';
}
function todLgTick() {
  const p = S.cur; if (!isTod(p) || S.view !== 'lounge') { clearInterval(S.todLgT); S.todLgT = 0; return; }
  if (document.hidden || S.lgArr || $('#ov')) return;
  const g = p.lg, T = todNorm(p), now = Date.now(); let ch = false;
  g.tables.forEach((x, i) => {
    if (!x) return; if (!x.tod) { g.tables[i] = null; ch = true; return; }
    if (x.st === 'in' && now - x.ts > 6000) { x.st = 'wait'; ch = true; if (!S.todAskL || now - S.todAskL > 4000) { S.todAskL = now; todSay('todHungryL'); } }
    else if (x.st === 'eat' && now - x.ts > 16000) { x.st = 'out'; x.ts = now; T.dirty[i] = 1; ch = true; }
    else if (x.st === 'out' && now - x.ts > 5000) { g.tables[i] = null; ch = true; }
  });
  const busy = g.tables.filter(Boolean).length, off = lgOffs(p), free = g.tables.map((x, i) => !x && !T.dirty[i] && !off[i] && !(S.todPt && S.todPt.tabs.includes(i)) ? i : -1).filter(i => i >= 0);
  if (!S.todLgNx) S.todLgNx = now + 5000;                                  // the first diners come soon after the child arrives
  if (free.length && busy < 2 && now > S.todLgNx) {
    S.todLgNx = now + TOD_LGAP[0] + Math.random() * TOD_LGAP[1];
    const kinds = ['friends', 'family', 'couple', 'grand', 'student'], kind = kinds[Math.floor(Math.random() * kinds.length)], K = LG_KINDS[kind], n = K.n[0] + Math.floor(Math.random() * (K.n[1] - K.n[0] + 1));
    const two = todCount(p, 'diner') >= 6 && Math.random() < .5, f1 = TOD_FOOD[Math.floor(Math.random() * TOD_FOOD.length)][0], f2 = TOD_FOOD.filter(q => q[0] !== f1)[Math.floor(Math.random() * (TOD_FOOD.length - 1))][0];
    const want = two ? [f1, f2] : [f1];
    g.tables[free[Math.floor(Math.random() * free.length)]] = { id: uid(), tod: 1, kind, n, st: 'in', ts: now, t0: g.t | 0, want, made: want.map(() => false), pat: 1e9 }; ch = true;
    if (!S.lgQuiet) sfx.door();
  }
  if (ch) { lgRefresh(); todTrayOn(p); saveP(); }
  todLgHelpTick(p, now);
}
const _todTabs = lgTablesHtml;
lgTablesHtml = function (p) {
  if (!isTod(p)) return _todTabs.apply(this, arguments);
  const g = p.lg, T = todNorm(p), off = lgOffs(p);
  return '<div class="lgtabs' + (G3D ? '' : ' lg2d') + (g.tables.length > 4 ? ' t6' : '') + '">' + g.tables.map((x, i) => {
    if (off[i] && !x) return '<button class="lgtab lgoff" data-act="lgTable" data-t="' + i + '" hidden></button>';
    const b = T.dirty[i] && !x ? '🧽' : !x ? '' : x.st === 'wait' ? x.brg ? '🏃' : x.want.map((d, j) => x.made[j] ? '' : (TOD_FOOD.find(q => q[0] === d) || [0, '🍽️'])[1]).join('') : x.st === 'eat' ? '😋' : x.st === 'out' ? '👋' : '';
    return '<button class="lgtab' + (x ? ' busy st-' + x.st : '') + (T.dirty[i] && !x ? ' tdirty' : '') + '" data-act="lgTable" data-t="' + i + '" aria-label="' + t('lgTable', { n: i + 1 }) + '">' + (G3D ? '' : '<i class="lgt2">🪑' + (x ? LG_KINDS[x.kind].e : '') + '🪑</i>') +
      (b ? '<b class="lgbub tbub">' + b + '</b>' : '') + '</button>';
  }).join('') + (G3D ? lgFunBtns(p) : '') + '</div>';
};
const _todLgArrHtml = lgArrHtml;
lgArrHtml = function () {                          // v38: Arrange for little hands: pictures only
  if (!isTod()) return _todLgArrHtml.apply(this, arguments);
  return '<div class="lgtag" id="lgtag" hidden></div><div class="lgarrbar tarr"><button class="btn" data-act="lgArrUndo" id="lgundo" disabled hidden>↶</button><button class="btn" data-act="lgArrTurn" id="lgturn" disabled aria-label="' + t('arrTurn') + '">🔄</button><button class="btn" data-act="lgArrAway" id="lgaway" disabled aria-label="' + t('arrAway') + '">📦</button>' +
    (G3D ? '<button class="btn" data-act="lgArrShop" aria-label="' + t('arrShop') + '">🏪</button>' : '') + '<button class="btn gold" data-act="lgArrDone" aria-label="' + t('done') + '">✔️</button></div>';
};

/* ---------- Arrange for little hands: the shop's Arrange screen with pictures only, and a 🧸 button for the toys ---------- */
const _todArrV = VIEWS.arrange;
VIEWS.arrange = function () {
  const h = _todArrV.apply(this, arguments); if (!isTod()) return h;
  return h.replace('<button class="go" data-act="edDone">', '<button class="ttoyb" data-act="todToys" aria-label="' + t('todToysL') + '"><i>🧸</i></button><button class="go" data-act="edDone">');
};
/* the toys: tap one, then another: they change places; with one chosen, 📦 puts it in the basket; tap one in the basket to put it back */
function todBasketHtml(p) {
  const L = shelves(), st = (L.s || []).filter(x => x.fig != null);
  return '<div class="tbask"><button class="ttab tbaway' + (S.todSel ? '' : ' off') + '" data-act="todAway" aria-label="' + t('arrAway') + '">📦</button><div class="tbrow">' +
    (st.length ? st.map(x => '<button class="tbfig" data-act="todBack" data-id="' + x.id + '">' + todFigPic(x.fig) + '</button>').join('') : '<span class="tbempty">🧺</span>') + '</div><button class="ttab tbdone" data-act="todToysDone" aria-label="' + t('done') + '">✔️</button></div>';
}

/* ---------- taps ---------- */
const _todProd = ACT.prod, _todShopAs = ACT.shopAs, _todPet = ACT.petTap, _todAqua = ACT.aquaTap, _todLgTable = ACT.lgTable;
Object.assign(ACT, {
  prod(d) {
    if (!isTod()) return _todProd.call(ACT, d);
    const x = S.products.find(q => q.id === d.id); if (!x) return;
    if (!S.todMove) return todFigTap(S.cur, x);
    if (!S.todSel) { S.todSel = d.id; sfx.tick(); todSay('todToySel'); todMark(); todRef(); return; }
    if (S.todSel === d.id) { S.todSel = null; todMark(); todRef(); return; }
    todSwap(S.todSel, d.id);
  },
  shopAs(d) {
    if (!isTod()) return _todShopAs.call(ACT, d);
    todDressOpen(S.customers.find(c => c.id === d.id));
  },
  async petTap(d, el) {
    if (!isTod()) return _todPet.call(ACT, d, el);
    if (ROOM.edit) return; const p = S.cur, id = d.k === 'pet2' ? (p.eq2 || {}).pet : p.eq.pet; if (!id) return;
    if (todNight()) { sfx.pet(id); todSay('todSleep'); return; }
    if (todHungry(p, id)) { todCare(p, id).fed = Date.now(); todRubFx(el, '🥣'); sfx.pet(id); await todStar(p, 1, 'fed'); todSay('todYum'); render(); return; }
    if (todMuddy(p, id)) { if (todRub('pet:' + id, el, '🫧')) { todCare(p, id).wash = Date.now(); await todStar(p, 1, 'washed'); todSay('todClean'); render(); } return; }
    petTapFx(el); sfx.pet(id);
  },
  async aquaTap(d, el) {
    if (!isTod()) return _todAqua.call(ACT, d, el);
    if (ROOM.edit) return; const p = S.cur;
    if (todAquaDirty(p)) { if (todRub('aqua', el, '🫧')) { todSelf('aqua'); await todTankDone(p); } else todTankSend(p); return; }
    fishFx(el); sfx.bubble();
  },
  async todWipe(d, el) {
    const p = S.cur, T = todNorm(p), i = +d.i; if (!T.spots[i]) return;
    const k = T.spots[i].join(); if (!todRub('spot:' + k, el, '✨')) { todSpotSend(p, T.spots[i]); return; }
    todSelf('spot:' + k); await todSpotDone(p, k);
  },
  async todServe() {
    const p = S.cur, now = performance.now(), w = ROOM.walkers.find(q => q.tod && q.tod.st === 'got' && (now - q.t0) / q.dur >= TOD_HOLD2 - .01); if (!w) return;
    w.tod.st = 'paid'; sfx.beep(); sfx.coin();
    const el = todWalkerEl(w); if (el) { const q = el.querySelector('.bub'); if (q) q.innerHTML = '🛍️'; }
    S.todServe = false; todServeSync(); await todStar(p, 1, 'served'); todSay('todThanks');
  },
  async todFood(d) {
    const p = S.cur, g = p.lg, i = g.tables.findIndex(x => x && x.tod && x.st === 'wait' && x.want.some((f, j) => f === d.v && !x.made[j]));
    if (i < 0) { sfx.tick(); todSay('todNotFood'); return; }
    const x = g.tables[i], j = x.want.findIndex((f, k) => f === d.v && !x.made[k]); x.made[j] = true; sfx.pop();
    if (x.made.every(Boolean)) todBring(p, i, x, d.v);                                                   // v47: the waiter carries it
    lgRefresh(); todTrayOn(p); saveP();
  },
  async lgTable(d, el) {
    if (!isTod()) return _todLgTable.call(ACT, d, el);
    const p = S.cur, T = todNorm(p), i = +d.t, x = p.lg.tables[i];
    if (!x && T.dirty[i]) { if (todRub('table:' + i, el, '✨')) { todSelf('table:' + i, true); await todTableDone(p, i); } else todTableSend(p, i); return; }
    if (x && x.st === 'wait') { if (!x.brg) todSay('todTrayHint'); return; }
    sfx.tick();
  },
  todDress() { const w = ROOM.walkers.find(x => S.customers.includes(x.c)) || null; S.todPal = false; S.todMove = false; todDressOpen(w ? w.c : S.customers[Math.floor(Math.random() * S.customers.length)]); },
  todTab(d) { S.td.tab = +d.v; sfx.tick(); todDressPaint(); },
  todSet(d) { const D = S.td; if (!D || !PEOPLE.LOOKS[d.k]) return; D.look = PEOPLE.normLook(Object.assign({}, D.look, { [d.k]: d.v })); sfx.pop(); todDressPaint(); },
  todSex(d) { const D = S.td; if (!D || !['m', 'f'].includes(d.v)) return; D.look = PEOPLE.asSex(D.look, d.v); if (d.v === 'f' && TOD_TABS[D.tab][1] === 'beard') D.tab = 0; sfx.pop(); todDressPaint(); },      // v49
  todRnd() { const D = S.td; const s = PEOPLE.sexOf(D.look), kid = ['kid', 'teen'].includes(D.look.age); D.look = Object.assign(PEOPLE.personLook(Math.floor(Math.random() * 1e9), s), { age: D.look.age }); if (kid) D.look.beard = 'none'; sfx.whoosh(); todDressPaint(); },
  todDressX() { S.td = null; closeSheet(); },
  async todDone() {
    const D = S.td, p = S.cur, c = D && S.customers.find(x => x.id === D.cid); if (!c) { closeSheet(); return; }
    c.look = D.look; await DB.put('customers', c);
    const T = todNorm(p); T.album = T.album.concat([{ id: uid(), cid: c.id, look: D.look, st: (T.stars + 1) % TOD_STK.length, bg: (T.stars + 1) % 6, ts: Date.now() }]).slice(-TOD_ALBUM);
    S.td = null; closeSheet();
    if (window.ROOM3D && ROOM3D.relook) ROOM3D.relook(c.id);
    todConfetti(); await todStar(p, 1, 'dressed'); todSay('todDoneSay'); todRef();
  },
  todPaint() { S.todPal = !S.todPal; S.todMove = false; S.todSel = null; sfx.tick(); todRef(); todMark(); if (S.todPal) todSay('todPaintSay'); },
  todPalK(d) { S.todPalK = d.v; sfx.tick(); todRef(); },
  async todPick(d) {
    const p = S.cur, r = todDecOf(p);
    if ((['paint', 'wall', 'floor', 'dado'].includes(d.k) || (d.k === 'glass' && d.v === '1') || d.k === 'curt') && r.th) await arSetTheme(p, S.view === 'lounge', '');      // v42: a new wall or floor takes the magic theme away
    if (d.k === 'glass') { if (S.view === 'lounge') Object.assign(winOf(p), { on: d.v === '1', k: '' }); else frontOf(p).on = d.v === '1'; }
    else if (d.k === 'curt') { const q = TOD_WINS[+d.v] || TOD_WINS[0]; Object.assign(winOf(p), { on: true, k: q[0], c: q[1], pat: q[2], open: !!q[3] }); }
    else if (d.k === 'paint') { r.wc = d.v; r.wall = 'paint'; } else if (d.k === 'wall') r.wall = d.v; else if (d.k === 'floor') r.floor = d.v; else if (d.k === 'dado') r.dado = d.v; else if (d.k === 'mat') r.wood = d.v; else if (d.k === 'cloth') r.cloth = d.v; else if (d.k === 'pfin') r.pfin = d.v; else if (d.k === 'ter') r.ter = d.v;
    else if (d.k === 'cov') r.cov = d.v ? Array.from({ length: LG_SZ.length * 2 + 8 }, () => d.v) : [];
    else if (d.k === 'rug' || d.k === 'rugk') { const old = [r.rug, r.rugk], own = r.own = r.own || []; if (!own.includes('rug')) own.push('rug'); todNorm(p).own['r:rug'] = 1;
      if (d.k === 'rug') { if (!d.v) r.rug0 = r.rug; r.rug = d.v; } else { r.rugk = d.v === 'oval' ? '' : d.v; if (!r.rug) r.rug = r.rug0 || ROOM_RUGS[0]; }
      if (r.rug && !fitsWith(p, () => {})) { [r.rug, r.rugk] = old; sfx.err(); todSay('todFull'); return; } }
    sfx.pop(); S.view === 'lounge' ? await lgSave() : await saveP(); render();
  },
  todStore() { S.todPal = false; S.todMove = false; S.todSel = null; S.todBuy = null; todRef(); sheet(todStoreHtml(S.cur)); todSay('todStoreSay'); },
  todTabS(d) { S.todTab = d.v; S.todBuy = null; sfx.tick(); sheet(todStoreHtml(S.cur)); },
  async todPick2(d, el, e) {                       // a tile in the star store
    const p = S.cur, x = todList(p).find(q => q.id === d.id && q.k === d.k); if (!x) return;
    if (e && e.target && e.target.closest && e.target.closest('.tok')) return ACT.todBuy(d);
    if (todOwn(p, x)) { const was = todIn(p, x); if (!(await todPut(p, x))) { sfx.err(); todSay('todFull'); return; } was ? sfx.whoosh() : sfx.star(); if (!was) todSay('todPutSay'); render(); sheet(todStoreHtml(p)); return; }
    const T = todNorm(p);
    if (T.stars >= x.price) { S.todBuy = x.k + ':' + x.id; sfx.tick(); sheet(todStoreHtml(p)); todSay('todBuyQ'); return; }
    T.wish = { k: x.k, id: x.id }; await saveP(); sfx.pop(); sheet(todStoreHtml(p)); todRef(); todSay('todWishSet', { n: x.price - T.stars });
  },
  async todBuy(d) {
    const p = S.cur, x = todList(p).find(q => q.id === d.id && q.k === d.k), T = todNorm(p); if (!x || todOwn(p, x) || T.stars < x.price) return;
    T.stars -= x.price; T.own[x.k + ':' + x.id] = 1; S.todBuy = null; if (T.wish && T.wish.k === x.k && T.wish.id === x.id) T.wish = null;
    if (!todIn(p, x)) await todPut(p, x);
    await saveP(); sfx.star(); todConfetti(); todSay('todPutSay'); render(); sheet(todStoreHtml(p));
  },
  todWish() { S.todPal = false; sheet(todWishHtml(S.cur)); const p = S.cur, w = todWishOf(p); if (w) todSay(p.tod.stars >= w.price ? 'todWishDone' : 'todWishCount', { n: p.tod.stars, m: w.price - p.tod.stars }); else todSay('todWishNone'); },
  todBook() { S.todPal = false; S.todMove = false; S.todSel = null; todRef(); todMark(); sheet(todBookHtml(S.cur)); todSay('todBookSay'); },
  todPg(d) { S.todPg = d.v; sfx.tick(); sheet(todBookHtml(S.cur)); },
  async todStk(d) { const p = S.cur, a = p.tod.album.find(x => x.id === d.id); if (!a) return; a.st = (a.st + 1) % TOD_STK.length; sfx.pop(); await saveP(); sheet(todBookHtml(p)); },
  async todArr() {
    await S.todWait; if (!isTod() || arOn()) return;                          // the shop is filled first, then it can be arranged
    S.todPal = false; S.todMove = false; S.todSel = null; sfx.tick();
    if (S.view === 'lounge') { S.lgArr = true; S.lgDraw = false; render(); } else ACT.roomEdit();
    todSay('todArrSay');
  },
  todToys() { if (S.view === 'arrange') ACT.edDone(); S.todMove = true; S.todPal = false; S.todSel = null; S.full = true; render(); todMark(); todSay('todToysSay'); },
  todToysDone() { S.todMove = false; S.todSel = null; sfx.star(); todRef(); todMark(); },
  async todAway() {
    const x = S.todSel && S.products.find(q => q.id === S.todSel); if (!x) { todSay('todToySel0'); return; }
    x.shelf = 's'; S.todSel = null; await DB.put('products', x); sfx.whoosh(); render(); setTimeout(todMark, 50);
  },
  async todBack(d) {
    const x = S.products.find(q => q.id === d.id); if (!x) return;
    const L = shelves(), P = placesOf(S.cur), k = (P.find(([q, n]) => (L[q] || []).length < n && placeOk(x, q)) || [])[0];
    if (!k) { sfx.err(); todSay('todFull'); return; }
    x.shelf = k; if (x.qty < 1) { x.qty = 1; x.wh = Math.max(0, inWh(x) - 1); } await DB.put('products', x); sfx.pop(); render(); setTimeout(todMark, 50);
  },
  todLounge() { S.todPal = false; S.todMove = false; S.todSel = null; S.full = false; setView('lounge'); todSay('todLoungeSay'); },
  todShop() { S.todPal = false; ACT.toShop(); },
  todPan(d) { if (window.ROOM3D && ROOM3D.pan) { ROOM3D.pan(+d.x, +d.y); sfx.tick(); } },
  todPanR() { if (window.ROOM3D && ROOM3D.zoom) { ROOM3D.zoom(0); sfx.whoosh(); } },
  async wsHangB(d) { const p = S.cur; await wsHangIt(p, d.id); sheet(todBookHtml(p)); },
});
function todMark() { document.querySelectorAll('.rprod.tsel').forEach(e => e.classList.remove('tsel')); document.body.classList.toggle('todmove', !!S.todMove); if (S.todSel) { const e = document.querySelector('.rprod[data-id="' + S.todSel + '"]'); if (e) e.classList.add('tsel'); } }
async function todSwap(a, b) {                     // two toys change places (their place in the list and on which shelf)
  const x = S.products.find(q => q.id === a), y = S.products.find(q => q.id === b); S.todSel = null; if (!x || !y) { todMark(); return; }
  [x.created, y.created] = [y.created, x.created]; const sx = x.shelf, sy = y.shelf; if (sy == null) delete x.shelf; else x.shelf = sy; if (sx == null) delete y.shelf; else y.shelf = sx;
  S.products.sort((m, n) => m.created - n.created);
  sfx.whoosh(); render(); setTimeout(todMark, 50);   // show it first: saving can take a second on a slow phone
  await DB.putMany('products', [x, y]);
}
function todConfetti() {
  const box = document.createElement('div'); box.className = 'tconf';
  box.innerHTML = Array.from({ length: 18 }, (_, i) => '<i style="left:' + (5 + (i * 37) % 90) + '%;animation-delay:' + (i % 6) * .08 + 's">' + ['🎉', '✨', '⭐', '🎈', '💖', '🌟'][i % 6] + '</i>').join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 2200);
}

/* ---------- the screens ---------- */
const _todShopV = VIEWS.shop;
VIEWS.shop = function () {
  const p = S.cur; if (!isTod(p)) return _todShopV();
  if (S.full) return '<div class="todfull">' + roomHtml(p, true) + '</div>';
  return '<div class="todup">' + roomHtml(p, true) + '</div>';                  // upright: the "turn your phone" picture covers it
};
const _todRender = render;
render = function () {
  const tod = isTod();
  document.body.classList.toggle('tod', tod && (S.view === 'shop' || S.view === 'lounge'));
  document.body.classList.toggle('todarr', tod && (S.view === 'arrange' || (S.view === 'lounge' && !!S.lgArr)));
  if (!tod) { S.todPal = false; S.todMove = false; S.todSel = null; }
  if (tod && S.cur) todNorm(S.cur);
  const r = _todRender.apply(this, arguments);
  if (tod) { setTimeout(todMark, 0); if (S.view === 'shop' && !S.todT) S.todT = setInterval(todTick, 60); if (S.view === 'lounge' && !S.todLgT) S.todLgT = setInterval(todLgTick, 1000); }
  return r;
};
function todRef() { if (S.full || (S.view === 'lounge' && S.lgFull)) fullBar(); else render(); }

/* v38.1: after the PIN the grown-up is free: no sideways lock, no turn card, until Stay is tapped (then the game locks again) */
const _todClose = closeSheet;
closeSheet = function () {
  const r = _todClose.apply(this, arguments);
  if (S.todFree) setTimeout(() => { if (S.todFree && isTod() && ['shop', 'lounge'].includes(S.view) && !$('#ov')) { S.todFree = false; S.full = true; render(); turnCard(); } }, 0);   // later: Back to profiles has moved on by then
  return r;
};
ACT.closeSheet = function () { return closeSheet.apply(this, arguments); };
