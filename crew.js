'use strict';
/* v48: the helpers do real work, and the kid sees it.
   Adam (h2, second till): his own queue (every second customer). He scans, checks the bill, takes the money; about one bill in five looks strange
   to him and he asks the kid to look at it (after a while he goes on alone). Between customers he checks and packs every second online order.
   Sara (h1): fills a shelf when it is down to the kid's number (2, 5 or 8 left): she fetches the box and the shelf is full when she gets there.
   When the warehouse has none left she says so. Both can be trained twice (faster). What they did and earned today is on their card. */
const TRAIN = [12, 30], TR_SPEED = [1, 1.4, 1.9], SARA_RULES = [2, 5, 8], ADAM_ASK = .22;
const crewLv = (p, id) => Math.max(0, Math.min(2, (helperOf(p, id) || {}).tr | 0)), crewRate = (p, id) => TR_SPEED[crewLv(p, id)];
const crewCalm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const crewLive = p => liveOn(p) && S.cur === p && S.view === 'shop' && !document.hidden && !ROOM.edit && !!$('#room') && !crewCalm();
function crewBub(id, e) { const b = $(id === 'h1' ? '.rhelper' : '.radam'); if (!b) return; let q = b.querySelector('.hb'); if (!q) { q = document.createElement('span'); q.className = 'hb'; b.appendChild(q); } if (q.textContent !== e) q.textContent = e; q.classList.toggle('on', !!e); if (id === 'h2' && window.ROOM3D && ROOM3D.adamWork) ROOM3D.adamWork(['🔦', '🧾', '📦'].includes(e)); }

/* ---------- Adam ---------- */
const adamAt = (p, w) => helperWorks(p, 'h2') && w.k % 2 === 1;
function adamServe(p, w, dt) {                    // from liveTick, while his customer waits at the second till
  const T = w.live; if (liveWalkers().some(q => q !== w && adamAt(p, q) && ['wait', 'ask', 'paying'].includes(q.live.st) && (q.live.qn || 0) < (T.qn || 0))) return;      // v49: who came first is served first
  if (S.adam && S.adam !== w && liveWalkers().includes(S.adam) && ['wait', 'ask'].includes(S.adam.live.st)) return;      // one after the other
  S.adam = w; const n = T.P.lines.reduce((a, l) => a + l.q, 0), A = T.ad = T.ad || { t: 0, ask: !(S.adamAsk > Date.now()) && Math.random() < ADAM_ASK };
  if (T.st !== 'wait') return; A.t += dt * (A.q ? 1 : crewRate(p, 'h2'));
  if (A.q) {                                      // he asked: the kid has 25 seconds, then he does it alone
    if (A.t > 25000) { A.q = 0; A.ask = false; A.t = 9e9; } else { crewBub('h2', '❓'); return; }
  }
  const t1 = 900 * n + 900, t2 = t1 + 1300;
  if (A.t < t1) { crewBub('h2', '🔦'); return; }
  if (A.ask) { A.ask = false; A.q = 1; A.t = 0; S.adamAsk = Date.now() + 90000; liveBub(w, '🧾❓'); crewBub('h2', '❓'); sfx.pop(); toast('🧑‍💼 ' + t('adAsk', { n: esc(helperName(p, 'h2')) })); return; }
  if (A.t < t2) { crewBub('h2', '🧾'); if (A.s !== 2) { A.s = 2; liveBub(w, '💵'); sfx.beep(); } return; }
  S.adam = null; crewBub('h2', ''); liveServe(w, true);
}
const adamAsking = () => liveWalkers().find(w => w.live.st === 'wait' && w.live.ad && w.live.ad.q);
function adamThanks(w, C) {                       // the kid looked at the bill for him
  const p = S.cur, T = w.live; T.st = 'wait'; T.co = null; T.ad = { t: 9e9, ask: false };
  p.st.math += C.ok; p.st.mq += C.asked; p.hist = (p.hist || []).concat(C.res).slice(-20); if (C.ok) { addXp(6); track('math', 1); }
  toast('🧑‍💼 ' + t(C.good ? 'adThx' : 'adOk'), C.good ? '🌟' : '🧾'); S.adam = null; crewBub('h2', ''); liveServe(w, true);
}
/* he packs every second online order: at once for those that came while the app was closed, one now and then while the kid watches */
const adamTodo = p => helperWorks(p, 'h2') ? S.orders.filter(o => o.src === 'cpu' && !o.vip && o.status === 'ordered' && o.n % 2 === 1 && !(o.cmp && !o.cmp.done)) : [];
async function adamPack(p, max) {
  const L = adamTodo(p).slice(0, max || 99); if (!L.length) return 0;
  L.forEach(o => { o.status = 'packed'; o.by = 'h2'; if (!o.chk && feat(p, 'invoice')) o.chk = 'ok'; });
  hlog(p, 'h2', 'p', L.length); hlog(p, 'h2', 'c', L.length);
  try { await commit(['orders', 'profiles'], os => { L.forEach(o => os.orders.put(o)); os.profiles.put(p); }); } catch (e) { failToast(e); await reloadCur(); render(); return 0; }
  return L.length;
}

