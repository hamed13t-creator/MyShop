'use strict';
/* MyShop v46: the sticker book (pages with real stickers, one page at a time) and the medals (bronze, silver, gold).
   Stickers: p.stk, p.stkPg (pages whose prize was taken); p.cs = { toys: 12 } things sold by category; p.md = { sold: 2 } the medal each one has; p.mdc = { sold: 1 } prizes taken. */

/* ---------- new pages ---------- */
const CS_STEP = [5, 25, 100];                           // sold of one category: bronze, silver, gold rim
function bookScan(p) {                                  // what the orders tell: how much of each category was sold, which regular customers bought
  p.cs = isObj(p.cs) ? p.cs : {}; let last = p.csT || 0; const T0 = last;
  for (const o of S.orders) { if (!(o.ts > T0) || o.pid !== p.id) continue; last = Math.max(last, o.ts);
    for (const i of o.items || []) { const x = S.products.find(q => q.id === i.id); if (x) { const c = x.cat || 'other'; p.cs[c] = (p.cs[c] | 0) + (i.qty | 0); } }
    if (o.cid && S.customers.some(c => c.id === o.cid)) addSticker(p, 'u_' + o.cid); }
  p.csT = last; CATS.forEach(([c]) => { if ((p.cs[c] | 0) >= CS_STEP[0]) addSticker(p, 'c_' + c); });
  Object.keys(isObj(p.room && p.room.furn) ? p.room.furn : {}).forEach(k => addSticker(p, 'f_' + k));
  if (p.lg && p.lg.own) { const d = lgDec(p); LG_FUN.forEach(f => { if ((d.own || {})[f[0]] || d.fl.some(o => o.id === f[0])) addSticker(p, 'g_' + f[0]); }); if (p.lg.terr) addSticker(p, 'g_terr'); if ((p.lg.sz | 0) >= 1) addSticker(p, 'g_big'); }
}
const evItems = () => EVS.reduce((a, ev) => a.concat(ev.pr.map(q => q[0])), []);
PAGES[1].items = () => DECOR.filter(d => d.slot === 'poster' && !String(d.season).startsWith('ev_')).map(d => [d.id, d.e]);          // the event posters have their own page
PAGES.push(
  { id: 'cats', e: '🛍️', items: () => CATS.map(([c, e]) => ['c_' + c, e]) },
  { id: 'regs', e: '👫', items: () => S.customers.slice(0, 12).map(c => ['u_' + c.id, cface(c, 34)]) },
  { id: 'furn', e: '🗄️', items: () => FURN.map(f => ['f_' + f[0], f[1]]) },
  { id: 'lounge', e: '🍽️', items: () => LG_FUN.map(f => ['g_' + f[0], f[1]]).concat([['g_terr', '⛱️'], ['g_big', '📐']]) },
  { id: 'events', e: '🎆', items: () => evItems().map(id => [id, DECOR.find(d => d.id === id).e]) }
);
const PG_C = { pets: '#F59E0B', posters: '#6366F1', visitors: '#D97706', seasons: '#0EA5E9', lucky: '#22A45D', cats: '#EC4899', regs: '#8B5CF6', furn: '#A16207', lounge: '#E76F51', events: '#7C4DFF' };
function stkName(pg, id) {
  const k = id.slice(2);
  return pg === 'visitors' ? t('vip_' + k) : pg === 'seasons' ? t('se_' + k) : pg === 'lucky' ? t('bkLucky') : pg === 'cats' ? t('cat_' + k) : pg === 'regs' ? (S.customers.find(c => c.id === k) || {}).name || '' : pg === 'furn' ? t('fu_' + k) : pg === 'lounge' ? (k === 'terr' ? t('bkTerr') : k === 'big' ? t('bkBig') : t('lgf_' + k.slice(4))) : t('d_' + id);
}
const stkRim = (p, id) => { if (!id.startsWith('c_')) return ''; const n = (p.cs || {})[id.slice(2)] | 0; return n >= CS_STEP[2] ? ' r3' : n >= CS_STEP[1] ? ' r2' : n >= CS_STEP[0] ? ' r1' : ''; };
const _coCheck = checkStickers;
checkStickers = function (p) {                          // the first time after the update the old stickers go in quietly
  try { bookScan(p); } catch (e) { console.warn(e); }
  if (p.stkV !== 46) { p.stkV = 46; addSticker(p, 's_' + seasonNow()); p.stkN = stkCount(p); }
  const r = _coCheck.apply(this, arguments); medalCheck(p); return r;
};

