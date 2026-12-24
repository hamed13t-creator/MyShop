'use strict';
/* MyShop growth (v12): shop levels, the daily chest, special and seasonal customers, the sticker album and pet care.
   Everything is saved in the profile: p.dc (chest), p.vip (today's special customers), p.stk (stickers), p.pets (pet care). */

/* ---------- shop levels: the shop grows with the kid's level (XP) ---------- */
// ws = wall slots, walk = shoppers in the room at once, vip = special customers a day
const TIERS = [
  { id: 'corner', lv: 1, e: '🏪', ws: 4, walk: 3, vip: 1 },
  { id: 'little', lv: 3, e: '🏬', ws: 5, walk: 3, vip: 1 },
  { id: 'big', lv: 5, e: '🏢', ws: 6, walk: 4, vip: 1 },
  { id: 'super', lv: 8, e: '🌟', ws: 6, walk: 4, vip: 2 },
  { id: 'mega', lv: 12, e: '👑', ws: 6, walk: 5, vip: 2 }
];
const tierIx = p => { if (typeof isTod === 'function' && isTod(p)) return TIERS.length - 1; let i = 0;   // v38: a little one has the biggest shop from the start
  TIERS.forEach((x, k) => { if (level(p) >= x.lv) i = k; }); return i; };
const tierOf = p => TIERS[tierIx(p)];
function tierUp(p, before) {          // after a level up: say so when the shop itself grows
  const was = TIERS.filter(x => before >= x.lv).length - 1, now = tierIx(p);
  if (now > was) setTimeout(() => { sfx.star(); toast(TIERS[now].e + ' ' + t('tierUp', { n: t('tier_' + TIERS[now].id) })); }, 1500);
}
/* v21: the shop road: every few levels the kid may BUY something new (ready = built in this version) */
const ROAD = [
  { lv: 5, e: '👤', id: 'helper1' }, { lv: 10, e: '🗄️', id: 'side' }, { lv: 15, e: '🛒', id: 'island' }, { lv: 20, e: '🏬', id: 'wh' },
  { lv: 25, e: '🚚', id: 'truck' }, { lv: 30, e: '📦', id: 'wh2' }, { lv: 40, e: '🐾', id: 'pets' }, { lv: 50, e: '🍽️', id: 'cafe' }
];
const ROAD_READY = { side: true, island: true, pets: true, helper1: true, wh: true, truck: true, wh2: true, cafe: true };   // v28: the lounge   // filled in by the later phases: id -> true (v23: furniture and the pet corner; v24: helpers and the warehouse)
function nextStop(p) {                 // the next thing on the road (a shop level or a road stop)
  const lv = level(p), all = TIERS.filter(x => x.lv > lv).map(x => ({ lv: x.lv, e: x.e, tier: x.id })).concat(ROAD.filter(x => x.lv > lv));
  return all.sort((a, b) => a.lv - b.lv)[0] || null;
}
function stopName(x) { return x.tier ? t('tier_' + x.tier) : t('rd_' + x.id); }
function tierHtml(p) {
  const i = tierIx(p), T = TIERS[i], lv = level(p), [xi, xn] = xpIn(p), pc = Math.round(xi / xn * 100), nx = nextStop(p);
  return '<div class="mis tier"><div class="row" style="margin:0"><span class="te2">' + T.e + '</span><div class="gr"><b>' + t('tier_' + T.id) + '</b><div class="muted small">' + t('level', { n: lv }) + ' · ' + bdi(xi + ' / ' + xn + ' XP') + '</div></div></div>' +
    '<div class="xp" style="margin:8px 0"><i style="width:' + pc + '%"></i></div>' +
    '<div class="road">' + ROAD.map((x, k) => (k ? '<i class="rl' + (lv >= x.lv ? ' on' : '') + '"></i>' : '') + '<span class="rs' + (lv >= x.lv ? ' on' : nx && nx.id === x.id ? ' nx' : '') + '"><b>' + x.e + '</b><small>' + bdi(String(x.lv)) + '</small></span>').join('') + '</div>' +
    (nx ? '<p class="small" style="margin:8px 0 0">' + nx.e + ' <b>' + t('rdNext', { l: nx.lv }) + '</b> ' + stopName(nx) + (nx.tier || ROAD_READY[nx.id] ? '' : ' <span class="muted">· ' + t('rdSoon') + '</span>') + '</p>' : '<p class="muted small" style="margin:6px 0 0">' + t('tierTop') + '</p>') +
    '<details class="rdl"><summary class="muted small">' + t('rdAll') + '</summary>' + ROAD.map(x => '<div class="rdr"><span>' + x.e + ' ' + t('level', { n: x.lv }) + '</span><span class="muted">' + t('rd_' + x.id) + '</span><b>' + (lv >= x.lv ? (ROAD_READY[x.id] ? '✅' : '🔜') : '🔒') + '</b></div>').join('') +
    '<p class="muted small" style="margin:6px 0 0">' + t('rdCurve') + '</p></details></div>';
}

/* ---------- seasons: a few weeks with their own customer, decorations and a category that sells better ---------- */
const SEASONS = {
  winter: { e: '❄️', cat: 'clothes', m: 'penguin' },
  spring: { e: '🌸', cat: 'art', m: 'bunny' },
  summer: { e: '☀️', cat: 'toys', m: 'frog' },
  autumn: { e: '🍂', cat: 'books', m: 'owl' },
  ramadan: { e: '🌙', cat: 'food', m: 'lion' }
};
// Ramadan moves every year: first day to Eid + 2 days (approximate dates)
const RAMADAN = [['2026-02-18', '2026-03-22'], ['2027-02-08', '2027-03-12'], ['2028-01-28', '2028-03-01'], ['2029-01-16', '2029-02-17'], ['2030-01-05', '2030-02-06'], ['2030-12-26', '2031-01-27']];
function seasonNow(day) {
  const d = day || (S.cur ? today() : dkey());
  if (RAMADAN.some(([a, b]) => d >= a && d <= b)) return 'ramadan';
  const m = +d.slice(5, 7);
  return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn';
}
const seasonOn = s => seasonNow() === s;
const seasonBoost = (cat, day) => SEASONS[seasonNow(day)].cat === cat ? 1.15 : 1;      // robots: the season's category sells a little better

