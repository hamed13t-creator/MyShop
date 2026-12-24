'use strict';
/* MyShop v28: the lounge, a second business next door (bought at Lv 50, or earlier when the parents allow it).
   It serves food and drinks by meal time on its own clock: while the lounge screen is open and the lounge is open, a lounge day runs
   breakfast -> café time (v29 adds lunch and dinner). Robot diners of its own (not the shop's customers) come in, sit at a table and order;
   the kid takes the order, makes each dish by tapping the recipe's steps, serves it, and brings the bill (adding up, the tip).
   Ingredients come in packs (a pack of milk makes 6 cups), so the kid learns what one plate costs and sets the menu prices.
   Everything is saved in the profile: p.lg (see lgNorm). Money goes through earn() / pay() with the cash book kinds lgsale, lgtip, lgbuy. */

/* ---------- catalog (prices in USD, shown in the shop's currency) ---------- */
const LG_BUY = { usd: 150, lv: 50 };                                  // the lounge itself
const LG_TABLES = 4;
// meal times: id, picture, length in lounge seconds (one lounge day = all of them)
const LG_MEALS = [['bk', '🍳', 150], ['lunch', '🍝', 150], ['cafe', '☕', 150], ['dinner', '🌙', 150]];   // v29: lunch and dinner
const LG_DAY = LG_MEALS.reduce((a, m) => a + m[2], 0);
// ingredients: id, picture, pack price (USD), servings in one pack, v29: lounge days it stays fresh (0 = keeps)
const LG_ING = [
  ['milk', '🥛', 1.5, 6, 3], ['cocoa', '🍫', 3, 15, 0], ['sugar', '🍬', 1, 20, 0], ['orange', '🍊', 3, 6, 4], ['dough', '🥐', 4, 8, 3], ['butter', '🧈', 2, 10, 6],
  ['egg', '🥚', 2.4, 12, 5], ['bread', '🍞', 2, 10, 2], ['tea', '🌿', 2, 20, 0], ['cake', '🎂', 6, 8, 2], ['cookie', '🍪', 3, 12, 0], ['icecream', '🍨', 4, 8, 0], ['berry', '🍓', 3, 6, 2],
  ['cheese', '🧀', 3, 10, 5], ['tomato', '🍅', 2, 8, 3], ['lettuce', '🥬', 1.5, 6, 2], ['chicken', '🍗', 8, 6, 2], ['semolina', '🌾', 2, 10, 0], ['carrot', '🥕', 1.5, 10, 4],
  ['pizzadough', '🫓', 3, 6, 2], ['potato', '🥔', 2, 10, 6], ['pasta', '🍝', 1.5, 8, 0]
];
// dishes: id, picture, market price (USD), meal times, recipe (the steps in order; one serving of each)
const LG_DISH = [
  ['hotchoc', '☕', 2.5, ['bk', 'cafe'], ['milk', 'cocoa', 'sugar']],
  ['juice', '🧃', 2, ['bk'], ['orange', 'sugar']],
  ['croissant', '🥐', 1.5, ['bk'], ['dough', 'butter']],
  ['eggs', '🍳', 3, ['bk'], ['egg', 'egg', 'bread', 'butter']],
  ['minttea', '🍵', 1.5, ['bk', 'cafe'], ['tea', 'sugar']],
  ['cakeslice', '🍰', 3, ['cafe'], ['cake', 'berry']],
  ['cookies', '🍪', 1.5, ['cafe'], ['cookie', 'cookie']],
  ['shake', '🥤', 3.5, ['cafe'], ['milk', 'icecream', 'berry']],
  // v29: lunch and dinner
  ['sandwich', '🥪', 3.5, ['lunch'], ['bread', 'cheese', 'tomato', 'lettuce']],
  ['pizza', '🍕', 3, ['lunch', 'dinner'], ['pizzadough', 'tomato', 'cheese']],
  ['salad', '🥗', 2.5, ['lunch', 'dinner'], ['lettuce', 'tomato', 'carrot']],
  ['couscous', '🍲', 5, ['lunch', 'dinner'], ['semolina', 'carrot', 'chicken']],
  ['soup', '🥣', 2.5, ['dinner'], ['carrot', 'tomato', 'potato', 'bread']],
  ['grill', '🍗', 6, ['dinner'], ['chicken', 'potato', 'lettuce']],
  ['pastadish', '🍝', 4, ['dinner'], ['pasta', 'tomato', 'cheese']],
  ['flan', '🍮', 2.5, ['dinner'], ['milk', 'egg', 'sugar']]
];
// robot diners: picture, age (3D look), people at the table, patience (lounge seconds), tip factor, budget factor, meal times
const LG_KINDS = {
  worker: { e: '🧑‍💼', age: 'adult', n: [1, 2], pat: 70, tip: 1, bud: 1.35, two: .6, meals: ['bk', 'lunch'] },
  student: { e: '🧑‍🎓', age: 'teen', n: [1, 2], pat: 95, tip: .5, bud: .95, two: .2, meals: ['bk', 'lunch', 'cafe'] },
  grand: { e: '👵', age: 'grand', n: [1, 2], pat: 150, tip: 1.5, bud: 1.15, two: .3, meals: ['bk', 'lunch', 'cafe'] },
  friends: { e: '👫', age: 'kid', n: [2, 3], pat: 105, tip: .5, bud: .85, two: .25, meals: ['cafe', 'dinner'] },
  couple: { e: '💑', age: 'adult', n: [2, 2], pat: 120, tip: 1.2, bud: 1.25, two: .45, meals: ['cafe', 'dinner'] },
  family: { e: '👨‍👩‍👧', age: 'family', n: [3, 4], pat: 130, tip: 1, bud: 1.1, two: .2, meals: ['lunch', 'dinner'] }   // v29: grown-ups with children, up to 4 at a table
};
const LG_SEATS = 4;
/* v30: helpers in the lounge (a wage every lounge day), the terrace (two more tables outside), the lounge rent (weekly, with the shop's bills) */
const LG_STAFF = [['w1', 'waiter', 0, 2], ['c1', 'cook', 15, 3]];   // id, job, tables served before they can be hired, wage (USD a lounge day)
const LG_TERR = { usd: 80, need: 30, tables: 2 };
const LG_RENT = { usd: 5, terr: 2 };                                    // USD a week (the terrace adds to it)
const LG_COOK = 8;                                                      // lounge seconds the cook takes for one dish
const lgNT = p => { const q = lgGeo(p); return q.nIn + q.nT; };                     // v35: the bigger lounge has more tables (and its terrace too)
const lgHired = (p, id) => !!(p.lg && p.lg.staff && p.lg.staff[id]);
const lgWorks = (p, id) => lgHired(p, id) && p.lg.staff[id].home !== p.lg.day;
const lgWage = id => lp(LG_STAFF.find(s => s[0] === id)[3]);
const lgServedN = p => (p.st && p.st.lg) | 0;
const lgRentOf = p => p && p.lg && p.lg.own ? lp(LG_RENT.usd + (p.lg.terr ? LG_RENT.terr : 0) + LG_SZ.slice(0, lgGeo(p).sz).reduce((a, z) => a + z[2], 0)) : 0;   // v35: a bigger lounge pays more rent
const lgWageDue = p => rnd(LG_STAFF.filter(s => lgWorks(p, s[0])).reduce((a, s) => a + lgWage(s[0]), 0));
function lgStaffLook(p, id) {          // the helper's look (always the same for this profile); the cook wears a chef's hat
  const P = window.PEOPLE; if (!P || !P.normLook) return null;
  const L = P.asSex(Object.assign(P.randomLook(h32(p.id + '|lg|' + id), true), { age: 'adult', beard: 'none', pose: 'stand' }), id === 'w1' ? 'f' : 'm');      // v49: Lina is a lady, Omar a man
  if (id === 'c1') { if (L.hat !== 'hijab') L.hat = 'chef'; L.hatc = '#FFFFFF'; } else if (L.hat !== 'hijab') L.hat = 'none';
  return L;
}
const lgIng = id => LG_ING.find(x => x[0] === id);
const lgDish = id => LG_DISH.find(x => x[0] === id);