/* ---------- the book ---------- */
const pgOf = (p, g) => { const it = g.items(), got = it.filter(([id]) => hasStk(p, id)).length; return { it, got, full: it.length > 0 && got === it.length, took: (p.stkPg || []).includes(g.id) }; };
const bkBtn = (g, q, cls) => q.full && !q.took ? '<button class="btn sm ' + (cls || '') + '" data-act="pageClaim" data-id="' + g.id + '">🎁 ' + t('claim') + '</button>' : '';
albumHtml = function (p) {
  try { bookScan(p); } catch (e) { console.warn(e); } p.stkPg = p.stkPg || [];
  const g = PAGES.find(x => x.id === S.bookPg); if (g) return bookPage(p, g);
  const total = PAGES.reduce((a, x) => a + x.items().length, 0);
  return '<p class="muted small">' + t('albumHint', { n: money(lp(PAGE_PRIZE)) }) + ' · 📒 ' + bdi(stkCount(p) + '/' + total) + '</p><div class="bkgrid">' + PAGES.map(x => { const q = pgOf(p, x), show = q.it.filter(([id]) => hasStk(p, id)).slice(-3);
    return '<div class="mis album" style="--pc:' + PG_C[x.id] + '"><button class="bkcov" data-act="bookOpen" data-id="' + x.id + '"><span class="bktt"><i>' + x.e + '</i><b>' + t('pg_' + x.id) + '</b></span><span class="bkpk">' + (show.length ? show.map(([, e], i) => '<span style="--r:' + [-8, 5, -3][i] + 'deg">' + e + '</span>').join('') : '<em>?</em>') + '</span>' +
      '<span class="bkpr"><i style="width:' + (q.it.length ? q.got / q.it.length * 100 : 0) + '%"></i></span><small>' + bdi(q.got + '/' + q.it.length) + (q.took ? ' ✓' : '') + '</small></button>' + bkBtn(x, q) + '</div>'; }).join('') + '</div>';
};
function bookPage(p, g) {
  const q = pgOf(p, g), i = PAGES.indexOf(g), go = d => PAGES[(i + d + PAGES.length) % PAGES.length].id;
  return '<div class="bkpage" style="--pc:' + PG_C[g.id] + '"><div class="bkhd"><button class="ibtn" data-act="bookOpen" data-id="' + go(-1) + '" aria-label="' + t('bkPrev') + '"><span class="flip">‹</span></button><div class="gr"><b>' + g.e + ' ' + t('pg_' + g.id) + '</b><small>' + bdi(q.got + '/' + q.it.length) + '</small></div><button class="ibtn" data-act="bookOpen" data-id="' + go(1) + '" aria-label="' + t('bkNext') + '"><span class="flip">›</span></button></div>' +
    '<div class="bkpaper"><div class="stks">' + (q.it.map(([id, e], k) => { const has = hasStk(p, id); return '<button class="stk' + (has ? '' : ' no') + stkRim(p, id) + '" style="--r:' + ((k * 37 % 13) - 6) + 'deg" data-act="bookTap" data-pg="' + g.id + '" data-id="' + id + '" aria-label="' + esc(stkName(g.id, id)) + (has ? '' : ' ?') + '"><span>' + e + '</span></button>'; }).join('') || '<p class="muted small">' + t('bkNone') + '</p>') + '</div>' +
    '<p class="bksay" id="bksay">' + t('bk_' + g.id) + '</p></div>' + (q.took ? '<p class="center">✅ ' + t('pageDone') + '</p>' : bkBtn(g, q, 'bkcl') || '<p class="center muted small">🎁 ' + t('bkPrize', { n: money(lp(PAGE_PRIZE)) }) + '</p>') + '<button class="btn ghost big" data-act="bookOpen" data-id="">📒 ' + t('bkAll') + '</button></div>';
}