/* ---------- special customers ---------- */
const VIPS = [
  { id: 'chef', m: 'bear', cat: 'food', n: 3 }, { id: 'teacher', m: 'owl', cat: 'books', n: 2 },
  { id: 'artist', m: 'unicorn', cat: 'art', n: 2 }, { id: 'gamer', m: 'robot', cat: 'games', n: 1 },
  { id: 'star', m: 'cat', cat: 'clothes', n: 2 }, { id: 'collector', m: 'monkey', cat: 'toys', n: 2 },
  { id: 'rich', m: 'lion', cat: 'lux', n: 1 }, { id: 'techie', m: 'alien', cat: 'elec', n: 1 },   // v35
  { id: 'picky', m: 'penguin', cat: '', n: 1 }          // buys anything, but only from a shop rated 4 stars or more
];
const vipDef = id => id.startsWith('s_') ? Object.assign({ id, cat: SEASONS[id.slice(2)].cat, n: 2, m: SEASONS[id.slice(2)].m, season: id.slice(2) }) : VIPS.find(v => v.id === id);
const VIP_BONUS = 20;      // percent extra for great service
function ensureVip(p) {
  const d = today(), cats = Array.from(new Set(onShowAll(p).filter(x => x.qty > 0).map(x => x.cat || 'other')));
  if (p.vip && p.vip.day === d && (p.vip.list.length || !cats.length)) return p.vip;
  const rng = mulberry32(h32(p.id + '|vip|' + d)), list = [], se = seasonNow(d);
  if (cats.includes(SEASONS[se].cat)) list.push({ id: 's_' + se, st: '' });
  const pool = VIPS.filter(v => !v.cat || cats.includes(v.cat));
  while (list.length < tierOf(p).vip && pool.length) list.push({ id: pool.splice(Math.floor(rng() * pool.length), 1)[0].id, st: '' });
  p.vip = { day: d, list: cats.length ? list.slice(0, tierOf(p).vip) : [] };
  return p.vip;
}
const onShowAll = p => feat(p, 'room') ? onShow() : S.products;
const vipNow = p => (ensureVip(p).list.find(v => !v.st) || null);
function vipHtml(v) {
  const V = vipDef(v.id), want = V.cat ? t('vipWants', { n: V.n, c: catEmoji(V.cat) + ' ' + t('cat_' + V.cat) }) : t('vipPicky');
  return '<div class="vipbig">' + vface(V, 84) + '</div><h2 class="center" style="margin:6px 0 0">' + (V.season ? SEASONS[V.season].e + ' ' : '👑 ') + t('vip_' + V.id) + '</h2>' +
    '<p class="center">' + want + '</p><p class="center muted small">💰 ' + t('vipBonus', { n: VIP_BONUS }) + '</p>' +
    '<div class="row"><button class="btn ghost" data-act="vipNo">' + t('vipLater') + '</button><button class="btn" data-act="vipServe">🛍️ ' + t('vipServe') + '</button></div>';
}
async function vipServe(p) {
  const v = vipNow(p); if (!v) return;
  const V = vipDef(v.id);
  if (!V.cat && (p.rr || 4) < 4) {              // the picky customer looks at the stars and leaves
    v.st = 'gone'; await saveP(); closeSheet(); render(); sfx.err(); toast('😤 ' + t('vipLow')); return;
  }
  const items = onShowAll(p).filter(x => x.qty > 0 && (!V.cat || (x.cat || 'other') === V.cat)).sort((a, b) => b.qty - a.qty);
  if (!items.length) { sfx.err(); toast(t('vipNone'), '📦'); return; }
  const x = items[0], q = Math.min(V.n, x.qty), unit = unitLocal(x), sub = rnd(unit * q - freeOf(x, q, unit)), bonus = rnd(sub * VIP_BONUS / 100);
  p.seq = (p.seq || 0) + 1;
  const o = {
    id: uid(), pid: p.id, n: p.seq, cid: 'vip_' + V.id, cname: t('vip_' + V.id), cmas: V.m, chat: '👑', ccol: '#FBBF24', pers: 'generous', src: 'cpu', vip: V.id, seen: true,
    items: [{ id: x.id, name: x.name, qty: q, unit }], sub, free: rnd(unit * q - sub), freeDel: true, disc: 0, pct: 0, code: '', total: sub, cur: curCode(), xp: 0,
    cost: rnd(costOf(x) * q), fee: 0, status: 'ordered', day: today(), ts: Date.now(), review: null, tip: 0, tipc: 1
  };
  x.qty -= q; S.flyFrom = p.cash;
  earn(p, sub, 'sale'); earn(p, bonus, 'tip');
  p.st.rev = rnd(p.st.rev + sub); p.st.sold += q; p.st.orders++; p.st.vips = (p.st.vips || 0) + 1;
  track('items', q); track('order', 1); if (q >= 3) track('big', 1);
  v.st = 'served'; addSticker(p, 'v_' + V.id); addXp(10); checkBadges();
  try { await commit(['products', 'orders', 'profiles'], os => { os.products.put(x); os.orders.put(o); os.profiles.put(p); }); }
  catch (e) { failToast(e); await reloadCur(); render(); return; }
  S.orders.push(o);
  sfx.cha(); closeSheet(); render(); toast('👑 ' + t('vipThanks', { n: money(bonus) }));
}