/* ---------- state ---------- */
function lgNorm(p) {
  const D = { own: false, open: true, day: 1, t: 0, nx: 6, seq: 0, menu: {}, ing: {}, know: {}, tables: [], td: null, hist: [], done: false, staff: {}, terr: false, ck: null, wt: null }, g = p.lg = isObj(p.lg) ? p.lg : {};
  for (const k in D) if (g[k] == null) g[k] = D[k];                     // filled in place: the same object stays (callers keep their reference)
  if (!isObj(g.menu)) g.menu = {}; if (!isObj(g.ing)) g.ing = {}; if (!isObj(g.know)) g.know = {};
  if (!isObj(g.staff)) g.staff = {};
  const NT = lgNT(p); if (!Array.isArray(g.tables)) g.tables = []; while (g.tables.length < NT) g.tables.push(null); g.tables.length = NT;
  g.tables = g.tables.map(x => isObj(x) && Array.isArray(x.want) && x.want.length ? x : null);
  if (!Array.isArray(g.hist)) g.hist = [];
  if (!isObj(g.td)) g.td = lgToday();
  if (!isObj(g.lot)) g.lot = {};
  LG_ING.forEach(x => { const id = x[0], n = g.ing[id] | 0, L = g.lot[id] = Array.isArray(g.lot[id]) ? g.lot[id] : [], s = L.reduce((a, l) => a + l[0], 0);   // v28 saves: what is in the pantry is fresh today
    if (s !== n) { g.lot[id] = n ? [[n, g.day]] : []; } });
  if (g.own && (g.v | 0) < 29) {           // v29: lunch and dinner come to a lounge bought in v28: their dishes go on the menu, a pack of each new ingredient is a present
    LG_DISH.forEach(d => { if (!d[3].some(m => ['bk', 'cafe'].includes(m)) && g.menu[d[0]] == null) g.menu[d[0]] = lp(d[2]); });
    LG_ING.forEach(x => { if (g.ing[x[0]] == null) lgAdd(p, x[0], x[3]); });
  }
  g.v = 30;
  return g;
}
const lgToday = () => ({ n: 0, sales: 0, tips: 0, used: 0, waste: 0, lost: 0, price: 0, wage: 0, wo: 0, ws: 0, ck: 0 });   // v30: wages, what the waiter and the cook did
const lgOn = p => !!p && feat(p, 'lounge');                                          // the parents can switch the lounge off
const lgOpenOk = p => lgOn(p) && (level(p) >= LG_BUY.lv || feat(p, 'lgearly'));       // the kid may buy it
const lgShow = p => lgOn(p) && (lgOpenOk(p) || (p.lg && p.lg.own));                   // the lounge button shows
const lgEasy = p => feat(p, 'autofill');                                              // Starter: the app helps (shows the next step, buys missing packs)
function lgMeal(t) { let a = 0; for (let i = 0; i < LG_MEALS.length; i++) { const m = LG_MEALS[i]; if (t < a + m[2]) return { i, id: m[0], e: m[1], left: a + m[2] - t, k: (t - a) / m[2] }; a += m[2]; } return null; }
const lgPack = id => lp(lgIng(id)[2]);                                               // what one pack costs here
const lgOne = id => { const x = lgIng(id); return lgPack(id) / x[3]; };              // one serving (not rounded)
const lgCost = id => rnd(lgDish(id)[4].reduce((a, k) => a + lgOne(k), 0));           // what one plate costs to make
const lgPrice = (p, id) => p.lg.menu[id] != null ? p.lg.menu[id] : lp(lgDish(id)[2]);
const lgOnMenu = (p, id) => p.lg.menu[id] != null;
const lgMenuFor = (p, meal) => LG_DISH.filter(d => d[3].includes(meal) && lgOnMenu(p, d[0]));
function lgStock(p, id) { return p.lg.ing[id] | 0; }
/* v29: fresh food goes off. Each ingredient keeps its packs as lots [servings, lounge day bought]; the oldest is used first */
const lgLife = id => lgIng(id)[4] | 0;
function lgAdd(p, id, n) { const g = p.lg; g.ing[id] = lgStock(p, id) + n; (g.lot[id] = g.lot[id] || []).push([n, g.day]); }
function lgUse(p, id) { const g = p.lg, L = g.lot[id] || []; g.ing[id] = Math.max(0, lgStock(p, id) - 1); if (L.length) { L[0][0]--; if (L[0][0] <= 0) L.shift(); } }
function lgFreshLeft(p, id) { const L = p.lg.lot[id] || [], life = lgLife(id); return life && L.length ? life - (p.lg.day - L[0][1]) : null; }   // days before the oldest pack goes off
function lgSpoil(p) {                     // a new lounge day: packs that are too old are thrown away (their cost is waste)
  const g = p.lg, out = [];
  LG_ING.forEach(x => { const life = x[4]; if (!life) return; const L = g.lot[x[0]] || []; let n = 0;
    while (L.length && g.day - L[0][1] >= life) n += L.shift()[0];
    if (n) { g.ing[x[0]] = Math.max(0, lgStock(p, x[0]) - n); const w = rnd(n * lgOne(x[0])); g.td.waste = rnd(g.td.waste + w); g.td.used = rnd(g.td.used + w); out.push([x[0], n]); } });
  g.td.off = out; return out;
}
function lgCanMake(p, id) { const need = {}; lgDish(id)[4].forEach(k => { need[k] = (need[k] || 0) + 1; }); return Object.keys(need).filter(k => lgStock(p, k) < need[k]); }   // missing ingredients
function lgMood(g, t) { const left = 1 - lgWaited(g, t) / lgPat(g); return left > .66 ? '😄' : left > .4 ? '🙂' : left > .18 ? '😬' : '😠'; }
const lgPat = g => (g.st === 'order' ? .6 : 1) * g.pat;
const lgWaited = (g, t) => t - (g.st === 'order' ? g.t0 : g.tk);
const lgName = (p, id) => t('lgd_' + id);
/* a seeded random for a diner group (the same group always looks and orders the same) */
const lgRand = seed => { let h = seed >>> 0 || 1; return () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return (h % 10000) / 10000; }; };

/* ---------- buying the lounge ---------- */
function lgBuy(p) {
  const g = lgNorm(p); if (g.own || !lgOpenOk(p)) return false;
  const price = lp(LG_BUY.usd); if (p.cash < price) return null;
  pay(p, price, 'decor'); p.st.decor++;
  g.own = true; g.open = true; g.day = 1; g.t = 0; g.nx = 6; g.td = lgToday(); g.done = false;
  LG_DISH.forEach(d => { g.menu[d[0]] = lp(d[2]); });                                  // the whole menu at market prices to start with
  LG_ING.forEach(x => lgAdd(p, x[0], x[3]));                                             // and one pack of everything in the pantry (a present)
  return true;
}

/* ---------- the lounge clock: one lounge second per real second, only while the lounge screen shows and nothing pauses it ---------- */
let lgTimer = 0, lgSaveN = 0;
function lgStart() { if (!lgTimer) lgTimer = setInterval(lgTick, 1000); }
function lgPaused() { return document.hidden || !!S.lgArr || !!document.querySelector('#ov [data-lgp]'); }   // v33: and while the kid arranges the lounge   // sheets with maths or shopping stop the clock
function lgTick() {
  const p = S.cur;
  if (!p || S.view !== 'lounge') { clearInterval(lgTimer); lgTimer = 0; if (p && p.lg && p.lg.own && p.lg.open && !p.lg.done) { p.lg.away = Date.now(); lgSaveN = 1; } if (p && p.lg && lgSaveN) { lgSaveN = 0; lgSave(); } return; }   // v34: remember when the kid left
  if (!p.lg || !p.lg.own || !p.lg.open || p.lg.done || lgPaused()) return;
  const ch = lgStep(p, 1), m = lgMeal(Math.min(p.lg.t, LG_DAY - 1)).id;
  if (S.lgMeal && S.lgMeal !== m) { S.lgMeal = m; render(); if (lgMealSay(m)) sfx.bell(); return; }   // v29: a new meal time: the menu board and the light change
  S.lgMeal = m;
  lgClockPaint(p);
  if (p.lg.pch) { p.lg.pch = 0; render(); return lgSave(); }                                     // v36: the party decor comes or goes
  if (ch) { lgRefresh(); }
  if (++lgSaveN >= 10 || ch === 'save') { lgSaveN = 0; lgSave(); }
}
/* the game moves on n lounge seconds; returns true when something changed that the screen shows */
function lgStep(p, n) {
  const g = p.lg; let ch = false;
  for (let s = 0; s < n; s++) {
    if (g.done) break;
    g.t++;
    const m = lgMeal(g.t);
    // diners at the tables
    g.tables.forEach((x, i) => {
      if (!x) return;
      if (x.st === 'in' && g.t - x.t0 >= 5) { x.st = 'order'; x.t0 = g.t; ch = true; }
      else if ((x.st === 'order' || x.st === 'wait') && lgWaited(x, g.t) > lgPat(x)) {            // waited too long: they go
        const made = x.made.filter(Boolean).length; if (made) g.td.waste = rnd(g.td.waste + x.want.filter((d, j) => x.made[j]).reduce((a, d) => a + lgCost(d), 0));
        x.st = 'out'; x.t0 = g.t; x.mad = 1; g.td.lost++; ch = true;
        if (S.view === 'lounge' && !S.lgQuiet) toast(t('lgLeft', { n: i + 1 }), '😠');
      }
      else if (x.st === 'eat' && g.t - x.te >= 22) { x.st = 'bill'; x.t0 = g.t; ch = true; }
      else if (x.st === 'out' && g.t - x.t0 >= 5) { g.tables[i] = null; ch = true; }
    });
    if (lgStaffWork(p)) ch = true;                                                                // v30: the waiter and the cook
    const pc = lgPartyStep(p); if (pc) { ch = pc === 'save' ? 'save' : (ch || true); g.pch = 1; }  // v36: a birthday party starts or ends
    // new diners come while a meal time has more than 25 seconds left
    if (m && m.left > 25 && g.t >= g.nx) {
      const hold = lgPartyHold(p), off = lgOffs(p), free = g.tables.map((x, i) => x || off[i] || (hold && lgPartyTabs().includes(i)) ? -1 : i).filter(i => i >= 0);   // v36: the party's tables are kept for it
      const r = lgRand((g.day * 7919 + (g.seq + 1) * 104729 + g.t * 613) >>> 0);
      if (free.length) { const grp = lgNewGroup(p, m.id, r); if (grp) { g.tables[free[Math.floor(r() * free.length)]] = grp; ch = true; if (S.view === 'lounge' && !S.lgQuiet) sfx.door(); } }
      const rush = (m.k < .5 ? 1 : 1.5) * (g.terr ? .8 : 1) * lgRushX(p);                       // v36: the jukebox brings diners a bit faster                                      // the first half of a meal time is busier; the terrace brings more
      g.nx = g.t + Math.round((12 + r() * 16) * rush);
    }
    if (dlStep(p, m)) ch = true;                                                                  // v49: the phone and the scooter (dlv.js)
    // the day is over when the last meal time has ended, the tables are empty and the rider is gone
    if (g.t >= LG_DAY && g.tables.every(x => !x) && !g.dl) { g.done = true; ch = 'save'; }
  }
  return ch;
}
/* v30: one lounge second of the helpers' work. The waiter brings food that is ready, then takes orders (one table at a time);
   the cook makes the dish the diners have waited for longest (LG_COOK seconds, with what is in the pantry). The kid still cooks and brings the bill. */
