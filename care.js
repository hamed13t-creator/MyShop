'use strict';
/* v49: customers are people, not just sales.
   1 They remember (c.mem = { h: hearts 0 to 5, last: what happened last time, item }): quick and right service gives a heart; a long wait, a sold out
     shelf or a wrong bill takes one. Next time they say so at the till. Customers with many hearts come more often and leave a small tip; one who
     found a thing sold out looks for it again when it is back.
   2 Now and then one asks for help (❓ over their head, tap them): "Where are the toys?", "Do you have something cheaper?", "I have $10, what can
     I buy?", "How many can I buy?". A right answer makes a heart and a sale. Nobody answers: they go on alone, nothing is lost. */
const CARE = { ask: .3, at: .11, wait: 22000, fast: 22000, slow: 36000, h0: 2, tip: 5 };

/* ---------- what they remember ---------- */
const careMem = c => c && isObj(c.mem) ? c.mem : { h: CARE.h0, last: '' };
const careH = c => Math.max(0, Math.min(5, careMem(c).h | 0));
const careHearts = c => '<span class="chearts" aria-label="' + t('careH', { n: careH(c) }) + '">' + [1, 2, 3, 4, 5].map(i => '<i' + (i <= careH(c) ? ' class="on"' : '') + '>♥</i>').join('') + '</span>';
function careSet(c, dh, last, item) {
  if (!c || !S.customers.includes(c)) return; c.mem = { h: Math.max(0, Math.min(5, careH(c) + dh)), last, item: item || '', t: Date.now() };
  DB.put('customers', c).catch(e => console.error(e));
}
/* served: how was it? T.ww = how long they waited in all, C = the kid's checkout (Adam has none) */
function careServed(w, C) {
  const T = w.live, ww = T.ww || 0, miss = C && (C.miss || C.res.includes(0)); if (ww > CARE.slow) careSet(w.c, -1, 'slow'); else if (miss) careSet(w.c, 0, 'wrong'); else careSet(w.c, ww < CARE.fast ? 1 : 0, 'good');
}
const _careServe = liveServe;
liveServe = async function (w, helper, co) { const o = await _careServe.apply(this, arguments); if (o && w && w.live) careServed(w, co); return o; };
const _careLost = liveLost;
liveLost = function (p, c, l) { _careLost.apply(this, arguments); if (l.why === 'wait') careSet(c, -1, 'wait'); else if (l.why === 'stock') careSet(c, -1, 'sold', l.item); };
/* the first thing they say at the till */
function careHello(c) {
  const m = careMem(c), k = m.last; if (!k) return t('coHello');
  const back = k === 'sold' && S.products.some(x => x.name === m.item && x.qty > 0);
  return k === 'good' ? t(careH(c) >= 4 ? 'careLove' : 'careGood') : t(back ? 'careBack' : 'care_' + k, { i: esc(m.item || '') });
}
const careTip = o => { const c = o.walk && S.customers.find(q => q.id === o.cid); return c && careH(c) >= 4 ? CARE.tip : 0; };      // percent
/* who comes in next: happy customers more often */
function carePick(free) {
  const W = free.map(c => 1 + careH(c) * .35); let r = Math.random() * W.reduce((a, b) => a + b, 0); for (let i = 0; i < free.length; i++) { r -= W[i]; if (r <= 0) return free[i]; } return free[free.length - 1];
}
/* something was sold out last time and is on the shelf again: that is what they came for */
function careWants(c, SHOW) { const m = careMem(c); if (m.last !== 'sold' || !m.item) return SHOW; const x = SHOW.find(q => q.name === m.item && q.qty > 0); return x ? [x] : SHOW; }