/* ---------- Sara ---------- */
const saraRule = p => { const r = +(helperOf(p, 'h1') || {}).rule; return SARA_RULES.includes(r) ? r : 5; };
const SARA_JOB = new Map();                       // product -> when she went for it
function saraFill(p) {
  const now = Date.now(); for (const [id, at] of SARA_JOB) if (now - at > 90000) SARA_JOB.delete(id);
  S.products.filter(x => x.qty <= saraRule(p) && inWh(x) > 0 && displayed(x) && !SARA_JOB.has(x.id)).sort((a, b) => a.qty - b.qty).slice(0, 3 - SARA_JOB.size > 0 ? 3 - SARA_JOB.size : 0).forEach(x => {
    if (!(window.ROOM3D && ROOM3D.sara && ROOM3D.sara('fill', { pid: x.id, rate: crewRate(p, 'h1'), cb: () => saraDone(p, x.id) }))) return;
    SARA_JOB.set(x.id, now); crewBub('h1', '📦');
  });
}
async function saraDone(p, id) {                  // she is at the shelf
  SARA_JOB.delete(id); if (S.cur !== p) return; const x = S.products.find(q => q.id === id), n = x ? shelfFill(x) : 0; if (!SARA_JOB.size) crewBub('h1', ''); if (!n) return;
  hlog(p, 'h1', 'f'); hlog(p, 'h1', 'n', n); await saveStock([x], true); sfx.pop(); if (S.view === 'shop' && !ROOM.edit) render();
}
/* shelves that run low while the warehouse has none (and none is on its way) */
const saraEmpty = p => helperWorks(p, 'h1') ? S.products.filter(x => displayed(x) && x.qty <= Math.min(3, saraRule(p)) && inWh(x) < 1 && !(p.inbox || []).some(o => o.x === x.id)) : [];
function saraTell(p) {                            // once a day for each product
  const h = helperOf(p, 'h1'), L = saraEmpty(p); if (!h) return; if (!SARA_JOB.size) crewBub('h1', L.length ? '❗' : '');
  const d = today(); if (!h.told || h.told.d !== d) h.told = { d, ids: [] }; const nw = L.filter(x => !h.told.ids.includes(x.id)); if (!nw.length) return;
  h.told.ids = h.told.ids.concat(nw.map(x => x.id)).slice(-60); toast('🧑‍🔧 ' + t('saNone', { n: esc(helperName(p, 'h1')), i: esc(nw[0].name) + (nw.length > 1 ? ' ' + bdi('+' + (nw.length - 1)) : '') }), '📦'); saveP();
}

/* ---------- the clock (from liveTick, 4 times a second) ---------- */
function crewTick(p, now) {
  if (!staffOn(p) || ROOM.edit) return;
  if (now - (S.crewT || 0) < 1500) return; S.crewT = now;
  if (helperWorks(p, 'h1')) { if (crewLive(p)) saraFill(p); if (!$('#ov')) saraTell(p); }
  if (helperWorks(p, 'h2') && !$('#ov') && !liveWalkers().some(w => adamAt(p, w) && ['wait', 'paying'].includes(w.live.st))) {
    if (S.adamP && now > S.adamP) { S.adamP = 0; adamPack(p, 1).then(n => { if (n) { toast('🧑‍💼 ' + t('adPacked', { n: esc(helperName(p, 'h2')) }), '📦'); if (S.view === 'shop' && !ROOM.edit) render(); } }); crewBub('h2', ''); }
    else if (!S.adamP && adamTodo(p).length) { S.adamP = now + 9000 / crewRate(p, 'h2'); crewBub('h2', '📦'); }
    else if (!S.adamP) crewBub('h2', '');
  }
}
const _crewCatch = cpuCatchUp;
cpuCatchUp = async function (p) { const r = await _crewCatch.apply(this, arguments); if (r && r.orders && r.orders.length && p && !crewLive(p)) await adamPack(p); return r; };

