'use strict';
/* v49: the lounge delivers. After a few tables served the phone on the counter rings: somebody at home is hungry. The kid says yes, cooks the
   dishes (the same recipes as for a table; Omar the cook helps), packs them in a bag; the scooter comes, the rider walks in, the kid gives the bag
   with the bill, and the rider takes the food and rides away. A fast kitchen gets a better tip. One delivery at a time.
   The order lives in p.lg.dl and looks like a table's group (want, made, st), so the recipe and bill screens work for it: its "table" is -1.
   st: order (the phone rings) -> wait (cooking) -> come (the scooter is on its way) -> bill (the rider stands at the counter) -> out (riding away).
   A Little one's rider comes in with a picture of the dish: a tap on the food tray gives it. room3d.js + scoot3d.js draw the phone, the bag, the scooter. */
const DL = { need: 3, ring: 45, come: 7, out: 7, gap: [70, 70], first: 40, fee: 1.5, tod: [50000, 40000] };
const lgAt = (p, i) => i < 0 ? p.lg.dl : p.lg.tables[i];
const lgWho = i => i < 0 ? '🛵 ' + t('dlT') : t('lgTable', { n: i + 1 });
const dlOf = p => p && p.lg && isObj(p.lg.dl) && Array.isArray(p.lg.dl.want) && p.lg.dl.want.length ? p.lg.dl : null;
const dlOn = p => !window.__noDl && !!(p.lg && p.lg.own) && lgServedN(p) >= DL.need && !(typeof lgPartyOn === 'function' && lgPartyOn(p));
const dlLook = x => window.PEOPLE && PEOPLE.personLook ? Object.assign(PEOPLE.personLook((x.seed * 7919 + 13) >>> 0, nameSex(x.name)), { age: x.seed % 3 ? 'adult' : 'teen' }) : null;
function dlFace(x, w) { const L = dlLook(x), u = L && PEOPLE.ok !== false ? PEOPLE.snap(L, { w: w * 2, h: w * 2, frame: 'head', ry: .25 }) : null; return '<b class="dlface" style="width:' + w + 'px;height:' + w + 'px">' + (u ? '<img src="' + u + '" alt="">' : '🙂') + '</b>'; }
const dlQuiet = () => S.view !== 'lounge' || S.lgQuiet;

/* one lounge second (from lgStep); m = the meal time. Returns true when the screen changes */
function dlStep(p, m) {
  const g = p.lg, x = g.dl = dlOf(p);
  if (S.lgQuiet) { if (x) { x.t0++; if (x.st !== 'order') x.tk++; } if (g.dnx != null) g.dnx++; return false; }          // the kid is in the shop: the delivery waits for them
  if (!x) {
    if (!m || m.left < 45 || !dlOn(p)) return false;
    if (g.dnx == null || g.dnx > g.t + DL.gap[0] + DL.gap[1]) g.dnx = g.t + DL.first;
    if (g.t < g.dnx) return false;
    return !!dlNew(p, m.id);
  }
  const el = g.t - x.t0;
  if (x.st === 'order' && (el > DL.ring || !m)) { dlEnd(p); if (!dlQuiet()) toast(t('dlMissed'), '📞'); return true; }
  if (x.st === 'order' && el % 4 === 0 && !dlQuiet() && !$('#ov')) dlRing();
  if (x.st === 'come' && el >= DL.come) { x.st = 'bill'; x.t0 = g.t; if (!dlQuiet()) { sfx.door(); toast(t('dlHere'), '🛵'); } return true; }
  if (x.st === 'out' && el >= DL.out) { dlEnd(p); return true; }
  return false;
}
function dlEnd(p) { const g = p.lg; g.dl = null; g.dnx = g.t + DL.gap[0] + Math.floor(Math.random() * DL.gap[1]); }
function dlRing() { if (typeof _tone === 'function') [0, .16, .32].forEach(a => { _tone(988, a, .1, 'square', .05); _tone(1319, a + .06, .1, 'square', .04); }); }
function dlNew(p, meal) {
  const g = p.lg, menu = lgMenuFor(p, meal); if (!menu.length) return null;
  const seed = g.day * 101 + (++g.seq), r = lgRand((seed * 104729 + 7) >>> 0), n = 1 + Math.floor(r() * (lgEasy(p) ? 2 : 3)), want = [], names = NAMES[S.lang] || NAMES.en; r();
  for (let i = 0; i < n; i++) want.push(menu[Math.floor(r() * menu.length)][0]);
  g.dl = { id: 'dl' + g.day + '-' + g.seq, dl: 1, seed, kind: 'friends', n: 1, name: names[Math.floor(r() * names.length)], st: 'order', t0: g.t, tk: 0, te: 0, want, made: want.map(() => false), fee: lp(DL.fee), pat: Math.round((70 + 35 * n) * (lgEasy(p) ? 2 : 1)), mad: 0 };
  if (!dlQuiet()) { dlRing(); toast(t('dlRing'), '📞'); } return g.dl;
}