function lgStaffWork(p) {
  const g = p.lg; let ch = false;
  if (lgWorks(p, 'w1') && !(g.wt && g.t < g.wt.until)) {
    g.wt = null;
    let i = g.tables.findIndex(x => x && x.st === 'wait' && x.made.every(Boolean));
    if (i >= 0) { lgServeT(p, i); g.td.ws = (g.td.ws | 0) + 1; }
    else { i = g.tables.findIndex(x => x && x.st === 'order' && g.t - x.t0 >= 2); if (i >= 0) { const x = g.tables[i]; x.st = 'wait'; x.tk = g.t; g.td.wo = (g.td.wo | 0) + 1; } }
    if (i >= 0) { g.wt = { i, until: g.t + 6 }; lg3('lgW', i); ch = true; }
  }
  if (!lgWorks(p, 'c1')) { if (g.ck) { g.ck = null; ch = true; } return ch; }
  const K = g.ck, x = K && lgAt(p, K.i);
  if (K && (!x || x.id !== K.id || x.st !== 'wait' || x.made[K.j])) { g.ck = null; ch = true; }
  else if (K && g.t >= K.t) {
    const d = x.want[K.j];
    if (!lgCanMake(p, d).length) { lgDish(d)[4].forEach(k => lgUse(p, k)); x.made[K.j] = true; g.td.used = rnd(g.td.used + lgCost(d)); g.td.ck = (g.td.ck | 0) + 1; }
    g.ck = null; ch = true;
  }
  if (!g.ck) {
    const M = S.lgMk && $('#ov .lgsh[data-k=make]') ? S.lgMk : null; let best = null;                // not the dish the kid is making
    g.tables.concat(dlOf(p) || []).forEach((y, n) => { if (!y || y.st !== 'wait') return; const i = y.dl ? -1 : n;      // v49: he cooks for the delivery too
      y.made.forEach((m, j) => { if (m || (M && M.i === i && M.j === j) || lgCanMake(p, y.want[j]).length) return; if (!best || y.tk < best.tk) best = { i, j, tk: y.tk, id: y.id }; }); });
    if (best) { g.ck = { i: best.i, j: best.j, id: best.id, t: g.t + LG_COOK }; ch = true; }
  }
  return ch;
}
function lgServeT(p, i) { const g = p.lg, x = g.tables[i]; x.sp = Math.max(0, 1 - (g.t - x.tk) / x.pat); x.st = 'eat'; x.te = g.t; }
const lg3 = (k, a) => { try { if (S.view === 'lounge' && !S.lgQuiet && G3D && window.ROOM3D && ROOM3D[k]) ROOM3D[k](a); } catch (e) { } };
function lgNewGroup(p, meal, r) {
  const g = p.lg, ks = Object.keys(LG_KINDS).filter(k => LG_KINDS[k].meals.includes(meal)); if (ks.includes('family')) for (let f = 1; f < lgFamX(p); f++) ks.push('family');   // v36: the kids corner brings more families
  const kind = ks[Math.floor(r() * ks.length)], K = LG_KINDS[kind];
  const menu = lgMenuFor(p, meal); if (!menu.length) return null;
  const n = Math.min(LG_SEATS, K.n[0] + Math.floor(r() * (K.n[1] - K.n[0] + 1))), want = [], seed = ++g.seq;
  for (let i = 0; i < n; i++) {
    const bud = K.bud * (.9 + r() * .4);                                                     // hidden: how much they pay for a dish compared with its market price
    const ok = menu.filter(d => lgPrice(p, d[0]) <= lp(d[2]) * bud);
    if (!ok.length) { g.td.price++; continue; }                                              // everything is too dear for this diner
    const k = Math.floor(r() * ok.length), d = ok[k]; want.push(d[0]);
    if (r() < K.two) { const drinks = ok.filter(x => x[0] !== d[0]); if (drinks.length) want.push(drinks[Math.floor(r() * drinks.length)][0]); }
  }
  if (!want.length) { if (S.view === 'lounge') toast(t('lgDear'), '💸'); return null; }
  return { id: g.day + '-' + seed, seed, kind, n, st: 'in', t0: g.t, tk: 0, te: 0, want: want.slice(0, 6), made: want.slice(0, 6).map(() => false), pat: Math.round(K.pat * (lgEasy(p) ? 2 : 1) * lgPatX(p)), mad: 0 };   // v36: the aquarium: diners wait longer
}