/* ---------- the daily chest: finish all of today's missions, open the chest; a streak of days gives more ---------- */
function chestState(p) {
  const ms = ensureMissions(p), done = ms.list.filter(m => m.claimed).length, dc = p.dc || {};
  return { done, n: ms.list.length, opened: dc.day === ms.day, streak: dc.day === ms.day || dc.day === addDays(ms.day, -1) ? dc.streak || 0 : 0 };
}
const chestPrize = streak => lp(3 + Math.min(5, streak));
function chestHtml(p) {
  const c = chestState(p), ready = c.done >= c.n && !c.opened;
  return '<div class="mis chest' + (ready ? ' ready' : '') + '"><div class="row" style="margin:0"><span class="te2">' + (c.opened ? '🎉' : '🎁') + '</span><div class="gr"><b>' + t('chestT') + '</b><div class="muted small">' +
    (c.opened ? t('chestDone') : t('chestHint', { d: c.done, n: c.n })) + (c.streak ? ' · 🔥 ' + t('streak', { n: c.streak }) : '') + '</div></div>' +
    (ready ? '<button class="btn sm" style="width:auto;margin:0" data-act="chest">' + t('chestOpen') + '</button>' : '') + '</div></div>';
}
async function openChest(p) {
  const c = chestState(p); if (c.done < c.n || c.opened) return;
  const streak = c.streak + 1, prize = chestPrize(streak), lucky = LUCKY.map((e, i) => 'l_' + i).filter(id => !(p.stk || []).includes(id));
  const st = lucky.length ? lucky[Math.floor(Math.random() * lucky.length)] : '';
  p.dc = { day: ensureMissions(p).day, streak };
  earn(p, prize, 'mission'); addXp(5); if (st) addSticker(p, st);
  checkBadges(); await saveP(); sfx.up();
  sheet('<div class="chestfx">🎁</div><h2 class="center">' + t('chestGot') + '</h2><p class="center big2">🪙 ' + bdi('+' + money(prize)) + '</p>' +
    (st ? '<p class="center">📒 ' + t('stkNew') + ' <span class="big2">' + LUCKY[+st.slice(2)] + '</span></p>' : '') + '<p class="center muted small">🔥 ' + t('streak', { n: streak }) + ' · ' + t('streakHint') + '</p>' +
    '<button class="btn big" data-act="closeSheet">' + t('ok') + '</button>');
  render();
}

/* ---------- sticker album: pages fill while playing; a full page gives a prize ---------- */
const LUCKY = ['🦄', '🐉', '🌈', '🍀', '🎈', '🚀', '🍩', '🎸'];
const PAGES = [
  { id: 'pets', e: '🐾', items: () => DECOR.filter(d => PET_SLOTS.includes(d.slot)).map(d => [d.id, d.e]) },
  { id: 'posters', e: '🖼️', items: () => DECOR.filter(d => d.slot === 'poster').map(d => [d.id, d.e]) },
  { id: 'visitors', e: '👑', items: () => VIPS.map(v => ['v_' + v.id, vface(v, 34)]).concat(Object.keys(SEASONS).map(s => ['v_s_' + s, vface(vipDef('s_' + s), 34, '#BAE6FD')])) },
  { id: 'seasons', e: '🗓️', items: () => Object.keys(SEASONS).map(s => ['s_' + s, SEASONS[s].e]) },
  { id: 'lucky', e: '🍀', items: () => LUCKY.map((e, i) => ['l_' + i, e]) }
];
const PAGE_PRIZE = 10;
const hasStk = (p, id) => (p.stk || []).includes(id) || p.owned.includes(id);
function addSticker(p, id) { p.stk = p.stk || []; if (!p.stk.includes(id)) p.stk.push(id); }
function stkCount(p) { return PAGES.reduce((a, g) => a + g.items().filter(([id]) => hasStk(p, id)).length, 0); }
function checkStickers(p) {           // called with the badges: say "new sticker" once, and mark full pages
  addSticker(p, 's_' + seasonNow());
  const n = stkCount(p);
  if (p.stkN != null && n > p.stkN) setTimeout(() => toast('📒 ' + t('stkNew')), 900);
  p.stkN = n;
}
function albumHtml(p) {
  p.stkPg = p.stkPg || [];
  const total = PAGES.reduce((a, g) => a + g.items().length, 0);
  return '<p class="muted small">' + t('albumHint', { n: money(lp(PAGE_PRIZE)) }) + ' · 📒 ' + bdi(stkCount(p) + '/' + total) + '</p>' + PAGES.map(g => {
    const it = g.items(), got = it.filter(([id]) => hasStk(p, id)).length, full = got === it.length, claimed = p.stkPg.includes(g.id);
    return '<div class="mis album"><div class="row" style="margin:0"><b class="gr">' + g.e + ' ' + t('pg_' + g.id) + '</b><span class="muted small">' + bdi(got + '/' + it.length) + '</span>' +
      (full && !claimed ? '<button class="btn sm" style="width:auto;margin:0" data-act="pageClaim" data-id="' + g.id + '">' + t('claim') + '</button>' : claimed ? '<span class="st delivered">✓</span>' : '') + '</div>' +
      '<div class="stks">' + it.map(([id, e]) => '<span class="stk' + (hasStk(p, id) ? '' : ' no') + '">' + (hasStk(p, id) ? e : '?') + '</span>').join('') + '</div></div>';
  }).join('');
}
async function pageClaim(p, id) {
  const g = PAGES.find(x => x.id === id); p.stkPg = p.stkPg || [];
  if (!g || p.stkPg.includes(id) || !g.items().every(([k]) => hasStk(p, k))) return;
  p.stkPg.push(id); earn(p, lp(PAGE_PRIZE), 'mission'); addXp(10);
  sfx.up(); checkBadges(); await saveP(); render(); toast('📒 ' + t('pageDone') + ' ' + iso('+' + money(lp(PAGE_PRIZE))));
}