/* ---------- the button in the room and the line in the list ---------- */
const DL_E = { order: '📞', come: '🛵', bill: '🛍️', out: '👋' };
function dlBtn(p) {
  const x = dlOf(p); if (!x) return ''; const tod = x.tod, all = x.made.every(Boolean);
  const b = tod ? (x.st === 'bill' ? '🛵 ' + (TOD_FOOD.find(q => q[0] === x.want[0]) || [0, '🍽️'])[1] : '') : x.st === 'wait' ? (all ? '🛍️' : '🛵 ' + bdi(x.made.filter(Boolean).length + '/' + x.made.length)) : DL_E[x.st];
  return '<button class="lgtab dlb st-' + x.st + (tod ? ' tod' : '') + '" data-act="lgDl" aria-label="' + t('dlT') + '">' + (G3D ? '' : '<i class="lgt2">🛵</i>') + (b ? '<b class="lgbub' + (tod ? ' tbub' : '') + '">' + b + '</b>' : '') + '</button>';
}
const _dlTabs = lgTablesHtml;
lgTablesHtml = function (p) { const h = _dlTabs.apply(this, arguments), b = p.lg && p.lg.own ? dlBtn(p) : ''; return b ? h.replace(/<\/div>$/, b + '</div>') : h; };
const _dlPanel = lgPanelHtml;
lgPanelHtml = function (p) {
  const h = _dlPanel.apply(this, arguments), x = dlOf(p); if (!x || x.tod) return h; const all = x.made.every(Boolean), k = x.st === 'wait' && all ? 'pack' : x.st;
  return h.replace('<div class="whlist">', '<div class="whlist"><div class="whrow lgrow dlrow"><b class="gr">🛵 ' + esc(x.name) + ' <small>' + t('dlSt_' + k) + '</small></b>' + (x.st === 'wait' ? '<span class="lgmood">' + lgMood(x, p.lg.t) + '</span>' : '') +
    (x.st === 'out' || x.st === 'come' ? '<span></span>' : '<button class="btn sm' + (x.st === 'bill' ? ' gold' : ' blue') + '" data-act="lgDl">' + t('dlB_' + k) + '</button>') + '</div>');
};
const _dlDraw = lgDrawTab;
lgDrawTab = function (p) {                        // the number on the drawer counts the delivery too
  const h = _dlDraw.apply(this, arguments), x = dlOf(p); if (!x || x.tod || !['order', 'wait', 'bill'].includes(x.st)) return h;
  const n = p.lg.tables.filter(q => q && ['order', 'wait', 'bill'].includes(q.st)).length + 1; return h.replace(/<b class="fdn">.*?<\/b>/, '').replace('<i class="fda">', '<b class="fdn">' + bdi(String(n)) + '</b><i class="fda">');
};

