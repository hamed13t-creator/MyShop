'use strict';
/* v48: the checkout, like in a real shop. Serve opens it: 1 scan the things on the counter, 2 check the bill (from Explorer up: sometimes a
   line or the total is wrong), 3 take the money (a card, the exact money, or a banknote: the kid gives the change out of the drawer),
   4 put it all in the bag and say "Thank you for shopping with us!". The sale is saved with the bag, all at once (liveServe in live.js).
   Closing it half way is safe: the customer waits, and Serve goes on at the same step. Adam asks the kid to check a bill with the same screen
   (mode 'adam': only step 2). */
const CO_STEPS = ['scan', 'check', 'pay', 'bag'], CO_E = { scan: '🔦', check: '🧾', pay: '💵', bag: '🛍️' };
const coCur = () => { const w = S.co && liveWalkers().find(q => q.live.co === S.co); return w || null; };
function coHeld(x, not) {                         // units of x that lie on the counter in an open checkout: nobody else can buy them
  return liveWalkers().reduce((a, w) => a + (w !== not && w.live.co && w.live.st === 'paying' ? w.live.P.lines.filter(l => l.x === x).reduce((q, l) => q + l.q, 0) : 0), 0);
}

/* ---------- the bill, sometimes with a mistake ---------- */
function coNew(w, mode) {
  const p = S.cur, P = w.live.P, B = P.bill = P.bill || cpuBill(p, w.c, P, Math.random, true);
  const C = { mode: mode || '', step: 'scan', units: [], got: 0, rows: P.lines.map(l => ({ n: l.x.name, x: l.x, q: l.q, u: unitLocal(l.x), pq: l.q, pu: unitLocal(l.x) })), total: B.total, pt: B.total, bad: null, tries: 0, msg: '', ok: 0, asked: 0, res: [], give: [] };
  P.lines.forEach(l => { for (let i = 0; i < l.q; i++) C.units.push(l.x); });
  C.stages = CO_STEPS.filter(s => s !== 'check' || feat(p, 'sum')); if (mode) { C.stages = ['check']; C.step = 'check'; }
  if (C.stages.includes('check') && Math.random() < (mode ? .7 : .4)) coMistake(p, C, B);
  const r = Math.random(); C.pay = r < .25 ? 'card' : r < .4 ? 'exact' : 'cash'; C.note = niceUp(C.total); C.change = rnd(C.note - C.total); if (C.change < minUnit()) C.pay = 'exact';
  return C;
}
function coMistake(p, C, B) {
  const kinds = ['price', 'qty', 'extra'].concat(C.units.length > 1 || feat(p, 'pct') ? ['total'] : []), k = kinds[Math.floor(Math.random() * kinds.length)], i = Math.floor(Math.random() * C.rows.length), R = C.rows[i], off = 1 - (B.pct || 0) / 100;
  if (k === 'total') { C.pt = rnd(C.total + Math.max(minUnit(), nice(C.total * .1))); C.bad = 'total'; return; }
  const other = k === 'extra' && S.products.find(x => !C.units.includes(x) && x.name); let d;
  if (other) { d = unitLocal(other); C.rows.push({ n: other.name, x: other, q: 0, u: d, pq: 1, pu: d }); C.bad = C.rows.length - 1; }
  else if (k === 'price') { d = Math.max(minUnit(), nice(R.u * .5)); R.pu = rnd(R.u + d); d = rnd(d * R.q); C.bad = i; }
  else { d = R.u; R.pq = R.q + 1; C.bad = i; }
  C.pt = rnd(C.total + d * off);
}
const coBadTxt = C => { if (C.bad === 'total') return t('coBadTotal'); const R = C.rows[C.bad]; return t(R.q === 0 ? 'coBadExtra' : R.pq !== R.q ? 'coBadQty' : 'coBadPrice', { i: esc(R.n), q: R.q, p: fmt(R.u) }); };