/* ---------- pet care: feed each pet once a day; happy pets bring a few more customers ---------- */
const PET_FOOD = 0.5;
const PET_SLOTS = ['pet', 'cage', 'aqua'];
const petsOut = p => [p.eq.pet, (p.eq2 || {}).pet, p.eq.cage, p.eq.aqua].filter(Boolean);
/* v14: the aquarium gets cloudy 3 days after its last clean; a cloudy tank does not make the fish happy */
const AQUA_DAYS = 3;
const aquaDirty = p => typeof isTod === 'function' && isTod(p) ? todAquaDirty(p) : !!p.eq.aqua && (((p.pets || {}).pet_fish || {}).cl || '') < addDays(today(), -AQUA_DAYS);
async function aquaClean(p) {
  if (!aquaDirty(p)) return;
  p.pets = p.pets || {}; const q = p.pets.pet_fish = Object.assign({ days: 0 }, p.pets.pet_fish); q.cl = today();
  addXp(2); checkBadges(); await saveP(); sfx.bubble(); render(); toast('🐠 ' + t('aquaClean'), '✨');
}
const petFed = (p, id) => ((p.pets || {})[id] || {}).fed === today();
const petHappy = (p, id, day) => { const f = ((p.pets || {})[id] || {}).fed; return !!f && f >= addDays(day || today(), -1) && !(id === 'pet_fish' && aquaDirty(p)); };
const petBonus = (p, day) => 0.03 * petsOut(p).filter(id => petHappy(p, id, day)).length;
function petMood(p, id) { if (typeof isTod === 'function' && isTod(p)) return todMood(p, id); return feat(p, 'pets') && !petFed(p, id) ? '<i class="pmood">🍖</i>' : ''; }
async function feedPet(p, id) {
  if (!petsOut(p).includes(id) || petFed(p, id)) return;
  const cost = lp(PET_FOOD);
  if (p.cash < cost) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
  pay(p, cost, 'pet');
  p.pets = p.pets || {}; const q = p.pets[id] = Object.assign({ days: 0 }, p.pets[id]); q.fed = today(); q.days++;
  p.st.fed = (p.st.fed || 0) + 1; addXp(2); checkBadges();
  await saveP(); sfx.pet(id); render(); toast((DECOR.find(d => d.id === id) || {}).e + ' ' + t('petYum'));
}
async function feedAll(p) {               // v14: one tap feeds every hungry pet
  const list = petsOut(p).filter(id => !petFed(p, id)), cost = rnd(lp(PET_FOOD) * list.length);
  if (!list.length) return;
  if (p.cash < cost) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
  pay(p, cost, 'pet'); p.pets = p.pets || {};
  list.forEach(id => { const q = p.pets[id] = Object.assign({ days: 0 }, p.pets[id]); q.fed = today(); q.days++; });
  p.st.fed = (p.st.fed || 0) + list.length; addXp(2 * list.length); checkBadges();
  await saveP(); sfx.pet(list[0]); render(); toast(list.map(id => (DECOR.find(d => d.id === id) || {}).e).join('') + ' ' + t('petYum'));
}
async function petPat(p, id) {            // the first pat of the day gives a little XP
  p.pets = p.pets || {}; const q = p.pets[id] = Object.assign({ days: 0 }, p.pets[id]);
  if (q.pat === today()) return;
  q.pat = today(); addXp(1); await saveP();
}
const hearts = (p, id) => { const n = Math.min(5, 1 + Math.floor((((p.pets || {})[id] || {}).days || 0) / 3)); return '❤️'.repeat(n) + '🤍'.repeat(5 - n); };

/* ---------- the cards on the shop screen ---------- */
function growCards(p) {
  let h = '';
  const se = seasonNow();
  h += '<div class="evt season">' + SEASONS[se].e + ' ' + t('se_' + se) + ' · ' + t('seasonHint', { c: catEmoji(SEASONS[se].cat) + ' ' + t('cat_' + SEASONS[se].cat) }) + '</div>';
  const v = p.open !== false && feat(p, 'vips') ? vipNow(p) : null;
  if (v) { const V = vipDef(v.id); h += '<button class="card2 vipc" data-act="vip">' + vface(V, 40) + '<span class="gr"><b>' + t('vipHere', { n: t('vip_' + V.id) }) + '</b><small class="muted"> ' + (V.cat ? catEmoji(V.cat) + ' ×' + V.n : '⭐ 4+') + '</small></span><u>' + t('vipSee') + '</u></button>'; }
  const hungry = feat(p, 'pets') && feat(p, 'room') ? petsOut(p).filter(id => !petFed(p, id)) : [];
  if (hungry.length > 1) h += '<div class="card2 petc"><span class="te2">' + hungry.map(id => (DECOR.find(x => x.id === id) || {}).e).join('') + '</span><span class="gr"><b>' + t('petsHungry', { n: hungry.length }) + '</b></span><button class="btn sm" style="width:auto;margin:0" data-act="feedAll">🍖 ' + money(rnd(lp(PET_FOOD) * hungry.length)) + '</button></div>';
  else hungry.forEach(id => {
    const d = DECOR.find(x => x.id === id); if (!d) return;
    h += '<div class="card2 petc"><span class="te2">' + d.e + '</span><span class="gr"><b>' + t('petHungry', { n: t('d_' + id) }) + '</b><small class="muted"> ' + hearts(p, id) + '</small></span><button class="btn sm" style="width:auto;margin:0" data-act="feed" data-id="' + id + '">🍖 ' + money(lp(PET_FOOD)) + '</button></div>';
  });
  if (feat(p, 'pets') && feat(p, 'room') && aquaDirty(p)) h += '<div class="card2 petc"><span class="te2">🫧</span><span class="gr"><b>' + t('aquaDirty') + '</b></span><button class="btn sm blue" style="width:auto;margin:0" data-act="aquaClean">🧽 ' + t('aquaCleanB') + '</button></div>';
  const c = chestState(p);
  h += '<button class="dline' + (c.done >= c.n && !c.opened ? ' ready' : '') + '" data-act="goals">🎯 ' + t('dailyT') + ' ' + bdi(c.done + '/' + c.n) + ' ' + (c.opened ? '🎉' : '🎁') + (c.streak ? ' · 🔥 ' + c.streak : '') + '</button>';
  return h;
}
/* the special customer waits by the counter in the walk-in room */
function vipRoomHtml(p) {
  const v = p.open !== false && feat(p, 'vips') ? vipNow(p) : null; if (!v) return '';
  const V = vipDef(v.id);
  return '<button class="rvip" data-act="vip" style="left:' + rx(214) + ';top:' + ry(240) + '" aria-label="' + t('vip_' + V.id) + '">' + vface(V, 40) + '<i class="bub">' + (V.cat ? catEmoji(V.cat) : '⭐') + '</i></button>';
}

