'use strict';
/* v41: live customers. While the kid watches the shop (3D room), the robot customers come in for real: they walk to the
   product they want, look at the price, pick it up (or say why not: 💸 too dear, 🚫 sold out, 👛 no money left), queue at the
   counter and wait to be served. Serve = the checkout (v48, checkout.js): the bill, the money, the bag, thank you; then the sale is saved
   (the money, the stock, the stars and the review, like a delivered order) and they leave with a bag. Only at Tycoon do they lose patience and leave. While the shop is not on the screen (the app is
   closed, or the kid is in the lounge, the orders...) the robots order for delivery, as before.
   Every customer of the shop can walk in (the robot ones and the ones the kid plays); they all buy by the robot rules. */
const LIVE_GAP = [12000, 14000];              // the next customer 12-26 s after the last one came in (a bigger shop: more often)
const LIVE_WAIT = 45000;                      // Tycoon: how long they wait at the counter
const LIVE_SHELF = 1800, LIVE_LOOK = 2200;    // looking at the shelf before picking (or before saying no)
const LIVE_HOLD1 = .3, LIVE_HOLD2 = .64;      // where they wait on their way: at the shelf, at the counter
const liveOn = p => !window.__noLive && !!p && !(typeof isTod === 'function' && isTod(p)) && feat(p, 'cpu') && feat(p, 'room') && G3D && !!(window.ROOM3D && ROOM3D.on) && S.customers.length > 0;
const liveWalkers = () => ROOM.walkers.filter(w => w.live);
const liveEl = w => document.querySelector('.walker[data-id="' + w.c.id + '"]');
function liveBub(w, h) { w.want = h; const el = liveEl(w), b = el && el.querySelector('.bub'); if (b) b.innerHTML = h; }
const liveFresh = w => { const el = liveEl(w); if (el) { el.classList.add('lv'); el.classList.toggle('lwait', w.live.st === 'wait'); } };

/* ---------- who comes in, and what they want ---------- */
const _liveSpawn = spawnWalker;
spawnWalker = function () {
  const p = S.cur; if (!liveOn(p)) return _liveSpawn.apply(this, arguments);
  if (S.view !== 'shop' || !$('#room') || ROOM.edit || p.open === false || document.hidden) return;
  const max = Math.max(2, Math.min(4, tierOf(p).walk)), now = Date.now();
  if (ROOM.walkers.length >= max || (now < (S.liveNx || 0) && ROOM.walkers.length)) return;   // an empty shop gets its next customer at once
  const free = S.customers.filter(c => !ROOM.walkers.some(w => w.c.id === c.id)); if (!free.length) return;
  const c = carePick(free), d = today();                               // v49: happy customers come more often (care.js)
  S.liveNx = now + (LIVE_GAP[0] + Math.random() * LIVE_GAP[1]) * 3 / max;
  const SHOW = onShow(), L0 = cpuLv(p), L = helperWorks(p, 'h2') ? Object.assign({}, L0, { cap: L0.cap + 4 }) : L0;
  const full = S.orders.filter(o => o.src === 'cpu' && o.day === d).length >= L.cap + adVisits(p, d).length;   // the day's customers have all bought: the rest only look round
  const touched = new Set();
  let P = !SHOW.length ? { why: 'stock', x: null } : full || (starsAway(p) && Math.random() < starsAway(p)) ? { why: 'look', x: null } : cpuPick(p, c, Math.random, d, careWants(c, SHOW), L, touched);
  if (touched.size) saveStock([...touched], true);
  const k = ROOM.n++, x = P.x;
  const w = { c, k, t0: performance.now(), dur: 17000, want: x ? catEmoji(x.cat) : '🙂', live: { P, st: 'in', pid: x && x.id, no: P.why ? (LOST_E[P.why] || '🤷') : '' } };
  if (P.why && x) w.live.lost = { why: P.why, item: x.name, cat: x.cat };
  if (!P.why && careCan(p) && Math.random() < CARE.ask) w.live.ask = careNew(p, P);      // v49: now and then one asks for help
  ROOM.walkers.push(w);
  doorOpen(true); parrotSay('pWelcome');                              // in through the door, the bell rings
  liveStart();
};