/* ---------- opening, going on, closing ---------- */
function coOpen(w, mode) {
  const p = S.cur, T = w && w.live; if (!p || !T || !['wait', 'ask'].includes(T.st)) return false;
  const L = T.P.lines.filter(l => S.products.includes(l.x) && l.x.qty >= l.q + coHeld(l.x, w));
  if (!L.length) { T.st = 'wait'; T.co = null; return liveServe(w); }                       // sold out meanwhile: they leave (live.js says why)
  if (L.length !== T.P.lines.length) { T.P.lines = L; T.P.bill = null; T.co = null; }
  if (!T.co || T.co.mode !== (mode || '')) T.co = coNew(w, mode);
  T.st = 'paying'; S.co = T.co; liveFresh(w); liveServeSync(false); sfx.pop(); coDraw(); return true;
}
function coTick(w) {                              // from liveTick while they pay: the kid closed the screen
  const T = w.live, C = T.co, open = !!$('#ov .co') && S.co === C;
  if (T.st === 'thx') { if (!open || Date.now() - T.thx > 25000) coBye(w); return; }
  if (C && open && Date.now() - (C.dt || 0) > 9000 && (C.step !== 'check' || C.tries || C.found)) { C.dt = Date.now(); todHint(coHintEl()); }      // no tap for a while: the next thing glows
  if (!C || open || C.busy) return;
  if (S.co === C) S.co = null; T.st = 'wait'; T.wt = 0;
  if (C.mode) { T.co = null; T.ad = null; liveBub(w, '🧾'); } liveFresh(w);
}
function coBye(w) { const T = w.live; if (T.st !== 'thx') return; T.st = 'paid'; if (S.co === T.co) S.co = null; T.co = null; liveBub(w, '👋'); liveFresh(w); parrotSay('pThanks'); }
function coStep(C, s) { C.step = s; C.msg = ''; C.tries = 0; C.at = Date.now(); if (S.co === C && $('#ov .co')) coDraw(); }
const coNextStep = C => coStep(C, C.stages[C.stages.indexOf(C.step) + 1] || 'bag');
function coMath(p, o, C) {                        // the right answers count like in the other bills
  p.st.math += C.ok; p.st.mq += C.asked; p.hist = (p.hist || []).concat(C.res).slice(-20); if (C.ok) { addXp(4 * C.ok); track('math', C.ok); } if (C.chg) track('change', 1);
  o.pay = C.pay; o.co = 1;
}
function coAns(C, k, ok) { C.asked++; C.res.push(ok ? 1 : 0); if (ok) C.ok++; qrec(S.cur, k, ok ? 1 : 0); }

/* ---------- the money drawer ---------- */
function coCoins(C) {                             // the coins and notes in the drawer: those this change can need, at most 12
  const u = minUnit(), all = []; for (let e = u; e <= 1e8; e *= 10) [1, 2, 5].forEach(m => { const v = rnd(m * e); if (v <= C.change + 1e-9) all.push(v); });
  const need = coGreedy(C.change, all), from = Math.max(0, Math.min(all.indexOf(Math.min(...need)), all.length - 4)); return all.slice(from).slice(-12);
}
function coGreedy(v, L) { const out = []; for (const c of L.slice().sort((a, b) => b - a)) while (v >= c - 1e-9 && out.length < 40) { out.push(c); v = rnd(v - c); } return out; }
const coGiven = C => rnd(C.give.reduce((a, v) => a + v, 0));
const coIsNote = v => v >= (minUnit() === 1 ? 200 : 5);
const coMoney = v => '<i class="' + (coIsNote(v) ? 'cnote' : 'ccoin') + '">' + bdi(new Intl.NumberFormat(LOC()).format(v)) + '</i>';