/* ---------- their cards: today, the rule, training ---------- */
const crewDay = p => (p.hlog || {})[gameDay(p)] || {};
function crewCard(p, id) {                        // in staffHtml, for a helper who is hired
  const h = helperOf(p, id), D = crewDay(p), lv = crewLv(p, id), row = (e, k, v) => '<span>' + e + ' ' + t(k) + ' <b>' + v + '</b></span>';
  const did = id === 'h2' ? row('🛍️', 'crServed', D.h2o || 0) + row('🧾', 'crBills', D.h2c || 0) + row('📦', 'crPacked', D.h2p || 0) + row('🪙', 'crTook', money(D.h2s || 0)) : row('📦', 'sdFill', D.h1f || 0) + row('🚚', 'sdUnload', D.h1u || 0) + row('📮', 'sdLoad', D.h1l || 0);
  return '<div class="crday"><b>' + t('today') + '</b>' + did + '</div>' +
    (id === 'h1' ? '<div class="crrule"><small>' + t('saRule') + '</small><div class="seg">' + SARA_RULES.map(n => '<button class="' + (saraRule(p) === n ? 'sel' : '') + '" data-act="saraSet" data-v="' + n + '">' + t('saLeft', { n }) + '</button>').join('') + '</div></div>' : '') +
    '<div class="crtrain"><span>🎓 ' + '⭐'.repeat(lv + 1) + '<i>' + '⭐'.repeat(2 - lv) + '</i> <small>' + t(lv < 2 ? 'crFast' : 'crBest') + '</small></span>' + (lv < 2 ? '<button class="btn sm blue" data-act="trainHelper" data-id="' + id + '">' + t('crTrain') + ' · ' + money(lp(TRAIN[lv])) + '</button>' : '') + '</div>';
}
function adamDayHtml() {
  const p = S.cur, D = crewDay(p), n = helperName(p, 'h2'), rows = [['🛍️', 'crServed', D.h2o || 0], ['🧾', 'crBills', D.h2c || 0], ['📦', 'crPacked', D.h2p || 0], ['🪙', 'crTook', money(D.h2s || 0)], ['💸', 'crWage', money(wageOf('h2'))]];
  return '<h2>🧑‍💼 ' + t('saraDay', { n: esc(n) }) + '</h2>' + rows.map(([e, k, v]) => '<div class="tot"><span>' + e + ' ' + t(k) + '</span><b>' + v + '</b></div>').join('') + '<div class="hintbox">💡 ' + t('adHint', { n: esc(n) }) + '</div><button class="btn ghost" data-act="staff">👥 ' + t('staffT') + '</button><button class="btn big" data-act="closeSheet">' + t('done') + '</button>';
}
function saraEmptyHtml(p) {                       // on Sara's day: what to buy
  const L = saraEmpty(p); return !L.length ? '' : '<h3 class="sech">❗ ' + t('saList') + '</h3>' + L.slice(0, 6).map(x => '<div class="tot"><span>' + catEmoji(x.cat) + ' ' + esc(x.name) + ' ' + bdi('×' + x.qty) + '</span><button class="btn sm blue" style="width:auto;margin:0" data-act="restock" data-id="' + x.id + '">🚚 ' + t('saBuy') + '</button></div>').join('');
}
Object.assign(ACT, {
  adamDay() { const w = adamAsking(); sfx.pop(); if (w) { toastClear(); coOpen(w, 'adam'); return; } sheet(adamDayHtml()); },
  async saraSet(d) { const p = S.cur, h = helperOf(p, 'h1'); if (!h || !SARA_RULES.includes(+d.v)) return; h.rule = +d.v; sfx.pop(); await saveP(); sheet(staffHtml()); render(); },
  async trainHelper(d) {
    const p = S.cur, h = helperOf(p, d.id), lv = h ? crewLv(p, d.id) : 2; if (!h || lv > 1) return; const c = lp(TRAIN[lv]);
    if (p.cash < c) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, c, 'wage'); h.tr = lv + 1; sfx.star(); await saveP(); render(); sheet(staffHtml()); toast(t('crDone', { n: esc(helperName(p, d.id)) }), '🎓');
  },
});