/* ---------- the screen ---------- */
function loungeView() {
  const p = S.cur, g = lgNorm(p), F = S.lgFull = sideOn();          // v31: sideways, the lounge fills the screen (bar on top, the clock, the tables in a drawer)
  if (S.lgArr && !g.own) S.lgArr = false;
  document.body.classList.toggle('lgfull', F); document.body.classList.toggle('lgarr', !!S.lgArr);     // v33: the Arrange screen
  if (F && !g.own) { S.lgDraw = true; S.lgSale = true; } else if (g.own && S.lgSale) { S.lgDraw = false; S.lgSale = false; }    // the sale opens the drawer; once bought it starts closed
  return '<div class="whwrap lgwrap' + (F ? ' lgf' : '') + (S.lgArr ? ' lgarr' : '') + '">' + head('🍽️ ' + t('lgT'), '<span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span>', 'toShop') +
    '<div class="whmain"><div class="whroomw"><div class="room whr lgr" id="room" data-mode="lounge"><button class="whback" data-act="toShop">🏪 ' + t('backShop') + '</button>' +
    lgTablesHtml(p) + (F || S.lgArr ? '' : ucamHtml()) + (S.lgArr ? lgArrHtml() : '') + '</div></div>' + (S.lgArr ? arStrip(p) + '<div id="arside">' + arSideHtml(p) + '</div>' : '') + (F && g.own ? lgClockHtml(p) : '') +
    (F ? '<div class="lgdraw' + (S.lgDraw ? ' on' : '') + '" id="lgdraw"><button class="fdt" data-act="lgDraw" aria-expanded="' + !!S.lgDraw + '"><i class="fdh"></i>' + lgDrawTab(p) + '</button>' : '') +
    '<div class="whpanel" id="lgpanel">' + (g.own ? lgPanelHtml(p, F) : lgSaleHtml(p)) + '</div>' + (F ? '</div>' : '') + '</div></div>';
}
function lgDrawTab(p) {       // v31: the drawer's handle: tables that need the kid
  const g = p.lg, n = g.tables.filter(x => x && ['order', 'wait', 'bill'].includes(x.st)).length;
  return g.own ? '📋 <span>' + t('lgTablesT') + '</span>' + (n ? '<b class="fdn">' + bdi(String(n)) + '</b>' : '') + '<i class="fda">' + (S.lgDraw ? '▼' : '▲') + '</i>' : '🍽️ <span>' + t('lgSaleT') + '</span><i class="fda">' + (S.lgDraw ? '▼' : '▲') + '</i>';
}
/* the tables: tap areas on the 3D tables (and the classic drawing without 3D) */
function lgTablesHtml(p) {
  const g = p.lg, d3 = G3D, off = g.own ? lgOffs(p) : [];
  return '<div class="lgtabs' + (d3 ? '' : ' lg2d') + (g.tables.length > 4 ? ' t6' : '') + '">' + g.tables.map((x, i) => {
    if (off[i] && !x) return '<button class="lgtab lgoff" data-act="lgTable" data-t="' + i + '" hidden></button>';      // v42: this table is in the box
    const b = !x ? '' : x.st === 'order' ? '📋' : x.st === 'wait' ? (x.made.every(Boolean) ? '🍽️' : '⏳') : x.st === 'eat' ? '😋' : x.st === 'bill' ? '🧾' : x.st === 'in' ? '🚶' : x.mad ? '😠' : '👋';
    return '<button class="lgtab' + (x ? ' busy st-' + x.st : '') + '" data-act="lgTable" data-t="' + i + '" aria-label="' + t('lgTable', { n: i + 1 }) + '">' + (d3 ? '' : '<i class="lgt2">🪑' + (x ? LG_KINDS[x.kind].e : '') + '🪑</i>') +
      (b ? '<b class="lgbub">' + b + '</b>' : '') + '<small class="lgno">' + bdi(String(i + 1)) + '</small></button>';
  }).join('') + (d3 && g.own ? lgFunBtns(p) : '') + '</div>';
}
function lgClockHtml(p) {
  const g = p.lg, m = lgMeal(Math.min(g.t, LG_DAY - 1)), pc = Math.min(100, g.t / LG_DAY * 100);
  let a = 0; const seg = LG_MEALS.map(x => { const s = '<i class="lgseg' + (m && m.id === x[0] ? ' on' : '') + '" style="width:' + (x[2] / LG_DAY * 100) + '%">' + x[1] + '</i>'; a += x[2]; return s; }).join('');
  const st = g.done ? '🌙 ' + t('lgDayEnd') : g.t >= LG_DAY ? '🌙 ' + t('lgLast') : m.e + ' ' + t('lgm_' + m.id) + ' · ' + t('lgLeftT', { n: bdi(lgMin(m.left)) });
  return '<div class="whcap lgclock" id="lgclock"><div class="row" style="margin:0"><b class="gr">' + st + '</b><small class="muted">' + t('lgDay', { n: bdi(String(g.day)) }) + '</small>' +
    '<button class="btn sm ' + (g.open ? 'ghost' : 'gold') + '" data-act="lgOpen">' + (g.open ? '⏸️ ' + t('lgPause') : '▶️ ' + t('lgGo')) + '</button></div>' +
    '<div class="lgbar"><div class="lgsegs">' + seg + '</div><div class="xp"><i style="width:' + pc.toFixed(1) + '%"></i></div></div>' +
    (!g.open ? '<small class="muted">' + t('lgPaused') + '</small>' : '') + '</div>';
}
function lgMealSay(m) { if (S.view !== 'lounge') return false; toast(t('lgNowMeal', { n: t('lgm_' + m) }), LG_MEALS.find(x => x[0] === m)[1]); return true; }
const lgMin = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function lgClockPaint(p) {          // v31: each second only the time and the bar change; the Pause button stays put under the finger
  const el = $('#lgclock'); if (!el) return; const d = document.createElement('div'); d.innerHTML = lgClockHtml(p); const n = d.firstElementChild;
  const key = x => [...x.querySelectorAll('button,.lgseg.on,small')].map(e => e.outerHTML).join('');
  const b0 = el.querySelector('b.gr'), b1 = n.querySelector('b.gr'), x0 = el.querySelector('.xp i'), x1 = n.querySelector('.xp i');
  if (b0 && b1 && x0 && x1 && key(n) === key(el)) { if (b0.innerHTML !== b1.innerHTML) b0.innerHTML = b1.innerHTML; x0.style.width = x1.style.width; } else el.replaceWith(n);
}
function lgPanelHtml(p, noClock) {
  const g = p.lg, td = g.td;
  const row = (x, i) => {
    const K = x && LG_KINDS[x.kind];
    const what = !x ? '<span class="muted">' + t('lgFree') + '</span>' : x.st === 'in' ? t('lgSt_in') : x.st === 'out' ? t(x.mad ? 'lgSt_mad' : 'lgSt_out') : t('lgSt_' + (x.st === 'wait' && x.made.every(Boolean) ? 'ready' : x.st));
    const btn = !x || x.st === 'in' || x.st === 'out' ? '' : '<button class="btn sm' + (x.st === 'bill' ? ' gold' : x.st === 'order' ? ' blue' : '') + '" data-act="lgTable" data-t="' + i + '">' + t('lgB_' + (x.st === 'wait' && x.made.every(Boolean) ? 'ready' : x.st)) + '</button>';
    return '<div class="whrow lgrow"><b class="gr">' + bdi(String(i + 1)) + ' · ' + (K ? K.e + ' ' : '🪑 ') + '<small>' + what + '</small></b>' + (x && (x.st === 'order' || x.st === 'wait') ? '<span class="lgmood">' + lgMood(x, g.t) + '</span>' : '') + (btn || '<span></span>') + '</div>';
  };
  return (noClock ? '' : lgClockHtml(p)) + (g.done ? '<button class="btn big gold" data-act="lgDay">🌙 ' + t('lgSeeDay') + '</button>' : '') +
    lgPartyBtn(p) + '<div class="whlist">' + g.tables.map(row).join('') + '</div>' +
    '<div class="lgacts"><button class="btn sm blue" data-act="lgMenu">📋 ' + t('lgMenuT') + '</button><button class="btn sm" data-act="lgPantry">🧺 ' + t('lgPantryT') + '</button>' +
    '<button class="btn sm ghost" data-act="lgDecor">🎨 ' + t('lgDecB') + '</button><button class="btn sm ghost" data-act="lgStaff">👥 ' + t('lgStaffB') + lgStaffPics(p) + '</button>' + (g.terr ? '' : '<button class="btn sm ghost" data-act="lgTerr">⛱️ ' + t('lgTerrT') + '</button>') + (lgGeo(p).sz < LG_SZ.length ? '<button class="btn sm ghost" data-act="lgSz">📐 ' + t('lgSzB') + '</button>' : '') + '</div>' +
    '<div class="whcap lgtoday"><b>' + t('lgTodayT') + '</b><div class="lgstats"><span>🍽️ ' + bdi(String(td.n)) + '</span><span>🛒 ' + money(td.sales) + '</span><span>💛 ' + money(td.tips) + '</span><span>🥣 −' + money(td.used) + '</span>' + (td.lost ? '<span>😠 ' + bdi(String(td.lost)) + '</span>' : '') + (lgWageDue(p) ? '<span>👥 −' + money(lgWageDue(p)) + '</span>' : '') + '</div></div>';
}
function lgSaleHtml(p) {
  const ok = lgOpenOk(p), price = lp(LG_BUY.usd);
  return '<div class="whbuy lgsale"><span class="te2">🍽️</span><div class="gr"><b>' + t('lgSaleT') + '</b><small class="muted">' + t('lgSaleH') + '</small></div></div>' +
    '<div class="whcap"><p class="small" style="margin:0">' + LG_MEALS.map(m => m[1] + ' ' + t('lgm_' + m[0])).join(' · ') + '</p>' +
    '<p class="small">' + t('lgSaleL') + '</p>' +
    (ok ? '<button class="btn big gold" data-act="lgBuy">' + t('lgBuyB', { n: money(price) }) + '</button>' + (p.cash < price ? '<p class="muted small center">' + t('lgSave', { n: money(price - p.cash) }) + (loanOn(p) ? ' ' + t('lgBank') : '') + '</p>' : '')
      : '<button class="btn big" disabled>🔒 ' + t('level', { n: LG_BUY.lv }) + '</button><p class="muted small center">' + t('lgEarlyH') + '</p>') + '</div>';
}
/* only the lounge screen's own parts are drawn again (the 3D room stays) */
function lgRefresh() {
  const p = S.cur; if (!p || S.view !== 'lounge') return;
  const pn = $('#lgpanel'), tb = $('.lgtabs');
  if (pn) { const h = p.lg.own ? lgPanelHtml(p, S.lgFull) : lgSaleHtml(p); if (pn.dataset.h !== h) { pn.innerHTML = h; pn.dataset.h = h; } }   // v31: only when something changed (a button is not swapped under the finger every second)
  const dt = $('#lgdraw .fdt'); if (dt) dt.innerHTML = '<i class="fdh"></i>' + lgDrawTab(p);
  if (tb) { const h = lgTablesHtml(p); if (tb.dataset.h !== h) { tb.outerHTML = h; const nt = $('.lgtabs'); if (nt) nt.dataset.h = h; if (window.ROOM3D && ROOM3D.on && ROOM3D.lgBind) ROOM3D.lgBind(); } }
  if (window.ROOM3D && ROOM3D.on && ROOM3D.kick) ROOM3D.kick();
  const ov = $('#ov .lgsh'); if (ov) { const i = +ov.dataset.t, x = lgAt(p, i); if (ov.dataset.k === 'table') sheet(x ? lgTableHtml(p, i) : lgGoneHtml(i)); if (ov.dataset.k === 'make' && (!x || x.st !== 'wait')) sheet(lgGoneHtml(i)); }
}
function lgGoneHtml(i) { return '<div class="lgsh" data-k="gone"><h2>' + (i < 0 ? '' : '🪑 ') + lgWho(i) + '</h2><p class="muted">' + t('lgGone') + '</p><button class="btn big" data-act="closeSheet">' + t('ok') + '</button></div>'; }