/* ---------- asking for help ---------- */
const careFree = x => x.qty - coHeld(x) >= 1;
function careNew(p, P) {                          // a question about what they want (P from cpuPick), or null
  const SHOW = onShow().filter(careFree), x = P.x, u = unitLocal(x), shuf = a => a.map(v => [Math.random(), v]).sort((q, r) => q[0] - r[0]).map(q => q[1]), kinds = [];
  const cats = [...new Set(SHOW.map(q => q.cat))].filter(k => k !== x.cat), cheap = SHOW.filter(q => q !== x && unitLocal(q) < u - 1e-9), dear = SHOW.filter(q => q !== x && unitLocal(q) >= u - 1e-9);
  if (cats.length) kinds.push('where', 'where'); if (cheap.length && dear.length) kinds.push('cheap');
  const lim = niceUp(u), over = SHOW.filter(q => unitLocal(q) > lim + 1e-9); if (feat(p, 'sum') && over.length) kinds.push('fit');
  if (feat(p, 'sum') && x.cat !== 'lux' && x.qty >= 2) kinds.push('count');
  if (!kinds.length) return null; const k = kinds[Math.floor(Math.random() * kinds.length)], A = { k, tries: 0, t: 0 };
  if (k === 'where') { A.opt = shuf([x].concat(shuf(cats).slice(0, 2).map(c => shuf(SHOW.filter(q => q.cat === c))[0]))); A.ok = q => q.cat === x.cat; }
  if (k === 'cheap') { A.opt = shuf([shuf(cheap)[0]].concat(shuf(dear).slice(0, 2))); A.ok = q => unitLocal(q) < u - 1e-9; A.buy = 1; }
  if (k === 'fit') { A.lim = lim; A.opt = shuf([x].concat(shuf(over).slice(0, 2))); A.ok = q => unitLocal(q) <= lim + 1e-9; A.buy = 1; }
  if (k === 'count') { const n = Math.min(x.qty, 2 + Math.floor(Math.random() * 3)), need = rnd(u * n); A.n = n; A.lim = [niceUp(need), Math.ceil(need + .01), need].find(v => v >= need && v < u * (n + 1) - 1e-9); A.opt = shuf([n, n + 1, n > 2 && Math.random() < .5 ? n - 1 : n + 2]); A.ok = q => q === n; A.buy = 1; }
  A.x = x; return A;
}
const careSay = A => t('careQ_' + A.k, { c: '<b>' + catEmoji(A.x.cat) + ' ' + t('cat_' + A.x.cat) + '</b>', i: '<b>' + esc(A.x.name) + '</b>', p: '<b>' + fmt(unitLocal(A.x)) + '</b>', m: '<b>' + fmt(A.lim || 0) + '</b>' });
const careCan = p => !window.__noCare && !(typeof gdOn === 'function' && gdOn(p)) && !$('#ov') && !liveWalkers().some(w => w.live.ask && !w.live.ask.done);
/* from liveTick, while they come in: true = they stand and wait for an answer */
function careTick(p, w, k, dt) {
  const T = w.live, A = T.ask; if (!A || A.done) return false; const at = A.k === 'where' ? CARE.at : LIVE_HOLD1;
  if (k < at) return false;
  if (!A.on) { A.on = 1; liveBub(w, '❓'); sfx.pop(); liveFresh(w); if (!$('#ov')) toast(t('careTap', { n: esc(w.c.name) }), '❓'); }
  T.hold = 1; w.t0 = performance.now() - at * w.dur; const open = !!$('#ov .care') && S.care === w; if (!open) A.t += dt;
  if (A.t > CARE.wait) careGo(w, '🤷'); return true;
}
function careGo(w, e) { const T = w.live; T.ask.done = 1; T.hold = 0; T.at = 0; liveBub(w, e || catEmoji(T.P.x.cat)); liveFresh(w); if (S.care === w) { S.care = null; if ($('#ov .care')) closeSheet(); } }
function careOpen(w) { S.care = w; toastClear(); sfx.pop(); sheet(careHtml()); return true; }
function careHtml() {
  const w = S.care, A = w.live.ask, num = A.k === 'count', tag = A.k !== 'where';
  return '<div class="care"><div class="cotop">' + cface(w.c, 52) + '<div class="cosay"><small>' + esc(w.c.name) + ' ' + careHearts(w.c) + '</small>' + careSay(A) + '</div></div><div class="careopt' + (num ? ' num' : '') + '">' +
    A.opt.map((q, i) => '<button data-act="careAns" data-i="' + i + '"' + ((A.no || []).includes(i) ? ' disabled' : '') + '>' + (num ? '<b class="cn">' + bdi(String(q)) + '</b>' : '<span>' + imgOrPh(q, 34) + '</span><b>' + esc(q.name) + '</b>' + (tag ? '<em>' + fmt(unitLocal(q)) + '</em>' : '')) + '</button>').join('') + '</div>' +
    (A.msg ? '<p class="comsg no">' + A.msg + '</p>' : '<p class="muted small center">' + t('careH_' + (num ? 'n' : 'p')) + '</p>') + '</div>';
}
Object.assign(ACT, {
  careAns(d) {
    const w = S.care, p = S.cur, A = w && w.live.ask; if (!A || A.done || !liveWalkers().includes(w)) { closeSheet(); return; }
    const i = +d.i, q = A.opt[i]; if (q == null) return;
    if (!A.ok(q)) {
      A.tries++; sfx.err(); (A.no = A.no || []).push(i); A.msg = t('careNo_' + A.k, { i: esc(q.name || ''), p: q.name ? fmt(unitLocal(q)) : '', c: q.cat ? t('cat_' + q.cat) : '', n: bdi(String(q)), m: fmt(A.lim || 0), s: num2(A, q) });
      sheet(careHtml()); return;
    }
    const good = !A.tries; if (A.k !== 'where') { qrec(p, 'sum', good ? 1 : 0); p.st.mq++; if (good) p.st.math++; }
    if (A.buy) { const x = A.k === 'count' ? A.x : q, P = w.live.P; P.x = x; P.cat = x.cat; P.lines = [{ x, q: A.k === 'count' ? A.n : 1 }]; P.bill = null; w.live.pid = x.id; }
    if (good) { careSet(w.c, 1, 'help'); addXp(6); track('math', 1); sfx.star(); } else sfx.pop();
    careGo(w, '💡'); toast(t(good ? 'careThx' : 'careOk', { n: esc(w.c.name) }), good ? '❤️' : '🙂'); saveP();
  },
});
const num2 = (A, q) => A.k === 'count' ? fmt(rnd(unitLocal(A.x) * q)) : '';
const _careShopAs = ACT.shopAs;
ACT.shopAs = function (d) { const w = liveWalkers().find(q => q.c.id === d.id); if (w && w.live.ask && w.live.ask.on && !w.live.ask.done) return careOpen(w); return _careShopAs.apply(ACT, arguments); };

/* ---------- the customer's page and list ---------- */
const _careInfo = cpuInfoHtml;
cpuInfoHtml = function (c) { const h = _careInfo.apply(this, arguments), m = careMem(c); return h.replace('<div class="tot">', '<div class="tot"><span>' + t('careT') + '</span><b>' + careHearts(c) + '</b></div>' + (m.last ? '<p class="muted small center">' + t('careL_' + m.last, { i: esc(m.item || '') }) + '</p>' : '') + '<div class="tot">'); };