/* ---------- the sheet ---------- */
function dlHtml(p) {
  const g = p.lg, x = dlOf(p); if (!x) return '<div class="lgsh" data-k="gone"><h2>🛵 ' + t('dlT') + '</h2><p class="muted">' + t('dlGone') + '</p><button class="btn big" data-act="closeSheet">' + t('ok') + '</button></div>';
  const all = x.made.every(Boolean), say = s => '<div class="dltalk">' + dlFace(x, 56) + '<div class="cosay"><small>📞 ' + esc(x.name) + '</small>' + s + '</div></div>', L = [...new Set(x.want)].map(d => { const n = x.want.filter(q => q === d).length; return (n > 1 ? bdi(n + ' × ') : '') + lgDish(d)[1] + ' ' + lgName(p, d); }).join(S.lang === 'ar' ? '، ' : ', ');
  let body = '', big = '';
  if (x.st === 'order') { body = say(t('dlAsk', { l: '<b>' + L + '</b>' })); big = '<button class="btn big gold" data-act="dlYes">👍 ' + t('dlYes') + '</button><button class="btn ghost" data-act="dlNo">' + t('dlNo') + '</button>'; }
  else if (x.st === 'wait') {
    body = '<p class="muted small">' + t(all ? 'dlPackH' : 'dlCookH') + ' <span class="lgmood">' + lgMood(x, g.t) + '</span></p>' + x.want.map((d, j) => lgDishRow(p, x, -1, d, j)).join('');
    if (all) big = '<button class="btn big gold" data-act="dlPack">🛍️ ' + t('dlPack') + '</button>';
  } else if (x.st === 'come') body = '<p class="dlbig">🛵</p><p class="center">' + t('dlCome') + '</p>';
  else if (x.st === 'bill') { body = '<p class="dlbig">🛍️</p><p class="center">' + t('dlHere') + '</p>'; big = '<button class="btn big gold" data-act="lgBill" data-t="-1">🧾 ' + t('dlGive') + '</button>'; }
  else body = '<p class="dlbig">🛵💨</p><p class="center">' + t('dlBye') + '</p>';
  return '<div class="lgsh dlsh" data-k="table" data-t="-1"><h2>🛵 ' + t('dlT') + '</h2>' + body + big + (x.st === 'order' ? '' : '<button class="btn ghost" data-act="closeSheet">' + t('lgClose') + '</button>') + '</div>';
}
Object.assign(ACT, {
  lgDl() {
    const p = S.cur, x = dlOf(p); if (!x) return;
    if (x.tod) { if (x.st === 'bill') { todSay('todTrayHint'); todHint(document.querySelector('#ttray [data-v="' + x.want[0] + '"]')); } return; }
    sfx.pop(); sheet(dlHtml(p));
  },
  async dlYes() { const p = S.cur, x = dlOf(p); if (!x || x.st !== 'order') { closeSheet(); return; } x.st = 'wait'; x.t0 = x.tk = p.lg.t; sfx.star(); await lgSave(); lgRefresh(); sheet(dlHtml(p)); },
  async dlNo() { const p = S.cur, x = dlOf(p); if (x && x.st === 'order') { dlEnd(p); sfx.tick(); await lgSave(); } closeSheet(); lgRefresh(); },
  async dlPack() {
    const p = S.cur, x = dlOf(p); if (!x || x.st !== 'wait' || !x.made.every(Boolean)) return;
    x.sp = Math.max(0, 1 - (p.lg.t - x.tk) / x.pat); x.st = 'come'; x.t0 = p.lg.t; sfx.whoosh(); await lgSave(); closeSheet(); lgRefresh(); toast(t('dlCome'), '🛵');
  },
});
const _dlTable = ACT.lgTable;
ACT.lgTable = function (d) { if (+d.t === -1) { const p = S.cur; if (p && p.lg) sheet(dlHtml(p)); return; } return _dlTable.apply(ACT, arguments); };

/* ---------- a Little one's rider: no phone and no money, a picture of the dish ---------- */
const _dlTodTick = todLgTick;
todLgTick = function () {
  _dlTodTick.apply(this, arguments); const p = S.cur; if (!isTod(p) || S.view !== 'lounge' || window.__noDl) return;
  if (document.hidden || S.lgArr || S.ptShow || S.piano || S.todPt || $('#ov')) return;
  const g = p.lg, now = Date.now(); let x = dlOf(p), ch = false; if (x && !x.tod) x = g.dl = null;
  if (!S.todDlNx) S.todDlNx = now + 25000;
  if (!x) { if (now > S.todDlNx && todCount(p, 'diner') >= 1) { const f = TOD_FOOD[Math.floor(Math.random() * TOD_FOOD.length)][0]; g.dl = { id: uid(), tod: 1, seed: Math.floor(Math.random() * 1e6), kind: 'friends', n: 1, st: 'come', ts: now, t0: 0, want: [f], made: [false] }; sfx.beep(); ch = true; } }
  else if (x.st === 'come' && now - x.ts > DL.come * 1000) { x.st = 'bill'; x.ts = x.ht = now; sfx.door(); todSay('dlTod'); ch = true; }
  else if (x.st === 'bill' && now - (x.ht || x.ts) > TOD_HINT) { x.ht = now; todHint(document.querySelector('#ttray [data-v="' + x.want[0] + '"]')); }
  else if (x.st === 'out' && now - x.ts > DL.out * 1000) { g.dl = null; S.todDlNx = now + DL.tod[0] + Math.random() * DL.tod[1]; ch = true; }
  if (ch) { lgRefresh(); todTrayOn(p); saveP(); }
};
const _dlTray = todTrayHtml;
todTrayHtml = function (p) { const h = _dlTray.apply(this, arguments), x = dlOf(p); return x && x.tod && x.st === 'bill' ? h.replace('class="ttray"', 'class="ttray on"') : h; };
const _dlTrayOn = todTrayOn;
todTrayOn = function (p) { _dlTrayOn.apply(this, arguments); const x = dlOf(p), tr = $('#ttray'); if (tr && x && x.tod && x.st === 'bill') tr.classList.add('on'); };
const _dlFood = ACT.todFood;
ACT.todFood = async function (d) {
  const p = S.cur, g = p.lg, x = dlOf(p), tb = g.tables.some(q => q && q.tod && q.st === 'wait' && q.want.some((f, j) => f === d.v && !q.made[j]));
  if (tb || !x || !x.tod || x.st !== 'bill' || x.want[0] !== d.v) return _dlFood.apply(ACT, arguments);
  x.made[0] = true; x.st = 'out'; x.ts = Date.now(); sfx.pop(); lgRefresh(); todTrayOn(p); await todStar(p, 1, 'diner'); todSay('dlTodBye');
};