/* ---------- medals: twelve things to be good at, each in bronze, silver and gold ---------- */
const MD_PRIZE = [3, 6, 12], MD_E = ['🥉', '🥈', '🥇'];
const MEDALS = [
  { id: 'sold', e: '📦', g: [20, 100, 500], v: p => p.st.sold | 0 },
  { id: 'deliv', e: '🚚', g: [5, 30, 150], v: p => p.st.delivered | 0 },
  { id: 'math', e: '🧮', g: [10, 50, 200], v: p => p.st.math | 0, f: p => feat(p, 'sum') || feat(p, 'change') },
  { id: 'five', e: '⭐', g: [3, 20, 100], v: p => p.st.five | 0 },
  { id: 'saver', e: '🏦', g: [20, 100, 400], v: p => p.jars ? Math.floor(p.jars.save / lp(1)) : 0, m: 1, f: p => feat(p, 'jars') },
  { id: 'deco', e: '🎨', g: [4, 12, 25], v: p => (p.owned || []).length },
  { id: 'pets', e: '🥣', g: [5, 30, 100], v: p => p.st.fed | 0, f: p => feat(p, 'pets') },
  { id: 'quest', e: '🗺️', g: [1, 5, 20], v: p => p.st.quests | 0, f: p => feat(p, 'quests') },
  { id: 'days', e: '📅', g: [3, 14, 50], v: p => p.pdays | 0 },
  { id: 'book', e: '📒', g: [8, 30, 60], v: p => stkCount(p) },
  { id: 'ev', e: '🎆', g: [1, 6, 15], v: p => p.st.evp | 0 },
  { id: 'lvl', e: '🚀', g: [5, 20, 50], v: p => level(p) }
];
const mdTier = (p, m) => { const v = m.v(p); return m.g.filter(x => v >= x).length; };
const mdOpen = p => MEDALS.filter(m => !m.f || m.f(p));
function medalCheck(p) {
  if (isTod(p)) return; const first = !isObj(p.md); if (first) { p.md = {}; } if (!isObj(p.mdc)) p.mdc = {};
  for (const m of mdOpen(p)) { const n = mdTier(p, m), was = p.md[m.id] | 0; if (n <= was) continue; p.md[m.id] = n;
    if (first) p.mdc[m.id] = n; else if (celebrate({ e: MD_E[n - 1], title: t('md_' + m.id), sub: t('mdNew' + n) })) setTimeout(() => sfx.star(), 300); }
}
const mdWait = p => isObj(p.md) ? mdOpen(p).filter(m => (p.md[m.id] | 0) > ((p.mdc || {})[m.id] | 0)).length : 0;
function medalsHtml(p) {
  medalCheck(p);
  return '<div class="mdg">' + mdOpen(p).map(m => { const n = p.md[m.id] | 0, v = m.v(p), nx = m.g[n], pc = nx ? Math.min(100, v / nx * 100) : 100, w = n > (p.mdc[m.id] | 0), num = x => m.m ? money(lp(1) * x) : bdi(String(x));
    return '<div class="md m' + n + (w ? ' ready' : '') + '"><span class="mdr" style="--p:' + pc.toFixed(0) + '"><i>' + m.e + '</i>' + (n ? '<u>' + MD_E[n - 1] + '</u>' : '') + '</span><b>' + t('md_' + m.id) + '</b><small>' + (nx ? num(Math.min(v, nx)) + ' / ' + num(nx) : t('mdTop')) + '</small>' + (w ? '<button class="btn sm" data-act="mdClaim" data-id="' + m.id + '">🎁 ' + money(mdSum(p, m)) + '</button>' : '') + '</div>'; }).join('') + '</div>';
}
const mdSum = (p, m) => { let s = 0; for (let i = p.mdc[m.id] | 0; i < (p.md[m.id] | 0); i++) s += lp(MD_PRIZE[i]); return rnd(s); };
const _coGoals = goalsView;
goalsView = function () {
  const p = S.cur; let h = _coGoals.apply(this, arguments);
  if (S.gtab === 'badges') h = h.replace('<div class="bgrid">', () => '<h3 class="sech" style="margin-top:0">🏅 ' + t('mdT') + '</h3><p class="muted small">' + t('mdHint') + '</p>' + medalsHtml(p) + '<h3 class="sech">🎖️ ' + t('tab_badges') + '</h3><div class="bgrid">');
  if (S.gtab === 'missions') { const c = evCard(p); if (c) h = h.replace('<div style="margin-top:10px">', () => '<div style="margin-top:10px">' + c); }
  const n = mdWait(p), b = PAGES.filter(g => { const q = pgOf(p, g); return q.full && !q.took; }).length;                       // a dot where a prize waits
  if (n) h = h.replace('data-act="gtab" data-v="badges">', 'data-act="gtab" data-v="badges" data-n="' + n + '">'); if (b) h = h.replace('data-act="gtab" data-v="album">', 'data-act="gtab" data-v="album" data-n="' + b + '">');
  return h;
};
if (VIEWS.goals === _coGoals) VIEWS.goals = goalsView;
Object.assign(ACT, {
  bookOpen(d) { S.bookPg = d.id || ''; sfx.pop(); render(); scrollTo(0, 0); },
  bookTap(d) {
    const p = S.cur, has = hasStk(p, d.id), el = document.querySelector('.stk[data-id="' + d.id + '"]'), say = $('#bksay'); if (!say) return; const c = d.id.startsWith('c_') ? (p.cs || {})[d.id.slice(2)] | 0 : 0;
    say.innerHTML = '<b>' + (has ? '' : '🔒 ') + esc(stkName(d.pg, d.id)) + '</b> ' + (d.pg === 'cats' ? bdi(c + ' / ' + (CS_STEP.find(x => c < x) || CS_STEP[2])) : has ? '✓' : '· ' + t('bk_' + d.pg));
    document.querySelectorAll('.stk.on').forEach(x => x.classList.remove('on')); if (el) el.classList.add('on'); if (has) sfx.pop(); else sfx.tick();
  },
  async mdClaim(d) { const p = S.cur, m = MEDALS.find(x => x.id === d.id); if (!m || !isObj(p.md)) return; const s = mdSum(p, m); if (!(s > 0)) return; p.mdc[m.id] = p.md[m.id] | 0; earn(p, s, 'mission'); await saveP(); sfx.cha(); render(); toast(MD_E[p.md[m.id] - 1] + ' ' + t('md_' + m.id) + ' ' + iso('+' + money(s))); }
});
const _coTab = ACT.gtab; ACT.gtab = function () { S.bookPg = ''; return _coTab.apply(ACT, arguments); };
const _coBack = handleBack; handleBack = function () { if (S.view === 'goals' && S.gtab === 'album' && S.bookPg && !$('#ov')) { S.bookPg = ''; render(); return; } return _coBack.apply(this, arguments); };
const _coTick = () => { const p = S.cur; if (!p || document.hidden) return; if (p.pdayK !== dkey()) { p.pdayK = dkey(); p.pdays = (p.pdays | 0) + 1; medalCheck(p); saveP().catch(() => {}); } };
setInterval(_coTick, 5000);