/* ---------- a table: the order, making the dishes, serving ---------- */
function lgDishRow(p, x, i, d, j) {                // one dish of an order (a table's, or v49 the delivery's: i = -1)
  const g = p.lg, D = lgDish(d), miss = x.made[j] ? [] : lgCanMake(p, d);
  return '<div class="whrow"><b class="gr">' + D[1] + ' ' + lgName(p, d) + '</b><small class="muted">' + money(lgPrice(p, d)) + '</small>' +
    (x.made[j] ? '<span class="pill">✓ ' + t('lgMade') + '</span>' : g.ck && g.ck.i === i && g.ck.j === j ? '<span class="pill gold">👨‍🍳 ' + t('lgCookingP', { n: t('c1Name') }) + '</span>' : miss.length ? '<button class="btn sm ghost" data-act="lgPantry">' + t('lgMiss', { e: miss.map(k => lgIng(k)[1]).join('') }) + '</button>' :
      '<button class="btn sm blue" data-act="lgMake" data-t="' + i + '" data-j="' + j + '">' + t('lgMakeB') + '</button>') + '</div>';
}
function lgTableHtml(p, i) {
  if (i < 0) return dlHtml(p);                         // v49: the delivery
  const g = p.lg, x = g.tables[i]; if (!x) return lgGoneHtml(i);
  const K = LG_KINDS[x.kind], allMade = x.made.every(Boolean);
  let body = '';
  if (x.st === 'order' || x.st === 'wait') {
    body = '<p class="muted small">' + (x.st === 'order' ? t('lgOrderH') : t('lgMakeH')) + ' <span class="lgmood">' + lgMood(x, g.t) + '</span></p>' +
      x.want.map((d, j) => lgDishRow(p, x, i, d, j)).join('') +
      (allMade ? '<button class="btn big gold" data-act="lgServe" data-t="' + i + '">🍽️ ' + t('lgServeB') + '</button>' : '');
  } else if (x.st === 'eat') body = '<p>😋 ' + t('lgEating') + '</p>' + x.want.map(d => lgDish(d)[1]).join(' ');
  else if (x.st === 'bill') body = '<p>🧾 ' + t('lgBillH') + '</p><button class="btn big gold" data-act="lgBill" data-t="' + i + '">🧾 ' + t('lgBillB') + '</button>';
  else body = '<p class="muted">' + t(x.st === 'in' ? 'lgSt_in' : x.mad ? 'lgSt_mad' : 'lgSt_out') + '</p>';
  return '<div class="lgsh" data-k="table" data-t="' + i + '"><h2>' + K.e + ' ' + t('lgTable', { n: i + 1 }) + ' · ' + t('lgk_' + x.kind) + '</h2>' + body +
    '<button class="btn ghost" data-act="closeSheet">' + t('lgClose') + '</button></div>';
}
function lgMakeHtml(p, i, j) {
  const x = lgAt(p, i), d = x && x.want[j], D = d && lgDish(d), M = S.lgMk; if (!D || !M) return lgGoneHtml(i);
  const R = D[4], easy = lgEasy(p);
  const slots = R.map((k, n) => '<span class="lgslot' + (n < M.k ? ' on' : n === M.k ? ' nx' : '') + '">' + (n < M.k || easy ? lgIng(k)[1] : '?') + '</span>').join('<i class="lgar">›</i>');
  const pool = R.concat(M.decoy).filter((k, n, a) => a.indexOf(k) === n), order = pool.slice().sort((a, b) => hue(a + M.sh) - hue(b + M.sh));
  return '<div class="lgsh" data-k="make" data-t="' + i + '"><h2>' + D[1] + ' ' + t('lgMakeT', { n: lgName(p, d) }) + '</h2>' +
    '<p class="small">📖 ' + t('lgRecipe') + ' ' + R.map(k => lgIng(k)[1] + ' ' + t('lgi_' + k)).join(' <span class="flip">→</span> ') + '</p>' +
    '<div class="lgslots">' + slots + '</div><div class="lgpool">' + order.map(k => '<button class="lging' + (easy && R[M.k] === k ? ' hint' : '') + '" data-act="lgStep" data-v="' + k + '"' + (lgStock(p, k) ? '' : ' disabled') + '><i>' + lgIng(k)[1] + '</i><small>' + t('lgi_' + k) + ' · ' + bdi(String(lgStock(p, k))) + '</small></button>').join('') + '</div>' +
    '<p class="muted small">' + t(easy ? 'lgEasyH' : feat(p, 'profit') ? 'lgWasteH' : 'lgTryH') + '</p>' +
    '<button class="btn ghost" data-act="lgTable" data-t="' + i + '">' + t('back') + '</button></div>';
}
/* the bill: the diners pay; maths at Explorer and up (add up the bill; at Merchant and up, the tip in percent) */
function lgBillHtml(p) {
  const B = S.lgBl, x = B && lgAt(p, B.i); if (!x) return lgGoneHtml(B ? B.i : 0);
  const lines = lgLines(p, x), q = B.stage, cur = curCode();
  let ask = '';
  if (q === 'sum') ask = '<p><b>🧮 ' + t('lgSumQ') + '</b></p>' + lgAskBox(B);
  else if (q === 'tip') ask = '<div class="tot"><span>' + t('lgTotal') + '</span><b>' + money(B.total) + '</b></div><p><b>💛 ' + t('lgTipQ', { p: bdi(B.pct + '%'), n: money(B.total) }) + '</b></p>' + lgAskBox(B);
  else ask = '<div class="tot"><span>' + t('lgTotal') + '</span><b>' + money(B.total) + '</b></div>' + (B.tip ? '<div class="tot"><span>💛 ' + t('lgTipT', { p: bdi(B.pct + '%') }) + '</span><b>+' + money(B.tip) + '</b></div>' : '<p class="muted small">' + t('lgNoTip') + '</p>') +
    '<button class="btn big gold" data-act="lgPaid">💰 ' + t('lgTake', { n: money(rnd(B.total + B.tip)) }) + '</button>';
  return '<div class="lgsh" data-k="bill" data-t="' + B.i + '" data-lgp="1"><h2>🧾 ' + lgWho(B.i) + '</h2>' +
    lines.map(l => '<div class="tot"><span>' + l.e + ' ' + esc(l.name) + (l.q > 1 ? ' ' + bdi('×' + l.q) : '') + '</span><b>' + money(rnd(l.price * l.q), cur) + '</b></div>').join('') + ask + '</div>';
}
function lgAskBox(B) {
  return '<div class="row"><input id="lgin" class="inp" inputmode="decimal" autocomplete="off" placeholder="?"><button class="btn" data-act="lgAns">' + t('ok') + '</button></div>' +
    (B.err ? '<p class="err">' + B.err + '</p>' : '') + '<button class="btn ghost sm" data-act="lgSkip">' + t('skip') + '</button>';
}
function lgLines(p, x) {
  const L = []; x.want.forEach(d => { const l = L.find(q => q.id === d); if (l) l.q++; else L.push({ id: d, e: lgDish(d)[1], name: lgName(p, d), price: lgPrice(p, d), q: 1 }); });
  if (x.fee) L.push({ id: 'fee', e: '🛵', name: t('dlFee'), price: x.fee, q: 1 });      // v49: a delivery
  return L;
}
const lgTipPct = (p, x) => { const sp = x.sp == null ? .5 : x.sp, K = LG_KINDS[x.kind], b = sp > .6 ? 15 : sp > .35 ? 10 : sp > .1 ? 5 : 0; return b ? Math.min(20 + lgTipX(p), b + (K.tip > 1.2 ? 5 : 0) + lgTipX(p)) : 0; };   // v36: the piano: happy diners tip a bit more