/* ---------- the screen ---------- */
function coDraw() { S.co.dt = Date.now(); sheet(coHtml()); }
function coHtml() {
  const C = S.co, w = coCur(); if (!C || !w) return '';
  const c = w.c, s = C.step, st = C.stages, on = st.indexOf(s), say = C.mode ? t('coAsk') : s === 'scan' ? careHello(c) : t({ scan: 'coHello', check: 'coCheckS', pay: 'coPay_' + C.pay, bag: 'coBagS', bye: 'coByeS' }[s]);
  const who = C.mode ? '<b class="coad">' + helperPic(S.cur, 'h2') + '</b>' : cface(c, 52);
  const dots = C.mode ? '' : '<div class="codots">' + st.map((k, i) => '<i class="' + (s === 'bye' || i < on ? 'ok' : i === on ? 'on' : '') + '">' + CO_E[k] + '</i>').join('') + '</div>';
  return '<div class="co" data-s="' + s + '"><div class="cotop">' + who + '<div class="cosay"><small>' + esc(C.mode ? helperName(S.cur, 'h2') : c.name) + (C.mode ? '' : ' ' + careHearts(c)) + '</small>' + say + '</div>' + (s === 'bye' ? '' : '<button class="ibtn" data-act="closeSheet" aria-label="' + t('coClose') + '">' + ic('x') + '</button>') + '</div>' + dots +
    (s === 'bye' ? coByeHtml(C, w) : s === 'bag' ? coBagHtml(C) : '<div class="cobody">' + (s === 'pay' ? coPayHtml(C, c) : coBelt(C)) + coBillHtml(C) + '</div>') + coActHtml(C) + '</div>';
}
function coBelt(C) {                              // the things on the counter, each with its price tag
  return '<div class="cobelt">' + C.units.map((x, i) => '<button class="coit' + (C.step === 'check' || (C.sc || []).includes(i) ? ' ok' : '') + '" data-act="coScan" data-i="' + i + '" aria-label="' + esc(x.name) + '"' + (C.step === 'scan' ? '' : ' disabled') + '><span>' + imgOrPh(x, 30) + '</span><b>' + esc(x.name) + '</b><em>' + fmt(unitLocal(x)) + '</em></button>').join('') + '</div>';
}
function coBillHtml(C) {
  const B = coCur().live.P.bill, s = C.step, scan = s === 'scan', fixed = s !== 'check' || C.found, row = (R, i) => {
    let q = fixed ? R.q : R.pq, u = fixed ? R.u : R.pu; if (scan) q = (C.sc || []).filter(k => C.units[k] === R.x).length; if (!q && !(C.found && C.bad === i)) return '';
    return '<button class="corow' + (C.found && C.bad === i ? ' fix' : '') + (C.hot === i ? ' hot' : '') + '" data-act="coRow" data-v="' + i + '"' + (s === 'check' && !C.found ? '' : ' disabled') + '><span>' + esc(R.n) + '</span><small>' + bdi(q + ' × ' + fmt(u)) + '</small><b>' + fmt(rnd(q * u)) + '</b></button>'; };
  const inf = (k, v) => '<div class="corow inf"><span>' + k + '</span><b>' + v + '</b></div>';
  const tot = fixed ? C.total : C.pt, more = scan ? '' : (B.free ? inf('🎁 ' + t('dealB2g1'), sgn('-', B.free)) : '') + (B.disc ? inf('🏷️ ' + t('coupon') + ' ' + bdi('-' + B.pct + '%'), sgn('-', B.disc)) : '') + (B.war ? inf('🛡️ ' + t('warLine'), sgn('+', B.war)) : '');
  return '<div class="cobill"><h3>' + esc(S.cur.shopName) + '</h3>' + (C.rows.map(row).join('') || '<p class="muted small">' + t('coEmpty') + '</p>') + more +
    (scan ? '' : '<button class="corow sum' + (C.found && C.bad === 'total' ? ' fix' : '') + (C.hot === 'total' ? ' hot' : '') + '" data-act="coRow" data-v="total"' + (s === 'check' && !C.found ? '' : ' disabled') + '><span>' + t('total') + '</span><b>' + fmt(tot) + '</b></button>') + '</div>';
}
function coPayHtml(C, c) {
  const head = '<div class="copay"><p>' + t('customerPays', { n: esc(c.name) }) + '</p>';
  if (C.pay === 'card') return head + '<div class="coterm' + (C.paid ? ' ok' : '') + '"><b>' + fmt(C.total) + '</b><span>' + (C.paid ? '✅' : '💳') + '</span></div></div>';
  if (C.pay === 'exact') return head + '<div class="cogave">' + coMoney(C.total) + '</div></div>';
  if (!feat(S.cur, 'change')) return head + '<div class="cogave">' + coMoney(C.note) + '</div><p>' + t('yourChange') + ' <b>' + fmt(C.change) + '</b></p></div>';
  return head + '<div class="cogave">' + coMoney(C.note) + '</div><div class="cogive"><span>' + t('coYouGive') + '</span><b>' + fmt(coGiven(C)) + '</b><button class="ibtn" data-act="coUndo" aria-label="' + t('coUndoL') + '"' + (C.give.length ? '' : ' disabled') + '>↩️</button></div>' +
    '<div class="codrawer">' + coCoins(C).map(v => '<button data-act="coCoin" data-v="' + v + '">' + coMoney(v) + '</button>').join('') + '</div></div>';
}
const coBagHtml = C => '<div class="cobag' + (C.packed ? ' in' : '') + '"><div class="cothings">' + C.units.slice(0, 6).map((x, i) => '<span style="--i:' + i + '">' + imgOrPh(x, 30) + '</span>').join('') + '</div><i>🛍️</i></div>';
/* v49: the till prints the receipt: what was bought, how it was paid, the change */
function coReceipt(C, o) {
  const p = S.cur, d = new Date(o.ts || Date.now()), l = (k, v, x) => '<div class="rl' + (x || '') + '"><span>' + k + '</span><b>' + v + '</b></div>', items = o.items || C.rows.filter(r => r.q).map(r => ({ name: r.n, qty: r.q, unit: r.u }));
  const paid = o.pay === 'card' ? l('💳 ' + t('rcCard'), fmt(o.total)) : l('💵 ' + t('rcCash'), fmt(o.pay === 'exact' ? o.total : C.note)) + (o.pay === 'cash' ? l(t('rcChange'), fmt(C.change)) : '');
  return '<div class="rcwrap"><div class="rcslot"></div><div class="rcpaper"><div class="receipt"><h3>' + esc(p.shopName) + '</h3><small>' + d.toLocaleDateString(LOC()) + ' · ' + bdi(d.toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' })) + ' · ' + t('rcNo', { n: bdi(String(o.n || 1)) }) + '</small>' +
    items.map(q => l((q.qty > 1 ? bdi(q.qty + ' ×') + ' ' : '') + bdi(esc(q.name)), fmt(rnd(q.qty * q.unit)))).join('') + (o.free ? l('🎁 ' + t('dealB2g1'), sgn('-', o.free)) : '') + (o.disc ? l('🏷️ ' + t('coupon'), sgn('-', o.disc)) : '') + (o.war ? l('🛡️ ' + t('warLine'), sgn('+', o.war)) : '') +
    l(t('total'), fmt(o.total), ' sum') + paid + '<p>' + t('rcThanks') + '</p><i class="rcbar"></i></div></div></div>';
}
function coByeHtml(C, w) {
  const o = S.orders.find(q => q.id === w.live.o) || { total: C.total }; return '<div class="cobye"><div class="cobag done"><i>🛍️</i><div class="costars">' + stars((o.review || {}).stars || 5) + '</div><p><b>' + sgn('+', o.total) + '</b>' + (o.tip ? ' · 💛 ' + sgn('+', o.tip) + ' ' + t('tip') : '') + (C.ok ? ' · ' + bdi('+' + 4 * C.ok + ' XP') + ' 🧮' : '') + '</p></div>' + coReceipt(C, o) + '</div>';
}
function coActHtml(C) {
  const s = C.step, big = (act, k, x) => '<button class="btn big cogo" data-act="' + act + '"' + (x || '') + '>' + k + '</button>', msg = C.msg ? '<p class="comsg ' + (C.msgOk ? 'ok' : 'no') + '">' + C.msg + '</p>' : '';
  if (s === 'scan') return '<div class="coact"><p class="muted">' + t('coScanH') + '</p></div>';
  if (s === 'check') return '<div class="coact">' + (msg || '<p class="muted">' + t('coCheckH') + '</p>') + (C.found ? big('coNext', t('next')) : big('coRight', '👍 ' + t('coRight'))) + '</div>';
  if (s === 'pay') return '<div class="coact">' + msg + (C.pay === 'card' ? big('coCard', '💳 ' + t('coCardB'), C.paid ? ' disabled' : '') : C.pay === 'exact' ? big('coPaid', '💵 ' + t('coTake')) : big('coGive', '💵 ' + t('coGiveB'), feat(S.cur, 'change') && !C.give.length ? ' disabled' : '')) + '</div>';
  if (s === 'bag') return '<div class="coact">' + big('coBag', '🛍️ ' + t('coBagB'), C.packed ? ' disabled' : '') + '</div>';
  return '<div class="coact">' + big('coThanks', '💬 ' + t('coThanks')) + '</div>';
}
/* what to tap next (the tour points at it; after a while it glows) */
function coHintEl() {
  const C = S.co; if (!C || !$('#ov .co')) return null; const s = C.step;
  if (s === 'scan') return $('#ov .coit:not(.ok)');
  if (s === 'check') return $(C.found || C.bad == null ? '#ov .cogo' : '#ov .corow[data-v="' + C.bad + '"]');
  if (s === 'pay' && C.pay === 'cash' && feat(S.cur, 'change')) { const d = rnd(C.change - coGiven(C)); if (d < -1e-9) return $('#ov [data-act=coUndo]'); if (d > 1e-9) { const v = coGreedy(d, coCoins(C))[0]; return $('#ov [data-act=coCoin][data-v="' + v + '"]'); } }
  return $('#ov .cogo:not([disabled])');
}

Object.assign(ACT, {
  coScan(d) {
    const C = S.co, i = +d.i; if (!C || C.step !== 'scan') return; C.sc = C.sc || []; if (C.sc.includes(i)) return;
    C.sc.push(i); sfx.beep(); coDraw();
    if (C.sc.length >= C.units.length && !C.busyS) { C.busyS = 1; setTimeout(() => { C.busyS = 0; if (C.step === 'scan') coNextStep(C); }, 550); }
  },
  coRow(d) {                                      // "this line is wrong"
    const C = S.co; if (!C || C.step !== 'check' || C.found) return; const v = d.v === 'total' ? 'total' : +d.v;
    if (v === C.bad) { coFound(C, C.tries < 2); return; }
    coWrong(C, t('coLineOk'));
  },
  coRight() {                                     // "the bill is right"
    const C = S.co; if (!C || C.step !== 'check' || C.found) return;
    if (C.bad == null) { coAns(C, 'invoice', C.tries < 2); sfx.star(); C.found = 1; C.msg = t('coYes'); C.msgOk = 1; coAfterCheck(C); return; }
    coWrong(C, t('coLook'));
  },
  coNext() { const C = S.co; if (C && C.step === 'check' && C.found) coCheckDone(C); },
  coCoin(d) { const C = S.co; if (!C || C.step !== 'pay' || C.give.length >= 40) return; C.give.push(+d.v); C.msg = ''; sfx.coin(); coDraw(); },
  coUndo() { const C = S.co; if (!C || !C.give.length) return; C.give.pop(); C.msg = ''; sfx.tick(); coDraw(); },
  coGive() {
    const C = S.co; if (!C || C.step !== 'pay' || C.pay !== 'cash') return;
    if (feat(S.cur, 'change')) {
      const d = rnd(coGiven(C) - C.change);
      if (Math.abs(d) > 1e-9) {
        C.tries++; sfx.err(); C.msgOk = 0;
        if (C.tries >= 2) { C.give = coGreedy(C.change, coCoins(C)); C.miss = 1; C.msg = t('coShow', { a: fmt(C.note), b: fmt(C.total), c: fmt(C.change) }); } else C.msg = t(d > 0 ? 'coTooMuch' : 'coTooFew');
        coDraw(); return;
      }
      coAns(C, 'change', !C.miss); if (!C.miss) C.chg = 1;
    }
    sfx.cha(); coNextStep(C);
  },
  coPaid() { const C = S.co; if (!C || C.step !== 'pay' || C.pay !== 'exact') return; sfx.cha(); coNextStep(C); },
  coCard() { const C = S.co; if (!C || C.step !== 'pay' || C.pay !== 'card' || C.paid) return; C.paid = 1; sfx.beep(); coDraw(); setTimeout(() => { if (C.step === 'pay') { sfx.cha(); coNextStep(C); } }, 700); },
  async coBag() {                                 // in the bag: now the sale is saved
    const C = S.co, w = coCur(); if (!C || !w || C.step !== 'bag' || C.packed) return; C.packed = 1; C.busy = 1; sfx.whoosh(); coDraw();
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; await new Promise(r => setTimeout(r, calm ? 50 : 750));
    const o = await liveServe(w, false, C); C.busy = 0;
    if (!o) { if (S.co === C) S.co = null; w.live.co = null; if ($('#ov .co')) closeSheet(); return; }
    w.live.thx = Date.now(); coStep(C, 'bye');
  },
  coThanks() {
    const w = coCur(); if (!w || w.live.st !== 'thx') return; sfx.star(); todVoice(t('coThanks'), S.lang); coBye(w); closeSheet();
  },
});
function coWrong(C, msg) {
  C.tries++; sfx.err(); C.msgOk = 0; C.msg = msg;
  if (C.tries >= 2) { if (C.bad == null) { C.msg = t('coWasOk'); } else { coFound(C, false); return; } }
  coDraw();
}
function coFound(C, ok) {                         // the mistake is found (or shown after two tries): the bill is put right
  coAns(C, 'invoice', ok); C.found = 1; C.msgOk = ok ? 1 : 0; C.msg = (ok ? '🔍 ' + t('coGood') + ' ' : '') + coBadTxt(C); ok ? sfx.star() : sfx.tick(); if (C.mode) C.good = ok; coDraw();
}
function coAfterCheck(C) { if (C.mode) C.good = C.tries < 2; coDraw(); setTimeout(() => { if (C.step === 'check' && S.co === C && $('#ov .co')) coCheckDone(C); }, 900); }
function coCheckDone(C) {
  if (!C.mode) return coNextStep(C);
  const w = coCur(); if (w) { S.co = null; closeSheet(); adamThanks(w, C); }          // Adam's customer: he goes on (crew.js)
}
