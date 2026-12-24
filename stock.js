'use strict';
/* MyShop v13: shelf stock and the warehouse, and suppliers.
   x.qty = units on the shelf (what customers can buy, at most SHELF_MAX); x.wh = units in the warehouse.
   The kid refills a shelf from the warehouse (automatic at Starter) and buys from one of three suppliers
   when the warehouse runs low. Supplier deliveries wait in p.inbox until their day. */

const SHELF_MAX = 10;
const WH_CAP = [60, 80, 100, 150, 200];                 // warehouse size, by shop level (tierIx)
const whRacks = p => (staffOn(p) && p.wh ? p.wh.racks | 0 : 0);
const whCap = p => WH_CAP[tierIx(p)] + whRacks(p) * RACK.box;     // v24: each rack the kid buys holds 60 more
const inWh = x => x.wh || 0;
const pendingN = p => (p.inbox || []).reduce((a, o) => a + o.n, 0);
const whUsed = p => S.products.reduce((a, x) => a + inWh(x), 0) + pendingN(p);
const displayed = x => !feat(S.cur, 'room') || whereOf(x) !== 's';

/* old saves: anything above 10 on a shelf moves to the warehouse; items kept in the warehouse hold nothing on a shelf */
function normStock() {
  const ch = [];
  for (const x of S.products) {
    let c = false;
    if (x.wh == null) { x.wh = Math.max(0, x.qty - SHELF_MAX); x.qty = Math.min(x.qty, SHELF_MAX); c = true; }
    if (x.qty > 0 && !displayed(x)) { x.wh += x.qty; x.qty = 0; c = true; }
    if (x.fig != null && x.qty < 1 && x.wh > 0 && typeof isTod === 'function' && isTod() && displayed(x)) { x.qty = 1; x.wh--; c = true; }   // v42: a little one's toy comes back with its shelf
    if (c) ch.push(x);
  }
  return ch;
}
function shelfFill(x) {                       // move units from the warehouse to the shelf; returns how many
  if (!displayed(x)) return 0;
  const n = Math.max(0, Math.min(SHELF_MAX - x.qty, inWh(x)));
  x.qty += n; x.wh = inWh(x) - n;
  return n;
}
async function saveStock(list, extra) {
  if (!list.length && !extra) return;
  try { await commit(['products', 'profiles'], os => { list.forEach(x => os.products.put(x)); os.profiles.put(S.cur); }); } catch (e) { failToast(e); }
}
/* Starter: shelves refill by themselves */
function autoFill() {
  if (!S.cur || !feat(S.cur, 'autofill')) return [];
  return S.products.filter(x => x.qty < SHELF_MAX && shelfFill(x) > 0);
}

/* ---------- suppliers ---------- */
const SUPS = [
  { id: 'fast', e: '🚀', pack: 5, f: 1.2, days: 0 },
  { id: 'normal', e: '🚚', pack: 10, f: 1, days: 1 },
  { id: 'bulk', e: '📦', pack: 20, f: 0.8, days: 2 }
];
const OFFER = 15;                                     // % off at this week's supplier
const truckOn = p => staffOn(p) && !!(p.wh && p.wh.truck);       // v24: the bigger truck: twice as much in each delivery, the weekly offer 10% cheaper
const packOf = (p, s) => s.pack * (truckOn(p) ? 2 : 1), offerOf = p => OFFER + (truckOn(p) ? 10 : 0);
const weekOf = d => Math.floor(new Date(d + 'T12:00:00').getTime() / (7 * 864e5));
const offerSup = p => SUPS[h32(p.id + '|wk|' + weekOf(today())) % SUPS.length].id;
const supUnit = (p, s, x) => Math.max(minUnit(), rnd(costOf(x) * s.f * (offerSup(p) === s.id ? 1 - offerOf(p) / 100 : 1)));
const supTotal = (p, s, x) => rnd(supUnit(p, s, x) * packOf(p, s));
const dueTxt = days => days === 0 ? t('supNow') : days === 1 ? t('supTomorrow') : t('supDays', { n: days });