/* ---------- the menu: prices, the cost of one plate, on or off the menu ---------- */
function lgMenuHtml(p) {
  const g = p.lg, ask = feat(p, 'profit');
  const meter = (pr, m) => { const r = pr / m; return r < .85 ? ['lgcheap', t('lgCheap')] : r <= 1.25 ? ['lgfair', t('lgFair')] : ['lgdear', t('lgDearP')]; };
  const card = d => { const id = d[0], on = lgOnMenu(p, id), pr = lgPrice(p, id), c = lgCost(id), known = !ask || g.know[id], mt = meter(pr, lp(d[2]));
    return '<div class="lgdish' + (on ? '' : ' off') + '"><div class="row" style="margin:0"><b class="gr">' + d[1] + ' ' + lgName(p, id) + '</b><button class="btn sm ' + (on ? 'ghost' : 'blue') + '" data-act="lgDishOn" data-v="' + id + '">' + (on ? t('lgOff') : t('lgOn')) + '</button></div>' +
      '<small class="muted">' + d[4].map(k => lgIng(k)[1]).join(' + ') + (d[3].length > 1 ? ' · ' + d[3].map(q => LG_MEALS.find(m => m[0] === q)[1]).join(' ') : '') + '</small>' +
      (on ? '<div class="row lgprice" style="margin:4px 0 0"><button class="ibtn" data-act="lgPr" data-v="' + id + '" data-d="-1">−</button><b>' + money(pr) + '</b><button class="ibtn" data-act="lgPr" data-v="' + id + '" data-d="1">+</button><span class="pill ' + mt[0] + '">' + mt[1] + '</span></div>' +
        '<div class="row" style="margin:2px 0 0"><small class="gr">🥣 ' + t('lgCostOne') + ' ' + (known ? '<b>' + money(c) + '</b> · ' + t('lgProfitOne') + ' <b class="' + (pr - c < 0 ? 'neg' : 'pos') + '">' + money(rnd(pr - c)) + '</b>' : '<b>?</b>') + '</small>' +
        (known ? '' : '<button class="btn sm gold" data-act="lgCostQ" data-v="' + id + '">🧮 ' + t('lgWorkOut') + '</button>') + '</div>' : '') + '</div>'; };
  return '<div data-lgp="1"><h2>📋 ' + t('lgMenuT') + '</h2><p class="muted small">' + t('lgMenuH') + '</p>' +
    LG_MEALS.map(m => '<h3 class="sech">' + m[1] + ' ' + t('lgm_' + m[0]) + '</h3>' + LG_DISH.filter(d => d[3][0] === m[0]).map(card).join('')).join('') +
    '<button class="btn big" data-act="closeSheet">' + t('done') + '</button></div>';
}
function lgCostHtml(p, id) {
  const D = lgDish(id), Q = S.lgCq || {};
  const lines = D[4].filter((k, n, a) => a.indexOf(k) === n).map(k => { const x = lgIng(k), n = D[4].filter(q => q === k).length;
    return '<div class="tot"><span>' + x[1] + ' ' + t('lgi_' + k) + (n > 1 ? ' ' + bdi('×' + n) : '') + '</span><small>' + t('lgPackOf', { n: bdi(String(x[3])), p: money(lgPack(k)) }) + '</small></div>'; }).join('');
  return '<div data-lgp="1"><h2>🧮 ' + D[1] + ' ' + lgName(p, id) + '</h2><p class="small">' + t('lgCostQH') + '</p>' + lines +
    '<p><b>' + t('lgCostQ') + '</b></p><div class="row"><input id="lgin" class="inp" inputmode="decimal" autocomplete="off" placeholder="?"><button class="btn" data-act="lgCostAns" data-v="' + id + '">' + t('ok') + '</button></div>' +
    (Q.err ? '<p class="err">' + Q.err + '</p>' : '') + '<button class="btn ghost sm" data-act="lgMenu">' + t('back') + '</button></div>';
}
function lgPantryHtml(p) {
  return '<div data-lgp="1"><h2>🧺 ' + t('lgPantryT') + '</h2><p class="muted small">' + t('lgPantryH') + '</p>' +
    LG_ING.map(x => { const n = lgStock(p, x[0]), uses = LG_DISH.filter(d => d[4].includes(x[0])).map(d => d[1]).join('');
      const fr = n ? lgFreshLeft(p, x[0]) : null, fresh = fr == null ? (x[4] ? '' : ' · ♾️') : ' · ' + (fr <= 1 ? '<b class="neg">⏳ ' + t(fr <= 0 ? 'lgOffToday' : 'lgOffTmw') + '</b>' : '⏳ ' + t('lgFreshN', { n: bdi(String(fr)) }));
      return '<div class="whrow lgpr"><b class="gr">' + x[1] + ' ' + t('lgi_' + x[0]) + ' <small class="muted">' + uses + fresh + '</small></b><small class="' + (n < 3 ? 'neg' : 'muted') + '">' + bdi(String(n)) + '</small>' +
        '<button class="btn sm gold" data-act="lgPack" data-v="' + x[0] + '">+' + bdi(String(x[3])) + ' · ' + money(lgPack(x[0])) + '</button></div>'; }).join('') +
    '<button class="btn big" data-act="closeSheet">' + t('done') + '</button></div>';
}
function lgDayHtml(p) {
  const g = p.lg, d = g.td, wg = lgWageDue(p), prof = rnd(d.sales + d.tips - d.used - wg);   // v30: the helpers' wages for today
  const r = (e, k, v, neg) => '<div class="tot"><span>' + e + ' ' + t(k) + '</span><b class="' + (neg ? 'neg' : '') + '">' + v + '</b></div>';
  return '<div data-lgp="1"><h2>🌙 ' + t('lgDayT', { n: bdi(String(g.day)) }) + '</h2>' +
    r('🍽️', 'lgServed', bdi(String(d.n))) + r('🛒', 'lgSales', '+' + money(d.sales)) + r('💛', 'lgTips', '+' + money(d.tips)) + r('🥣', 'lgFood', '−' + money(d.used), true) + (wg ? r('👥', 'lgWages', '−' + money(wg), true) : '') +
    (d.dl ? '<p class="muted small">🛵 ' + t('dlDay', { n: bdi(String(d.dl)), m: money(d.ds) }) + '</p>' : '') + (d.waste ? '<p class="muted small">🗑️ ' + t('lgWasteL', { n: money(d.waste) }) + '</p>' : '') + (d.off && d.off.length ? '<p class="muted small">🥀 ' + t('lgOffL', { e: d.off.map(([k, n]) => lgIng(k)[1] + '×' + n).join(' ') }) + '</p>' : '') +
    (lgHired(p, 'w1') || lgHired(p, 'c1') ? '<p class="muted small">' + [lgHired(p, 'w1') ? '🧑‍💼 ' + t('lgWtDid', { n: t('w1Name'), a: bdi(String(d.wo | 0)), b: bdi(String(d.ws | 0)) }) : '', lgHired(p, 'c1') ? '👨‍🍳 ' + t('lgCkDid', { n: t('c1Name'), k: bdi(String(d.ck | 0)) }) : ''].filter(Boolean).join('<br>') + '</p>' : '') +
    '<div class="tot big"><span>' + (prof >= 0 ? '✅ ' : '⚠️ ') + t('lgProfitDay') + '</span><b class="' + (prof < 0 ? 'neg' : 'pos') + '">' + (prof < 0 ? '−' : '+') + money(Math.abs(prof)) + '</b></div>' +
    (d.lost ? '<p class="small">😠 ' + t('lgLostL', { n: bdi(String(d.lost)) }) + '</p>' : '') + (d.price ? '<p class="small">💸 ' + t('lgDearL', { n: bdi(String(d.price)) }) + '</p>' : '') +
    '<p class="muted small">' + t(d.off && d.off.length ? 'lgTipFresh' : wg && wg > (d.sales + d.tips) * .4 ? 'lgTipStaff' : d.lost ? 'lgTipFast' : d.used > d.sales * .6 ? 'lgTipPrice' : 'lgTipGood') + '</p>' +
    '<button class="btn big gold" data-act="lgNext">☀️ ' + t('lgNextB') + '</button></div>';
}

/* ---------- v30: the helpers and the terrace ---------- */
function lgStaffPic(p, id, w) { const L = lgStaffLook(p, id), P = window.PEOPLE; const u = L && P && P.snap ? P.snap(L, { w: w || 72, h: w || 72, frame: 'head', ry: .25 }) : null; return u ? '<img src="' + u + '" alt="">' : id === 'c1' ? '👨‍🍳' : '🧑‍💼'; }
const lgStaffPics = p => LG_STAFF.filter(s => lgWorks(p, s[0])).map(s => s[0] === 'c1' ? ' 👨‍🍳' : ' 🧑‍💼').join('');
function lgStaffHtml(p) {
  const g = p.lg, n = lgServedN(p);
  const card = ([id, job, need]) => { const h = g.staff[id], lock = n < need;
    const did = id === 'w1' ? t('lgWtDid', { n: t('w1Name'), a: bdi(String(g.td.wo | 0)), b: bdi(String(g.td.ws | 0)) }) : t('lgCkDid', { n: t('c1Name'), k: bdi(String(g.td.ck | 0)) });
    return '<div class="hcard' + (h ? ' on' : '') + '"><div class="hpic">' + lgStaffPic(p, id) + '</div><div class="gr"><b>' + t(id + 'Name') + ' · ' + t('lgj_' + job) + '</b><small class="muted">' + t('lgjH_' + job) + '</small>' +
      '<div class="small">💸 ' + t('lgWageDay', { n: money(lgWage(id)) }) + (h ? (h.home === g.day ? ' · 🏠 ' + t('atHome') : ' · ✅ ' + t('working')) : '') + '</div>' +
      (h ? '<div class="small muted">' + did + '</div><button class="btn sm ghost" style="margin-top:6px" data-act="lgFire" data-id="' + id + '">👋 ' + t('letGo') + '</button>'
        : '<button class="btn sm blue" style="margin-top:6px" data-act="lgHire" data-id="' + id + '"' + (lock ? ' disabled' : '') + '>' + (lock ? '🔒 ' + t('lgNeedServed', { n: bdi(String(need)), h: bdi(String(n)) }) : t('hire')) + '</button>') + '</div></div>'; };
  return '<div class="lgsh" data-k="staff"><h2>👥 ' + t('lgStaffT') + '</h2>' + LG_STAFF.map(card).join('') + '<div class="hintbox">💡 ' + t('lgStaffHint') + '</div>' +
    '<div class="tot"><span>🏠 ' + t('rl_lgrent') + '</span><b>' + t('lgPerWeek', { n: money(lgRentOf(p)) }) + '</b></div>' +
    '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button></div>';
}
function lgTerrHtml(p) {
  const n = lgServedN(p), lock = n < LG_TERR.need, price = lp(LG_TERR.usd);
  return '<div class="lgsh" data-k="terr"><h2>⛱️ ' + t('lgTerrT') + '</h2><p>' + t('lgTerrH') + '</p><p class="small muted">🏠 ' + t('lgTerrRent', { n: money(lp(LG_RENT.terr)) }) + '</p>' +
    (lock ? '<button class="btn big" disabled>🔒 ' + t('lgNeedServed', { n: bdi(String(LG_TERR.need)), h: bdi(String(n)) }) + '</button>'
      : '<button class="btn big gold" data-act="lgTerrBuy">' + t('lgTerrB', { n: money(price) }) + '</button>' + (p.cash < price ? '<p class="muted small center">' + t('lgSave', { n: money(rnd(price - p.cash)) }) + '</p>' : '')) +
    '<button class="btn ghost" data-act="closeSheet">' + t('lgClose') + '</button></div>';
}