/* ---------- the clock: they wait at the shelf and at the counter until it is their turn ---------- */
function liveStart() { if (!S.liveT) S.liveT = setInterval(liveTick, 250); }
function liveTick() {
  const p = S.cur;
  if (!liveOn(p) || S.view !== 'shop') { clearInterval(S.liveT); S.liveT = 0; liveServeSync(false); return; }
  const now = performance.now(), dt = Math.min(1000, now - (S.liveLast || now)); S.liveLast = now;
  if (document.hidden) return;
  if (p.cpu && !ROOM.edit) p.cpu.last = Math.max(p.cpu.last || 0, Date.now());   // watched: these minutes are live, not counted as deliveries later
  crewTick(p, now);                                                    // v48: Adam packs parcels, Sara fills the shelves (crew.js)
  for (const w of liveWalkers()) {
    const T = w.live, k = (now - w.t0) / w.dur;
    if (ROOM.edit) { w.t0 += dt; continue; }
    if (T.no) {                                                        // came to look: says why not at the shelf, then goes
      if (k >= LIVE_HOLD1 && !T.at) { T.at = now; liveBub(w, T.no); if (T.lost) liveLost(p, w.c, T.lost); }
      if (T.at && now - T.at < LIVE_LOOK) w.t0 = now - LIVE_HOLD1 * w.dur;
    } else if (T.st === 'in' && careTick(p, w, k, dt)) {               // v49: they stand and wait for the kid's answer
    } else if (T.st === 'in') {
      if (k >= LIVE_HOLD1) { w.t0 = now - LIVE_HOLD1 * w.dur; if (!T.at) T.at = now; if (now - T.at > LIVE_SHELF) livePick(p, w); }
    } else if (T.st === 'walk') {
      if (k >= LIVE_HOLD2) { T.st = 'wait'; T.wt = 0; liveBub(w, '🧺' + catEmoji(T.P.x.cat)); liveFresh(w); sfx.beep(); }
    } else if (T.st === 'wait') {
      w.t0 = now - LIVE_HOLD2 * w.dur; T.wt += $('.co') ? 0 : dt; T.ww = (T.ww || 0) + ($('.co') ? 0 : dt);        // v48: nobody loses patience while the kid serves somebody
      if (adamAt(p, w)) adamServe(p, w, dt);
      else if (p.lvl === 'tycoon' && T.wt > LIVE_WAIT) { T.st = 'mad'; liveBub(w, '😠'); liveFresh(w); liveLost(p, w.c, { why: 'wait', item: T.P.x.name, cat: T.P.x.cat }); sfx.err(); }
      else if (p.lvl === 'tycoon' && T.wt > LIVE_WAIT * .6 && !T.hurry) { T.hurry = 1; liveBub(w, w.want + '⏳'); }
    } else if (T.st === 'paying' || T.st === 'thx') { w.t0 = now - LIVE_HOLD2 * w.dur; coTick(w); }
    if ((T.st === 'paid' || T.st === 'mad' || T.no) && k >= .9 && !T.door) { T.door = 1; doorOpen(false); }
    w.kk = Math.min(1, (now - w.t0) / w.dur);
    const el = liveEl(w); if (el && !el.classList.contains('lv')) liveFresh(w);
    if (k >= 1) { const el = liveEl(w); if (el) el.remove(); ROOM.walkers = ROOM.walkers.filter(q => q !== w); }
  }
  liveServeSync(liveWalkers().some(w => w.live.st === 'wait' && !adamAt(p, w)));
}
function liveResume(now) {                     // back in the shop (or the shop drawn again): each customer goes on from where they were
  const ws = liveWalkers(); ws.forEach(w => { if (w.kk != null) w.t0 = now - w.kk * w.dur; }); if (ws.length) liveStart();
}
function livePick(p, w) {                       // at the shelf: is it still there?
  const T = w.live, ok = T.P.lines.every(l => S.products.includes(l.x) && l.x.qty >= l.q && onShow().includes(l.x));
  if (!ok) { T.no = LOST_E.stock; T.at = performance.now(); liveBub(w, T.no); liveLost(p, w.c, { why: 'stock', item: T.P.x.name, cat: T.P.x.cat }); return; }
  T.st = 'walk'; T.qn = S.liveQn = (S.liveQn || 0) + 1; liveBub(w, '🧺'); sfx.pop();      // v49: T.qn = their turn in the queue
}
function liveLost(p, c, l) {                    // the missed sale goes in the list the kid sees in the report
  const cpu = p.cpu = p.cpu || { last: Date.now(), lost: [] };
  cpu.lost = (cpu.lost || []).concat({ t: Date.now(), day: today(), cid: c.id, cname: c.name, why: l.why, item: l.item || '', cat: l.cat || '', live: 1 }).slice(-30);
}

