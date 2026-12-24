'use strict';
/* v48: sold in the shop or sold online? The last 7 days side by side: the customers who came in and paid at the till (o.walk, and the special
   guests) against the orders that were packed and delivered. First the kid guesses which one made more, once a day; then the numbers, the
   winner and one tip. Starter sees customers and things, no money. */
const cmIsShop = o => !!(o.walk || o.vip);
function cmStats(end) {
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(end, -i)), one = shop => {
    const os = S.orders.filter(o => days.includes(o.day) && cmIsShop(o) === shop), rv = os.filter(o => o.review), sum = f => rnd(os.reduce((a, o) => a + inCur(f(o), o.cur), 0));
    const money0 = sum(o => o.total), lost = ((S.cur.cpu || {}).lost || []).filter(l => days.includes(l.day) && !!l.live === shop).length;
    return { n: os.length, items: os.reduce((a, o) => a + o.items.reduce((q, i) => q + i.qty, 0), 0), money: money0, profit: sum(o => o.total - (o.cost || 0)), avg: os.length ? rnd(money0 / os.length) : 0, tips: sum(o => o.tip || 0),
      stars: rv.length ? round1(rv.reduce((a, o) => a + o.review.stars, 0) / rv.length) : null, late: rv.filter(o => o.review.late).length, wait: os.filter(o => o.status !== 'delivered').length, lost };
  };
  return { shop: one(true), net: one(false) };
}
const cmKey = p => feat(p, 'pic') ? 'items' : feat(p, 'profit') ? 'profit' : 'money';
const cmWin = (p, R) => { const k = cmKey(p); return R.shop[k] === R.net[k] ? '' : R.shop[k] > R.net[k] ? 'shop' : 'net'; };
function cmTip(p, R, w) {
  const a = R.shop, b = R.net; if (!a.n || !b.n) return t(a.n ? 'cmTipNet' : 'cmTipShop');
  if (b.late) return t('cmTipLate'); if (b.wait > 2) return t('cmTipWait'); if (a.lost > b.lost + 1) return t('cmTipLost');
  if (!feat(p, 'pic') && a.avg !== b.avg) return t(a.avg > b.avg ? 'cmTipAvgS' : 'cmTipAvgN', { a: fmt(Math.max(a.avg, b.avg)), b: fmt(Math.min(a.avg, b.avg)) });
  return t('cmTipBoth');
}
function compareHtml() {
  const p = S.cur, R = cmStats(today()), a = R.shop, b = R.net, w = cmWin(p, R), pic = feat(p, 'pic'), G = S.cmG;
  const head = '<h2>🏪 🌐 ' + t('cmT') + '</h2><p class="muted small">' + t('cmWeek') + '</p>';
  if (!a.n && !b.n) return head + '<div class="empty"><p>' + t('cmNone') + '</p></div><button class="btn big" data-act="closeSheet">' + t('done') + '</button>';
  if (w && p.cmDay !== today() && !G) return head + '<p class="center" style="font-size:18px">🤔 ' + t(pic ? 'cmQn' : feat(p, 'profit') ? 'cmQp' : 'cmQ') + '</p><div class="cmq"><button data-act="cmGuess" data-v="shop"><i>🏪</i><b>' + t('cmShop') + '</b></button><button data-act="cmGuess" data-v="net"><i>🌐</i><b>' + t('cmNet') + '</b></button></div>';
  const row = (e, k, x, y, f, less) => { const m = Math.max(Math.abs(x), Math.abs(y), 1e-9), cell = (v, o, c) => '<div class="cmc ' + c + (v !== o && (less ? v < o : v > o) ? ' win' : '') + '"><b>' + (f ? f(v) : v) + '</b><u><i style="width:' + Math.max(3, Math.round(Math.max(0, v) / m * 100)) + '%"></i></u></div>'; return '<div class="cmr">' + cell(x, y, 's') + '<span>' + e + '<small>' + t(k) + '</small></span>' + cell(y, x, 'n') + '</div>'; };
  return head + (G ? '<p class="center cmg ' + (G.ok ? 'ok' : '') + '">' + (G.ok ? '🎉 ' + t('cmRight') : '🔎 ' + t('cmWrong')) + '</p>' : '') +
    '<div class="cmh"><div>🏪<b>' + t('cmShop') + '</b></div><span></span><div>🌐<b>' + t('cmNet') + '</b></div></div>' +
    row('🧑‍🤝‍🧑', 'cmCust', a.n, b.n) + row('📦', 'itemsSold', a.items, b.items) + (pic ? '' : row('🪙', 'revenue', a.money, b.money, money)) + (feat(p, 'profit') ? row('📈', 'profit', a.profit, b.profit, money) : '') +
    (pic ? '' : row('🧺', 'cmAvg', a.avg, b.avg, money)) + (a.stars != null && b.stars != null ? row('⭐', 'rating', a.stars, b.stars) : '') + (!pic && (a.tips || b.tips) ? row('💛', 'cmTips', a.tips, b.tips, money) : '') + (a.lost || b.lost ? row('🙁', 'missed', a.lost, b.lost, null, true) : '') +
    '<div class="cmw">' + (w ? '🏆 ' + t(w === 'shop' ? 'cmWinS' : 'cmWinN') : '🤝 ' + t('cmTie')) + '</div><div class="hintbox">💡 ' + cmTip(p, R, w) + '</div><button class="btn big" data-act="closeSheet">' + t('done') + '</button>';
}
Object.assign(ACT, {
  compare() { S.cmG = null; sfx.pop(); sheet(compareHtml()); },
  async cmGuess(d) {
    const p = S.cur, w = cmWin(p, cmStats(today())); if (p.cmDay === today()) return; p.cmDay = today(); S.cmG = { ok: d.v === w }; if (S.cmG.ok) { addXp(5); sfx.star(); } else sfx.tick(); await saveP(); sheet(compareHtml());
  },
});