/* v35: a bigger lounge (like the shop room): 2 more tables each time, the second one also doubles the terrace */
function lgSzHtml(p) {
  const q = lgGeo(p), nx = LG_SZ[q.sz]; if (!nx) return '<div class="lgsh" data-k="sz"><h2>📐 ' + t('lgSzT') + '</h2><p>' + t('lgSzMax') + '</p><button class="btn ghost" data-act="closeSheet">' + t('lgClose') + '</button></div>';
  const price = lp(nx[0]), lock = level(p) < nx[1];
  return '<div class="lgsh" data-k="sz"><h2>📐 ' + t('lgSzT') + '</h2><p>' + t('lgSzH' + (q.sz + 1), { n: bdi(String(q.nIn)), m: bdi(String(q.nIn + 2)) }) + '</p>' +
    '<div class="tot"><span>🪑 ' + t('lgSzNow') + '</span><b>' + bdi(String(q.nIn + q.nT)) + ' <span class="flip">→</span> ' + bdi(String(q.nIn + 2 + (q.terr && q.sz + 1 >= 2 ? 4 : q.nT))) + '</b></div>' +
    '<p class="small muted">🏠 ' + t('lgSzRent', { n: money(lp(nx[2])) }) + '</p>' +
    (lock ? '<button class="btn big" disabled>🔒 ' + t('level', { n: nx[1] }) + '</button>'
      : '<button class="btn big gold" data-act="lgSzBuy">' + t('lgSzBuyB', { n: money(price) }) + '</button>' + (p.cash < price ? '<p class="muted small center">' + t('lgSave', { n: money(rnd(price - p.cash)) }) + '</p>' : '')) +
    '<button class="btn ghost" data-act="closeSheet">' + t('lgClose') + '</button></div>';
}