/* ---------- v24: helpers, wages and the weekly bills (feature 'staff': Merchant and Tycoon) ----------
   Helper 1 (Lv 5) fills a shelf from the warehouse when it runs low (v48: crew.js). Helper 2 (Lv 20) works at the second counter:
   more robot customers can be served each day and fewer leave because the shop is busy. Wages are paid every evening
   (settled on the next game day the app is opened) from the Spend jar; without enough money the helper stays home the next day.
   Rent (by room size) and electricity are paid once a week; what cannot be paid waits as p.bill.owe. */
const staffOn = p => !!p && feat(p, 'staff') && feat(p, 'room');
const helperOf = (p, id) => ((p && p.staff) || {})[id];
const helperWorks = (p, id) => { const h = helperOf(p, id); return !!h && staffOn(p) && h.home !== gameDay(p) && (id !== 'h2' || ((p.room.furn || {}).counter2 === true)); };
const helperName = (p, id) => { const h = helperOf(p, id); return (h && h.name) || t(id + 'Name'); };
const wageOf = id => lp((HELPERS.find(h => h[0] === id) || [0, 0, 0, 0])[3]);
const powerUsd = p => POWER.base + ((p.room.furn || {}).fridge === true ? POWER.fridge : 0);
const billsOf = p => ({ rent: lp(RENT[Math.max(0, Math.min(2, p.room.sz | 0))]), power: lp(powerUsd(p)), wages: rnd(HELPERS.filter(h => helperOf(p, h[0])).reduce((a, h) => a + wageOf(h[0]) * 7, 0)) });
function helperLook(p, id) {          // the helper's own look, always with the shop cap and apron (the shop colour)
  const h = helperOf(p, id) || {}, P = window.PEOPLE; if (!P || !P.normLook) return null;
  const L = h.look ? P.normLook(h.look) : P.asSex(Object.assign(P.randomLook(h32(p.id + '|' + id), true), { age: id === 'h1' ? 'teen' : 'adult', beard: 'none' }), id === 'h1' ? 'f' : 'm');      // v49: Sara is a lady, Adam a man, until the kid dresses them
  return L;
}
function hlog(p, id, k, n) {          // a little diary per day (14 days): what each helper did
  const d = gameDay(p); p.hlog = p.hlog || {}; const D = p.hlog[d] = p.hlog[d] || {}; D[id + k] = (D[id + k] || 0) + (n || 1);
  const ks = Object.keys(p.hlog).sort(); while (ks.length > 14) delete p.hlog[ks.shift()];
}
function helperFill(p) {              // helper 1 at work: a shelf down to the kid's number (v48, 5 by default) is filled from the warehouse
  if (!helperWorks(p, 'h1')) return [];
  if (crewLive(p)) { saraFill(p); return []; }                       // v48: while the kid watches, she walks there first (crew.js)
  const out = S.products.filter(x => x.qty <= saraRule(p) && displayed(x) && shelfFill(x) > 0);
  if (out.length) { hlog(p, 'h1', 'f', out.length); saraGo('fill'); }
  return out;
}
/* v27: the 3D room shows Sara at work when it is on screen (the warehouse plays the truck the next time it is opened) */
const saraGo = k => { try { if (G3D && window.ROOM3D && ROOM3D.sara) ROOM3D.sara(k); } catch (e) { } };
const whGo = k => { try { if (G3D && window.ROOM3D && ROOM3D.whEv) ROOM3D.whEv(k); } catch (e) { } };
function saraDayHtml() {
  const p = S.cur, D = (p.hlog || {})[gameDay(p)] || {}, n = helperName(p, 'h1'), L = helperLook(p, 'h1');
  const u = L && typeof PEOPLE !== 'undefined' && PEOPLE.snap ? PEOPLE.snap(Object.assign({}, L, { hat: 'cap', hatc: PEOPLE.hexOf(getComputedStyle(document.documentElement).getPropertyValue('--accent')) }), { w: 96, h: 96, frame: 'head', ry: .25 }) : null;
  const rows = [['📦', 'sdFill', D.h1f], ['🚚', 'sdUnload', D.h1u], ['📮', 'sdLoad', D.h1l]];
  return '<div class="oh"><h2 style="margin:0">' + (u ? '<img class="sdpic" src="' + u + '" alt=""> ' : '🧑‍🔧 ') + t('saraDay', { n: esc(n) }) + '</h2><span class="pill">' + t('job_fill') + '</span></div>' +
    rows.map(([e, k, v]) => '<div class="tot"><span>' + e + ' ' + t(k) + '</span><b>' + (v || 0) + '</b></div>').join('') +
    (rows.some(r => r[2]) ? '' : '<p class="muted">' + t('sdNone') + '</p>') + saraEmptyHtml(p) + '<div class="hintbox">💡 ' + t('sdHint') + '</div>' +
    '<div class="row"><button class="btn ghost" data-act="staff">👥 ' + t('staffT') + '</button><button class="btn ghost" data-act="wh">🏬 ' + t('whT') + '</button></div>' +
    '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}
/* once per game day: the wages of the last day the shop was open; once per week: rent and electricity. Returns what happened (for a toast). */
function settleBills(p) {
  const d = gameDay(p), wk = weekOf(d), B = p.bill = Object.assign({ day: d, wk, owe: 0 }, p.bill || {}), out = { wages: 0, home: [], bills: 0, owe: 0 };
  if (!staffOn(p)) { if (B.wk < wk) { out.bills = lgRentPay(p).paid; } B.day = d; B.wk = wk; return out; }   // v30: the lounge rent comes even without the shop's bills
  if (B.day < d) {
    HELPERS.forEach(([id]) => { const h = helperOf(p, id); if (!h || h.home === B.day || (h.since && h.since > B.day)) return;
      const w = wageOf(id);
      if (p.cash >= w) { pay(p, w, 'wage'); out.wages = rnd(out.wages + w); } else { h.home = d; out.home.push(id); } });
    B.day = d;
  }
  if (B.wk < wk) {
    const b = billsOf(p); let left = rnd(b.rent + (B.owe || 0));
    const pr = Math.min(left, Math.max(0, p.cash)); if (pr > 0) pay(p, pr, 'rent'); left = rnd(left - pr);
    const pp = Math.min(b.power, Math.max(0, p.cash)); if (pp > 0) pay(p, pp, 'power');
    const lr = lgRentPay(p);                                                       // v30: the lounge's rent
    B.owe = rnd(left + b.power - pp + lr.owe); out.bills = rnd(pr + pp + lr.paid); out.owe = B.owe; B.wk = wk;
    const Ln = p.loan; if (Ln && Ln.left > 0) {         // v25: the bank wants its payment every week, even on quiet weeks
      const lpay = Math.min(Ln.wk, Math.max(0, p.cash)); if (lpay > 0) pay(p, lpay, 'loan'); if (lpay < Ln.wk) B.owe = rnd(B.owe + Ln.wk - lpay);
      Ln.left--; out.loan = Ln.wk; if (Ln.left <= 0) { p.loan = null; out.loanDone = true; } out.owe = B.owe;
    }
  }
  return out;
}
function lgRentPay(p) { const r = typeof lgRentOf === 'function' ? lgRentOf(p) : 0, a = Math.min(r, Math.max(0, p.cash)); if (a > 0) pay(p, a, 'lgrent'); return { paid: a, owe: rnd(r - a) }; }
async function billsRun(p) {           // called when a profile opens and when the app comes back
  if (!p) return; const r = settleBills(p);
  if (!r.wages && !r.home.length && !r.bills && !r.owe && !r.loan) { await saveP(); return; }
  await saveP();
  if (r.wages) toast(t('wagesPaid', { n: money(r.wages) }), '💸');
  r.home.forEach(id => setTimeout(() => toast(t('helperHome', { n: helperName(p, id) }), '🏠'), 900));
  if (r.bills || r.owe) setTimeout(() => toast(t(r.owe ? 'billsOwe' : 'billsPaid', { n: money(r.bills), o: money(r.owe) }), '🏠'), 1800);
  if (r.loan) setTimeout(() => toast(t(r.loanDone ? 'loanDone' : 'loanPaid', { n: money(r.loan) }), '🏦'), 2700);
}
/* the helpers sheet: hire, dress, let go; this week's bills */
function helperPic(p, id) {             // the helper's face
  const L = helperLook(p, id), u = L && PEOPLE.snap ? PEOPLE.snap(Object.assign({}, L, { hat: 'cap', hatc: PEOPLE.hexOf(getComputedStyle(document.documentElement).getPropertyValue('--accent')) }), { w: 72, h: 72, frame: 'head', ry: .25 }) : null;
  return u ? '<img src="' + u + '" alt="">' : '👤';
}
function staffHtml() {
  const p = S.cur, lv = level(p), b = billsOf(p), pic = id => helperPic(p, id);
  const card = ([id, job, need]) => { const h = helperOf(p, id), lock = lv < need, nc = id === 'h2' && (p.room.furn || {}).counter2 !== true;
    return '<div class="hcard' + (h ? ' on' : '') + '"><div class="hpic">' + pic(id) + '</div><div class="gr"><b>' + esc(helperName(p, id)) + ' · ' + t('job_' + job) + '</b><small class="muted">' + t('jobH_' + job) + '</small>' +
      '<div class="small">💸 ' + t('wageDay', { n: money(wageOf(id)) }) + (h && h.home === today() ? ' · 🏠 ' + t('atHome') : h ? ' · ✅ ' + t('working') : '') + '</div>' +
      (h ? crewCard(p, id) + '<div class="row" style="margin:6px 0 0"><button class="btn sm ghost" data-act="avOpen" data-w="' + id + '">👕 ' + t('dress') + '</button><button class="btn sm ghost" data-act="fireHelper" data-id="' + id + '">👋 ' + t('letGo') + '</button></div>' :
        '<button class="btn sm blue" style="margin-top:6px" data-act="hireHelper" data-id="' + id + '"' + (lock || nc ? ' disabled' : '') + '>' + (lock ? '🔒 ' + t('level', { n: need }) : nc ? '🧾 ' + t('needCounter2') : t('hire')) + '</button>') + '</div></div>'; };
  return '<div class="oh"><h2 style="margin:0">👥 ' + t('staffT') + '</h2><span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span></div>' +
    HELPERS.map(card).join('') + '<div class="hintbox">💡 ' + t('wageHint') + '</div>' +
    '<h3 class="sech">🏠 ' + t('billsT') + '</h3><div class="tot"><span>🏠 ' + t('rentT') + ' <small class="muted">(' + t('szDim', { a: bdi((LSIZE[p.room.sz | 0][0] + 4.1).toFixed(1)), b: bdi((LSIZE[p.room.sz | 0][1] + 3.1).toFixed(1)) }) + ')</small></span><b>' + money(b.rent) + '</b></div>' +
    '<div class="tot"><span>💡 ' + t('powerT') + '</span><b>' + money(b.power) + '</b></div>' + (b.wages ? '<div class="tot"><span>👥 ' + t('wagesWeek') + '</span><b>' + money(b.wages) + '</b></div>' : '') +
    ((p.bill || {}).owe ? '<div class="tot"><span>⚠️ ' + t('oweT') + '</span><b>' + money(p.bill.owe) + '</b></div>' : '') +
    '<p class="muted small">' + t('billsHint') + '</p><button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}

/* ---------- v25: advertising, the bank loan and the reviews (stars bring customers) ---------- */
const adsOn = p => !!p && feat(p, 'ads') && feat(p, 'cpu');
const loanOn = p => !!p && feat(p, 'loan') && staffOn(p);
const adOf = id => ADS.find(a => a[0] === id);
const adsActive = (p, d) => (p.ads || []).filter(a => a.from <= d && d <= a.to);
/* the extra robot visits of day d: one entry per visit, with the ad that brought it ('' = the good stars) */
function adVisits(p, d) {
  if (!adsOn(p)) return [];
  const out = []; adsActive(p, d).forEach(a => { const A = adOf(a.id); for (let i = 0; i < (A ? A[3] : 0); i++) out.push(a.k); });
  if ((p.rr || 4) >= STARS_FX.good && rvCount(p) >= 5) for (let i = 0; i < STARS_FX.add; i++) out.push('');
  return out;
}
const starsAway = p => adsOn(p) && (p.rr || 4) < STARS_FX.bad ? Math.min(.5, (STARS_FX.bad - (p.rr || 4)) * .35) : 0;   // the chance a visitor goes to another shop
function adResult(p, a) {                // did it pay off? the extra customers' orders and their profit
  const os = S.orders.filter(o => o.ad === a.k), profit = rnd(os.reduce((s, o) => s + inCur(o.total - (o.cost || 0), o.cur), 0));
  return { n: os.length, profit, cost: a.paid, net: rnd(profit - a.paid) };
}
function adsHtml() {
  const p = S.cur, lv = level(p), d = gameDay(p), act = adsActive(p, d), last = (p.ads || []).slice().reverse()[0];
  const card = A => { const [id, e, usd, n, days, need] = A, on = act.find(a => a.id === id), lock = lv < need;
    return '<div class="adcard' + (on ? ' on' : '') + '"><span class="te2">' + e + '</span><div class="gr"><b>' + t('ad_' + id) + '</b><small class="muted">' + t('adEffect', { n, d: days }) + '</small>' +
      (on ? '<small class="adon">📣 ' + t('adUntil', { d: dlabel(on.to, { weekday: 'short', day: 'numeric' }) }) + '</small>' : '') + '</div>' +
      (on ? '<span class="pill">✓</span>' : '<button class="btn sm gold" data-act="adBuy" data-id="' + id + '"' + (lock ? ' disabled' : '') + '>' + (lock ? '🔒 ' + t('level', { n: need }) : money(lp(usd))) + '</button>') + '</div>'; };
  let res = '';
  if (last) { const R = adResult(p, last), A = adOf(last.id), done = last.to < d;
    res = '<div class="adres"><b>🔍 ' + t(done ? 'adPaidQ' : 'adSoFar', { x: t('ad_' + last.id) }) + '</b>' +
      '<div class="tot"><span>' + A[1] + ' ' + t('adCost') + '</span><b class="neg">' + bdi('−' + money(R.cost)) + '</b></div><div class="tot"><span>👥 ' + t('adExtra') + '</span><b>' + R.n + '</b></div>' +
      '<div class="tot"><span>📈 ' + t('adProfit') + '</span><b class="pos">' + bdi('+' + money(R.profit)) + '</b></div>' +
      '<div class="tot big"><span>' + t('adResult') + '</span><b class="' + (R.net >= 0 ? 'pos' : 'neg') + '">' + bdi((R.net >= 0 ? '+' : '−') + money(Math.abs(R.net))) + (done ? (R.net >= 0 ? ' 👍 ' + t('adYes') : ' 👎 ' + t('adNo')) : ' ⏳') + '</b></div></div>'; }
  return '<div class="oh"><h2 style="margin:0">📣 ' + t('adsT') + '</h2><span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span></div><p class="muted small">' + t('adsHint') + '</p>' +
    ADS.map(card).join('') + res + '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}
/* the bank: borrow now, pay back every week for 10 weeks (10% interest) */
function loanCalc(usd) { const a = lp(usd), wk = rnd(a * (1 + LOAN.rate / 100) / LOAN.weeks), back = rnd(wk * LOAN.weeks); return { a, wk, back, cost: rnd(back - a) }; }
function bankHtml() {
  const p = S.cur, L = p.loan, n = S.loanUsd || 50;
  if (L) { const paid = LOAN.weeks - L.left;
    return '<div class="oh"><h2 style="margin:0">🏦 ' + t('bankT') + '</h2><span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span></div>' +
      '<div class="loanbox"><b>' + t('loanNow', { n: money(L.a) }) + '</b><div class="xp" style="margin:8px 0"><i style="width:' + Math.round(paid / LOAN.weeks * 100) + '%"></i></div><small class="muted">' + t('loanWeeks', { k: paid, n: LOAN.weeks }) + '</small></div>' +
      '<div class="tot"><span>' + t('loanEach') + '</span><b>' + money(L.wk) + '</b></div><div class="tot big"><span>' + t('loanLeft') + '</span><b>' + money(rnd(L.wk * L.left)) + '</b></div>' +
      '<div class="loanwarn">⚠️ ' + t('loanWarn', { n: money(L.wk) }) + '</div>' +
      '<div class="row"><button class="btn ghost" data-act="closeSheet">' + t('done') + '</button><button class="btn" data-act="loanPayAll"' + (p.cash < rnd(L.wk * L.left) ? ' disabled' : '') + '>' + t('loanPayAll') + '</button></div>';
  }
  const C = loanCalc(n), v = (id, x, c) => '<b id="' + id + '"' + (c ? ' class="' + c + '"' : '') + '>' + x + '</b>';
  return '<div class="oh"><h2 style="margin:0">🏦 ' + t('bankT') + '</h2><span class="muted small">' + t('level', { n: LOAN.lv }) + '+</span></div>' +
    '<div class="loanbox"><b>' + t('loanWant') + ' <span class="big2" id="lnA">' + money(C.a) + '</span></b>' +
    '<input type="range" id="loanr" min="' + LOAN.min + '" max="' + LOAN.max + '" step="' + LOAN.step + '" value="' + n + '"><small class="muted">' + bdi(money(lp(LOAN.min)) + ' … ' + money(lp(LOAN.max))) + '</small></div>' +
    '<div class="tot"><span>' + t('loanGet') + '</span>' + v('lnG', money(C.a), 'pos') + '</div><div class="tot"><span>' + t('loanEachN', { n: LOAN.weeks }) + '</span>' + v('lnW', money(C.wk), 'neg') + '</div>' +
    '<div class="tot"><span>' + t('loanBack') + '</span>' + v('lnB', money(C.back), 'neg') + '</div><div class="tot big"><span>' + t('loanCost') + ' <small class="muted">(' + t('loanRate', { n: LOAN.rate }) + ')</small></span>' + v('lnC', money(C.cost)) + '</div>' +
    '<div class="loanwarn" id="lnWarn">⚠️ ' + t('loanWarn', { n: money(C.wk) }) + '</div>' +
    '<div class="row"><button class="btn ghost" data-act="closeSheet">' + t('loanNo') + '</button><button class="btn gold" data-act="loanTake">' + t('loanTake') + '</button></div>';
}
function loanLive(usd) {                 // the slider moves: the numbers follow
  S.loanUsd = Math.max(LOAN.min, Math.min(LOAN.max, +usd || 50)); const C = loanCalc(S.loanUsd), set = (id, x) => { const e = $('#' + id); if (e) e.textContent = x; };
  set('lnA', money(C.a)); set('lnG', money(C.a)); set('lnW', money(C.wk)); set('lnB', money(C.back)); set('lnC', money(C.cost)); set('lnWarn', '⚠️ ' + t('loanWarn', { n: money(C.wk) }));
}
/* the reviews: how many of each star, the last words of the customers, say sorry for a bad one */
const rvList = () => S.orders.filter(o => o.review && o.review.stars).sort((a, b) => (b.dts || 0) - (a.dts || 0));
const rvCount = p => p && p.st ? p.st.rcount || 0 : 0;
function reviewsHtml() {
  const p = S.cur, L = rvList(), n = L.length, by = [5, 4, 3, 2, 1].map(s => L.filter(o => o.review.stars === s).length);
  const bars = [5, 4, 3, 2, 1].map((s, i) => { const pc = n ? Math.round(by[i] / n * 100) : 0; return '<div class="rvbar"><span>' + s + '★</span><i><i style="width:' + pc + '%"></i></i><b>' + pc + '%</b></div>'; }).join('');
  const ago = o => { const d = Math.max(0, Math.round((Date.now() - (o.dts || o.ts)) / 864e5)); return d === 0 ? t('rvToday') : d === 1 ? t('rvYest') : t('rvDays', { n: d }); };
  const row = o => { const rv = o.review, bad = rv.late || rv.stars < 3;
    return '<div class="rvrow">' + oface(o, 40) + '<div class="gr"><b>' + '⭐'.repeat(rv.stars) + ' “' + (bad ? t('lateRv') : t('rv' + rv.stars + '_' + rv.k)) + '”</b><small class="muted">' + esc(o.cname) + ' · ' + ago(o) + '</small>' +
      (rv.stars <= 3 && !rv.sorry ? '<button class="btn sm ghost" data-act="rvSorry" data-id="' + o.id + '">🙏 ' + t('rvSorryB') + '</button>' : rv.sorry ? '<small class="adon">🙏 ' + t('rvSorried') + '</small>' : '') + '</div></div>'; };
  return '<div class="oh"><h2 style="margin:0">⭐ ' + t('reviewsT') + '</h2><span class="muted">' + (n ? t('rvFrom', { s: bdi(String(round1(p.rr || 4))), n }) : '') + '</span></div>' +
    (n ? '<div class="rvbars">' + bars + '</div>' + L.slice(0, 4).map(row).join('') : '<p class="muted">' + t('rvNone') + '</p>') +
    (adsOn(p) ? '<div class="rvfx">✨ ' + t('rvFx') + '</div>' : '') + '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}