function supHtml(x) {
  const p = S.cur, quiz = feat(p, 'profit'), Q = S.supQ && S.supQ.id === x.id ? S.supQ : null, show = !quiz || (Q && Q.done);
  const best = SUPS.slice().sort((a, b) => supUnit(p, a, x) - supUnit(p, b, x))[0].id;
  const card = s => '<div class="supc' + (offerSup(p) === s.id ? ' offer' : '') + '"><div class="row" style="margin:0"><span class="te2">' + s.e + '</span><div class="gr"><b>' + t('sup_' + s.id) + '</b>' +
    (offerSup(p) === s.id ? ' <span class="pill red">🔥 -' + offerOf(p) + '%</span>' : '') + '<div class="muted small">📦 ' + bdi('×' + packOf(p, s)) + ' · ⏱️ ' + dueTxt(s.days) + '</div>' +
    (show ? '<div class="small">' + t('supEach', { n: money(supUnit(p, s, x)) }) + (Q && s.id === best ? ' ✓' : '') + '</div>' : '') + '</div>' +
    '<button class="btn sm blue" style="width:auto;margin:0" data-act="supBuy" data-id="' + x.id + '" data-v="' + s.id + '">' + money(supTotal(p, s, x)) + '</button></div></div>';
  const pend = (p.inbox || []).filter(o => o.x === x.id);
  return '<h2 style="margin:0">🚚 ' + t('supT') + '</h2><p class="muted small" style="margin:4px 0">' + catEmoji(x.cat) + ' ' + esc(x.name) + ' · ' + t('onShelf', { n: x.qty, m: SHELF_MAX }) + ' · 🏬 ' + bdi('×' + inWh(x)) + '</p>' +
    '<div class="space"><span>🏬 ' + t('whT') + '</span><div class="xp"><i style="width:' + Math.min(100, Math.round(whUsed(p) / whCap(p) * 100)) + '%"></i></div><b>' + bdi(whUsed(p) + '/' + whCap(p)) + '</b></div>' +
    (quiz && !show ? '<div class="hintbox">🧮 ' + t('supQ') + '<div class="seg" style="margin-top:6px">' + SUPS.map(s => '<button data-act="supAns" data-id="' + x.id + '" data-v="' + s.id + '">' + s.e + '</button>').join('') + '</div>' + (Q && Q.err ? '<p class="err" style="margin:6px 0 0">' + Q.err + '</p>' : '') + '</div>' : '') +
    SUPS.map(card).join('') + (pend.length ? '<p class="muted small">⏳ ' + pend.map(o => bdi('×' + o.n) + ' · ' + (o.due <= today() ? t('supNow') : o.due === addDays(today(), 1) ? t('supTomorrow') : o.due)).join(' — ') + '</p>' : '') +
    '<button class="btn ghost big" data-act="prod" data-id="' + x.id + '">' + t('back') + '</button>';
}
async function supBuy(p, x, sid) {
  const s = SUPS.find(q => q.id === sid); if (!s || !x) return;
  const total = supTotal(p, s, x), unit = supUnit(p, s, x);
  const n = packOf(p, s);
  if (whUsed(p) + n > whCap(p)) { toast(t('whFull', { n: whCap(p) }), '🏬'); sfx.err(); return; }
  if (p.cash < total) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
  pay(p, total, 'restock'); p.st.restock++; track('restock', 1);
  if (s.days === 0) { arrive(x, n, unit); if (helperWorks(p, 'h1')) { hlog(p, 'h1', 'u'); whGo('unload'); } }
  else { p.inbox = (p.inbox || []).concat([{ id: uid(), x: x.id, n, unit, due: addDays(today(), s.days), sup: s.id }]); }
  if (feat(p, 'autofill') || (helperWorks(p, 'h1') && x.qty <= saraRule(p) && !crewLive(p))) shelfFill(x);
  checkBadges();
  try { await commit(['products', 'profiles'], os => { os.products.put(x); os.profiles.put(p); }); }
  catch (e) { failToast(e); await reloadCur(); render(); return; }
  sfx.whoosh(); sheet(supHtml(x)); render();
  toast(s.days ? t('supOrdered', { n, d: dueTxt(s.days) }) : t('supArrived', { n, i: x.name }), s.e);
}
function arrive(x, n, unit) {                 // new units at a new price: the cost becomes the average of old and new
  const have = x.qty + inWh(x);
  x.cost = rnd((costOf(x) * have + unit * n) / Math.max(1, have + n));
  x.wh = inWh(x) + n;
}
async function arrivals(p) {                  // deliveries whose day has come go into the warehouse
  const d = today(), due = (p.inbox || []).filter(o => o.due <= d);
  if (!due.length) return;
  const ch = new Set();
  due.forEach(o => { const x = S.products.find(y => y.id === o.x); if (x) { arrive(x, o.n, o.unit); ch.add(x); } });
  p.inbox = p.inbox.filter(o => o.due > d);
  if (helperWorks(p, 'h1')) { hlog(p, 'h1', 'u', due.length); whGo('unload'); }          // v27: Sara unloads the truck
  autoFill().concat(helperFill(p)).forEach(x => ch.add(x));
  await saveStock(Array.from(ch), true);
  toast(t('supCame', { n: due.reduce((a, o) => a + o.n, 0) }), '🚚');
}