Object.assign(I18N.en, {
  pg_cats: 'What I sold', pg_regs: 'My customers', pg_furn: 'Shop furniture', pg_lounge: 'Lounge', pg_events: 'Event prizes',
  bk_pets: 'Bring pets home from the Decor page.', bk_posters: 'Buy posters on the Decor page.', bk_visitors: 'Serve the special customers with a crown.', bk_seasons: 'Play in each season of the year.', bk_lucky: 'Open the daily chest to find these.', bk_cats: 'Sell 5, 25 and 100 of each kind.', bk_regs: 'Serve each of your customers.', bk_furn: 'Buy furniture for your shop.', bk_lounge: 'Make your lounge bigger and more fun.', bk_events: 'Win prizes in the events of the year.',
  bkLucky: 'Lucky sticker', bkTerr: 'Terrace', bkBig: 'Bigger lounge', bkPrev: 'Page before', bkNext: 'Next page', bkAll: 'All pages', bkNone: 'Nothing here yet.', bkPrize: 'Fill the page to win {n}',
  mdT: 'Medals', mdHint: 'Keep going: bronze, silver, then gold. Each medal has a prize.', mdTop: 'Gold! Well done', mdNew1: 'Bronze medal!', mdNew2: 'Silver medal!', mdNew3: 'Gold medal!',
  md_sold: 'Top seller', md_deliv: 'Fast delivery', md_math: 'Number star', md_five: 'Happy customers', md_saver: 'Super saver', md_deco: 'Decorator', md_pets: 'Pet friend', md_quest: 'Quest hero', md_days: 'Shop days', md_book: 'Collector', md_ev: 'Event fan', md_lvl: 'Big boss'
});
Object.assign(I18N.ar, {
  pg_cats: 'ما بعته', pg_regs: 'زبائني', pg_furn: 'أثاث المتجر', pg_lounge: 'الصالة', pg_events: 'جوائز الفعاليات',
  bk_pets: 'أحضر الحيوانات من صفحة الديكور.', bk_posters: 'اشترِ الملصقات من صفحة الديكور.', bk_visitors: 'اخدم الزبائن المميزين أصحاب التاج.', bk_seasons: 'العب في كل فصل من السنة.', bk_lucky: 'افتح الصندوق اليومي لتجدها.', bk_cats: 'بِع 5 ثم 25 ثم 100 من كل نوع.', bk_regs: 'اخدم كل زبون من زبائنك.', bk_furn: 'اشترِ أثاثًا لمتجرك.', bk_lounge: 'اجعل صالتك أكبر وأمتع.', bk_events: 'اربح جوائز فعاليات السنة.',
  bkLucky: 'ملصق الحظ', bkTerr: 'الشرفة', bkBig: 'صالة أكبر', bkPrev: 'الصفحة السابقة', bkNext: 'الصفحة التالية', bkAll: 'كل الصفحات', bkNone: 'لا شيء هنا بعد.', bkPrize: 'املأ الصفحة لتربح {n}',
  mdT: 'الميداليات', mdHint: 'واصل التقدم: برونزية ثم فضية ثم ذهبية. لكل ميدالية جائزة.', mdTop: 'ذهبية! أحسنت', mdNew1: 'ميدالية برونزية!', mdNew2: 'ميدالية فضية!', mdNew3: 'ميدالية ذهبية!',
  md_sold: 'أفضل بائع', md_deliv: 'توصيل سريع', md_math: 'نجم الأرقام', md_five: 'زبائن سعداء', md_saver: 'بطل الادخار', md_deco: 'مصمم الديكور', md_pets: 'صديق الحيوانات', md_quest: 'بطل المغامرات', md_days: 'أيام المتجر', md_book: 'جامع الملصقات', md_ev: 'عاشق الفعاليات', md_lvl: 'المدير الكبير'
});