/* ---------- taps ---------- */
const lgSave = () => saveP().catch(failToast);
function lgAnsOk(v, want) { return isFinite(v) && Math.abs(v - want) <= minUnit() * 1.01 + 1e-9; }
Object.assign(ACT, {
  lounge() { S.full = false; S.fmenu = false; closeSheet(); setView('lounge'); },
  lgDraw() { S.lgDraw = !S.lgDraw; const d = $('#lgdraw'); if (d) { d.classList.toggle('on', S.lgDraw); d.querySelector('.fdt').innerHTML = '<i class="fdh"></i>' + lgDrawTab(S.cur); } },   // v31
  async lgBuy() {
    const p = S.cur, r = lgBuy(p);
    if (r === null) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    if (!r) return;
    sfx.star(); checkBadges(); await lgSave(); render(); toast(t('lgGot'), '🍽️');
  },
  async lgOpen() { const p = S.cur; p.lg.open = !p.lg.open; sfx.tick(); await lgSave(); lgRefresh(); },
  lgTable(d) {
    const p = S.cur, i = +d.t, x = p.lg.tables[i]; if (!p.lg.own) return;
    if (!x) { sfx.tick(); toast(t('lgFreeT'), '🪑'); return; }
    if (x.st === 'order') { x.st = 'wait'; x.tk = p.lg.t; sfx.pop(); lgRefresh(); }                      // the order is taken
    sheet(lgTableHtml(p, i));
  },
  lgMake(d) {
    const p = S.cur, i = +d.t, j = +d.j, x = lgAt(p, i); if (!x || x.st !== 'wait' || x.made[j]) return;
    if (p.lg.ck && p.lg.ck.i === i && p.lg.ck.j === j) { toast(t('lgCookingP', { n: t('c1Name') }), '👨‍🍳'); sfx.tick(); return; }   // v30: the cook is making it
    if (lgCanMake(p, x.want[j]).length && lgAutoBuy(p)) lgSave();                               // Starter: the app buys the missing pack
    const miss = lgCanMake(p, x.want[j]); if (miss.length) { toast(t('lgNeed', { e: miss.map(k => lgIng(k)[1]).join('') }), '🧺'); sfx.err(); return; }
    const R = lgDish(x.want[j])[4], others = LG_ING.map(q => q[0]).filter(k => !R.includes(k)), r = lgRand(x.seed * 31 + j + 7), decoy = [];
    while (decoy.length < 3 && others.length) decoy.push(others.splice(Math.floor(r() * others.length), 1)[0]);
    S.lgMk = { i, j, k: 0, used: [], decoy, sh: String(x.seed + j) }; sfx.tick(); sheet(lgMakeHtml(p, i, j));
  },
  async lgStep(d) {
    const p = S.cur, M = S.lgMk, x = M && lgAt(p, M.i); if (!x || x.st !== 'wait') { closeSheet(); return; }
    const R = lgDish(x.want[M.j])[4], k = d.v;
    if (!lgStock(p, k)) { toast(t('lgNeed', { e: lgIng(k)[1] }), '🧺'); sfx.err(); return; }
    if (R[M.k] === k) {
      lgUse(p, k); M.used.push(k); M.k++; sfx.pop();
      if (M.k >= R.length) {                                                                     // the dish is ready
        x.made[M.j] = true; p.lg.td.used = rnd(p.lg.td.used + lgCost(x.want[M.j])); S.lgMk = null; sfx.star();
        await lgSave(); lgRefresh(); sheet(lgTableHtml(p, M.i)); return;
      }
      sheet(lgMakeHtml(p, M.i, M.j)); return;
    }
    sfx.err();
    if (feat(p, 'profit') && M.used.length) {                                                   // Merchant and up: a wrong step spoils the plate
      const w = rnd(M.used.reduce((a, q) => a + lgOne(q), 0)); p.lg.td.waste = rnd(p.lg.td.waste + w); p.lg.td.used = rnd(p.lg.td.used + w);
      M.k = 0; M.used = []; toast(t('lgSpoilt', { n: money(w) }), '🗑️'); await lgSave();
    } else toast(t('lgWrong'), '🙈');
    sheet(lgMakeHtml(p, M.i, M.j));
  },
  async lgServe(d) {
    const p = S.cur, i = +d.t, x = p.lg.tables[i]; if (!x || x.st !== 'wait' || !x.made.every(Boolean)) return;
    lgServeT(p, i); sfx.cha();
    await lgSave(); lgRefresh(); closeSheet(); toast(t('lgServed1', { n: i + 1 }), '🍽️');
  },
  lgBill(d) {
    const p = S.cur, i = +d.t, x = lgAt(p, i); if (!x || x.st !== 'bill') return;
    const total = rnd(lgLines(p, x).reduce((a, l) => a + l.price * l.q, 0)), pct = lgTipPct(p, x) + (typeof arTipPct === 'function' ? arTipPct(p, 1) : 0), tip = rnd(total * pct / 100);
    S.lgBl = { i, total, pct, tip, tries: 0, ok: 0, asked: 0, stage: feat(p, 'sum') ? 'sum' : feat(p, 'pct') && tip > 0 ? 'tip' : 'done' };
    sheet(lgBillHtml(p)); lgFocus();
  },
  lgAns() {
    const p = S.cur, B = S.lgBl; if (!B) return;
    const v = parseNum(($('#lgin') || {}).value), want = B.stage === 'sum' ? B.total : B.tip, right = lgAnsOk(v, want);
    if (!isFinite(v)) return;
    B.tries++;
    if (right || B.tries >= 2) {
      qrec(p, B.stage === 'sum' ? 'sum' : 'pct', right); B.asked++; if (right) { B.ok++; sfx.coin(); } else toast(t('lgWas', { n: money(want) }), '💡');
      B.err = ''; B.tries = 0; B.stage = B.stage === 'sum' && feat(p, 'pct') && B.tip > 0 ? 'tip' : 'done';
    } else { B.err = t('tryAgain'); sfx.err(); }
    sheet(lgBillHtml(p)); lgFocus();
  },
  lgSkip() { const p = S.cur, B = S.lgBl; if (!B) return; B.err = ''; B.tries = 0; B.stage = B.stage === 'sum' && feat(p, 'pct') && B.tip > 0 ? 'tip' : 'done'; sheet(lgBillHtml(p)); lgFocus(); },
  async lgPaid() {
    const p = S.cur, B = S.lgBl, x = B && lgAt(p, B.i); if (!x || x.st !== 'bill') { closeSheet(); return; }
    earn(p, B.total, 'lgsale'); if (B.tip) earn(p, B.tip, 'lgtip');
    const td = p.lg.td; td.n++; td.sales = rnd(td.sales + B.total); td.tips = rnd(td.tips + B.tip); if (B.i < 0) { td.dl = (td.dl | 0) + 1; td.ds = rnd((td.ds || 0) + B.total); }
    p.st.lg = (p.st.lg || 0) + 1; x.st = 'out'; x.t0 = p.lg.t; S.lgBl = null;
    addXp(8 + B.ok * 4); sfx.cha(); checkBadges();
    await lgSave(); closeSheet(); lgRefresh(); if (window.ROOM3D && ROOM3D.coins) ROOM3D.coins();
    toast(t(B.i < 0 ? 'dlPaid' : 'lgThanks', { n: money(rnd(B.total + B.tip)) }), B.i < 0 ? '🛵' : '💰');
  },
  lgMenu() { S.lgCq = null; sheet(lgMenuHtml(S.cur)); },
  async lgDishOn(d) {
    const p = S.cur, id = d.v, D = lgDish(id); if (!D) return;
    if (lgOnMenu(p, id)) { if (LG_MEALS.some(m => D[3].includes(m[0]) && lgMenuFor(p, m[0]).length <= 1)) { toast(t('lgKeepOne'), '📋'); sfx.err(); return; } delete p.lg.menu[id]; }
    else p.lg.menu[id] = lp(D[2]);
    sfx.tick(); await lgSave(); sheet(lgMenuHtml(p));
  },
  async lgPr(d) {
    const p = S.cur, id = d.v, D = lgDish(id); if (!D || !lgOnMenu(p, id)) return;
    const pr = lgPrice(p, id), step = nice(pr * .1) || minUnit(), v = rnd(pr + (+d.d) * step), lo = Math.max(minUnit(), rnd(lp(D[2]) * .4)), hi = rnd(lp(D[2]) * 3);
    p.lg.menu[id] = Math.min(hi, Math.max(lo, v)); sfx.tick(); await lgSave(); sheet(lgMenuHtml(p));
  },
  lgCostQ(d) { S.lgCq = { id: d.v, tries: 0 }; sheet(lgCostHtml(S.cur, d.v)); lgFocus(); },
  async lgCostAns(d) {
    const p = S.cur, Q = S.lgCq || (S.lgCq = { id: d.v, tries: 0 }), v = parseNum(($('#lgin') || {}).value), want = lgCost(d.v);
    if (!isFinite(v)) return;
    const right = lgAnsOk(v, want) || Math.abs(v - want) <= Math.max(minUnit(), want * .02); Q.tries++;
    if (right || Q.tries >= 2) { qrec(p, 'profit', right); p.lg.know[d.v] = 1; if (right) { addXp(5); sfx.star(); toast(t('lgRight'), '🧮'); } else toast(t('lgWas', { n: money(want) }), '💡'); S.lgCq = null; await lgSave(); sheet(lgMenuHtml(p)); return; }
    Q.err = t('tryAgain'); sfx.err(); sheet(lgCostHtml(p, d.v)); lgFocus();
  },
  lgPantry() { sheet(lgPantryHtml(S.cur)); },
  async lgPack(d) {
    const p = S.cur, x = lgIng(d.v); if (!x) return;
    const price = lgPack(x[0]); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'lgbuy'); lgAdd(p, x[0], x[3]); sfx.cha();
    await lgSave(); sheet(lgPantryHtml(p)); lgRefresh();
  },
  lgDay() { sheet(lgDayHtml(S.cur)); },
  lgStaff() { sheet(lgStaffHtml(S.cur)); },
  async lgHire(d) {
    const p = S.cur, g = p.lg, S0 = LG_STAFF.find(s => s[0] === d.id); if (!S0 || !g.own || g.staff[d.id] || lgServedN(p) < S0[2]) return;
    g.staff[d.id] = { since: g.day, home: 0 }; sfx.star(); await lgSave(); sheet(lgStaffHtml(p)); lgRefresh(); toast(t('lgHired', { n: t(d.id + 'Name') }), d.id === 'c1' ? '👨‍🍳' : '🧑‍💼');
  },
  async lgFire(d) {
    const p = S.cur, g = p.lg; if (!g.staff[d.id]) return;
    delete g.staff[d.id]; if (d.id === 'c1') g.ck = null; if (d.id === 'w1') g.wt = null; sfx.tick(); await lgSave(); sheet(lgStaffHtml(p)); lgRefresh();
  },
  lgTerr() { sheet(lgTerrHtml(S.cur)); },
  lgSz() { sheet(lgSzHtml(S.cur)); },
  async lgSzBuy() {
    const p = S.cur, g = p.lg, q = lgGeo(p), nx = LG_SZ[q.sz]; if (!g.own || !nx || level(p) < nx[1]) return;
    const price = lp(nx[0]); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'decor'); p.st.decor++; g.sz = q.sz + 1;
    g.tables.splice(q.nIn, 0, null, null);                                                       // the new indoor tables come before the terrace ones
    lgDec(p); lgNorm(p); sfx.star(); checkBadges();
    await lgSave(); closeSheet(); render(); toast(t('lgSzGot', { n: bdi(String(lgNT(p))) }), '📐');
  },
  async lgTerrBuy() {
    const p = S.cur, g = p.lg; if (!g.own || g.terr || lgServedN(p) < LG_TERR.need) return;
    const price = lp(LG_TERR.usd); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'decor'); p.st.decor++; g.terr = true; lgNorm(p); sfx.star(); checkBadges();
    await lgSave(); closeSheet(); render(); toast(t('lgTerrGot'), '⛱️');
  },
  async lgNext() {
    const p = S.cur, g = p.lg; if (!g.done) return;
    let wage = 0; const home = [];                                                              // v30: the helpers who worked today are paid (not enough cash: they stay home tomorrow)
    LG_STAFF.forEach(([id]) => { if (!lgWorks(p, id)) return; const w = lgWage(id); if (p.cash >= w) { pay(p, w, 'lgwage'); wage = rnd(wage + w); } else home.push(id); });
    g.td.wage = wage;
    g.hist = g.hist.concat([Object.assign({ day: g.day }, g.td)]).slice(-14);
    g.day++; g.t = 0; g.nx = 6; g.td = lgToday(); g.done = false; g.tables = g.tables.map(() => null); g.ck = null; g.wt = null; g.dl = null; g.dnx = null;
    home.forEach(id => { g.staff[id].home = g.day; });
    const pa = lgPartyAsk(p);                                                                   // v36: sometimes a family asks for a birthday party tomorrow
    const off = lgSpoil(p);
    sfx.up(); await lgSave(); closeSheet(); render(); toast(t('lgNewDay', { n: g.day }), '☀️');
    if (wage) toast(t('lgWagePaid', { n: money(wage) }), '💸');
    home.forEach(id => toast(t('lgStaffHome', { n: t(id + 'Name') }), '🏠'));
    if (pa) setTimeout(() => { toast(t('lgPartyNew', { f: pa.fam }), '🎂'); sfx.bell(); }, 600);
    if (off.length) toast(t('lgWentOff', { e: off.map(([k, n]) => lgIng(k)[1] + '×' + n).join(' ') }), '🗑️');
  }
});
function lgFocus() { setTimeout(() => { const i = $('#lgin'); if (i) i.focus(); }, 60); }
/* Starter: missing packs are bought by the app (it still costs money) */
function lgAutoBuy(p) {
  if (!lgEasy(p) || !p.lg || !p.lg.own) return false; let ch = false;
  LG_ING.forEach(x => { if (lgStock(p, x[0]) < 2 && LG_DISH.some(d => lgOnMenu(p, d[0]) && d[4].includes(x[0])) && p.cash >= lgPack(x[0])) { pay(p, lgPack(x[0]), 'lgbuy'); lgAdd(p, x[0], x[3]); ch = true; } });
  return ch;
}
VIEWS.lounge = loungeView;
/* the lounge screen was drawn: start its clock */
function lgMount() { const p = S.cur; if (!p) return; lgNorm(p); if (lgAutoBuy(p)) lgSave(); lgAway(p); lgStart(); }
/* v34: with both helpers (Lina serves and takes the bills, Omar cooks) the lounge keeps going while the kid is in the shop; without them it waits */
function lgAway(p) {
  const g = p.lg; if (!g || !g.away) return; const since = g.away; delete g.away;
  if (!g.own || !g.open || g.done || !lgWorks(p, 'w1') || !lgWorks(p, 'c1')) return;
  const n = Math.min(1800, Math.floor((Date.now() - since) / 1000)); if (n < 5) return;
  let tab = 0, got = 0; S.lgQuiet = true;
  try {
    for (let s = 0; s < n && !g.done; s++) {
      lgStep(p, 1);
      g.tables.forEach(x => { if (x && x.st === 'bill') { const tot = rnd(lgLines(p, x).reduce((a, l) => a + l.price * l.q, 0)); earn(p, tot, 'lgsale'); g.td.n++; g.td.sales = rnd(g.td.sales + tot); p.st.lg = (p.st.lg || 0) + 1; x.st = 'out'; x.t0 = g.t; tab++; got = rnd(got + tot); } });
    }
  } finally { S.lgQuiet = false; }
  lgSave(); if (tab) setTimeout(() => toast(t('lgAwayT', { n: tab, m: money(got) }), '🧑‍💼'), 400);
}
window.LG = { step: n => { const p = S.cur; const ch = lgStep(p, n); lgRefresh(); return ch; }, meal: lgMeal, cost: lgCost, price: lgPrice, due: lgWageDue, rent: lgRentOf };