/* ---------- serving at the counter ---------- */
function liveServeSync(on) {
  const room = $('#room'); let b = $('#lserve');
  if (!room || S.view !== 'shop') { if (b) b.remove(); return; }
  if (!b || !room.contains(b)) { if (b) b.remove(); b = document.createElement('button'); b.id = 'lserve'; b.className = 'lserve'; b.dataset.act = 'liveServe'; room.appendChild(b); }
  const n = liveWalkers().filter(w => w.live.st === 'wait' && !adamAt(S.cur, w)).length, h = '🛍️ <span>' + t('liveServe') + '</span>' + (n > 1 ? '<b class="nb">' + bdi(String(n)) + '</b>' : '');
  if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; }
  b.classList.toggle('on', !!on && !ROOM.edit);
}
async function liveServe(w, helper, co) {                                // co = the checkout the kid just did (checkout.js), helper = Adam served
  const p = S.cur, T = w && w.live; if (!p || !T || T.st !== (co ? 'paying' : 'wait')) return false;
  T.st = 'paying';
  const P = T.P, n0 = P.lines.length; P.lines = P.lines.filter(l => S.products.includes(l.x) && l.x.qty >= l.q + coHeld(l.x, w)); if (P.lines.length !== n0) P.bill = null;
  if (!P.lines.length) { T.st = 'mad'; liveBub(w, LOST_E.stock); liveFresh(w); liveLost(p, w.c, { why: 'stock', item: P.x.name, cat: P.x.cat }); return false; }
  const touchedP = new Set(), touchedC = new Set(), res = { orders: [], lost: [], cash: 0 }, now = Date.now();
  if (!P.bill) P.bill = cpuBill(p, w.c, P, Math.random, true);
  const o = cpuOrder(p, w.c, P, Math.random, today(), now, 'w' + uid(), touchedP, touchedC, res);
  o.walk = 1; o.seen = true; o.status = 'delivered'; o.chk = 1;
  if (co) coMath(p, o, co);
  if (helper) { o.h2 = 1; hlog(p, 'h2', 'c'); hlog(p, 'h2', 'o'); hlog(p, 'h2', 's', o.total); }
  deliver(o);
  S.orders.push(o);
  try {
    await commit(['products', 'customers', 'orders', 'profiles'], os => { touchedP.forEach(x => os.products.put(x)); touchedC.forEach(c => os.customers.put(c)); os.orders.put(o); os.profiles.put(p); });
  } catch (e) { failToast(e); await reloadCur(); render(); return false; }
  T.st = co ? 'thx' : 'paid'; T.o = o.id; w.bag = 1; liveBub(w, '🛍️' + (o.tip ? '💛' : '')); liveFresh(w);
  sfx.cha(); if (window.ROOM3D && ROOM3D.coins) ROOM3D.coins();
  const it = o.items.length > 1 ? o.items.length + ' ' + t('liveItems') : (o.items[0].qty > 1 ? o.items[0].qty + ' × ' : '') + esc(o.items[0].name);
  if (!co) toast((helper ? '🧑‍💼 ' : '🛍️ ') + t('liveSold', { c: esc(w.c.name), i: it, m: money(o.total) }) + ' · ⭐' + o.review.stars + (o.tip ? ' · 💛 ' + money(o.tip) : ''));
  if (!co) parrotSay('pThanks');
  render();
  return o;
}
Object.assign(ACT, {
  liveServe() {
    const w = liveWalkers().filter(q => q.live.st === 'wait').sort((a, b) => adamAt(S.cur, a) - adamAt(S.cur, b) || (a.live.qn || 0) - (b.live.qn || 0))[0];
    if (!w) return; return coOpen(w);
  }
});
const _liveShopAs = ACT.shopAs;
ACT.shopAs = function (d) {                     // tapping a customer who waits at the counter serves them (on their way: their shop opens, as before)
  const w = liveWalkers().find(q => q.c.id === d.id);
  if (w && w.live.st === 'wait') return coOpen(w);
  return _liveShopAs.call(ACT, d);
};

/* ---------- the robots order for delivery only while the shop is not watched ---------- */
const _liveCpuLive = cpuLive;
cpuLive = async function () {
  const p = S.cur;
  if (p && liveOn(p) && S.view === 'shop' && !document.hidden && (!$('#ov') || $('.co'))) {
    try { await arrivals(p); await billsRun(p); if (p.cpu) p.cpu.last = Math.max(p.cpu.last || 0, Date.now()); await saveP(); } catch (e) { console.error(e); }
    return;
  }
  return _liveCpuLive.apply(this, arguments);
};
