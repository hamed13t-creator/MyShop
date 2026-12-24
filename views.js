'use strict';
/* MyShop views: functions that return HTML for each screen and sheet. */
/* ---------- views ---------- */
const head = (title, right, act) => '<header class="top"><button class="ibtn" data-act="' + (act || 'back') + '" aria-label="' + t('back') + '">' + back() + '</button><h2 style="margin:0;flex:1;text-align:center">' + title + '</h2>' + (right || '<span style="width:42px"></span>') + '</header>';

function installBlock() {
  if (isStandalone()) return '';
  if (deferredInstall) return '<button class="btn blue big" data-act="install">' + ic('download') + ' ' + t('install') + '</button>';
  if (isIOS()) return '<div class="hint">' + t('iosInstall') + '</div>';
  return '';
}

function setupView() {
  return '<header class="top"><div class="brand">' + logo(32) + ' ' + t('appName') + '</div><button class="ibtn" data-act="lang">' + ic('globe') + ' ' + (S.lang === 'en' ? 'العربية' : 'English') + '</button></header>' +
    '<div class="hero">' + mas('fox', 110) + '<h1>' + t('welcome') + '</h1><p class="muted">' + t('welcomeSub') + '</p></div>' +
    '<div class="card"><h2 style="margin-top:0">' + t('parentSetup') + '</h2><label>' + t('createPin') + '</label>' +
    '<input id="setpin" class="inp pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off">' +
    '<p class="muted small">' + t('pinHint') + '</p><p class="err" id="seterr"></p><button class="btn big" data-act="setupDone">' + t('next') + '</button></div>';
}

function pickerView() {
  const cards = S.profiles.map(p => '<button class="pcard" data-act="open" data-id="' + p.id + '">' + mas(p.mascot, 84) + '<b>' + esc(p.name) + '</b><small>' + esc(p.shopName) + '</small></button>').join('');
  return '<header class="top"><div class="brand">' + logo(32) + ' ' + t('appName') + '</div><div class="row">' +
    '<button class="ibtn" data-act="theme" aria-label="' + t('theme') + '">' + ic(S.theme === 'dark' || S.theme === 'night' ? 'sun' : 'moon') + '</button>' +
    '<button class="ibtn" data-act="lang">' + ic('globe') + ' ' + (S.lang === 'en' ? 'العربية' : 'English') + '</button>' +
    '<button class="ibtn" data-act="parent" aria-label="' + t('parent') + '">' + ic('lock') + '</button></div></header>' +
    '<h1>' + t('chooseProfile') + '</h1><div class="profiles">' + cards +
    '<button class="pcard add" data-act="newProfile">' + ic('plus', 34) + '<b>' + t('addProfile') + '</b></button></div>' + installBlock();
}

const lvlGrid = (cur, act, id) => '<div class="lvls">' + LEVELS.map(k => '<button class="' + (cur === k ? 'sel' : '') + '" data-act="' + act + '" data-v="' + k + '"' + (id ? ' data-id="' + id + '"' : '') + '>' + t('lvl_' + k) + '<small>' + t('lvlAge_' + k) + '</small></button>').join('') + '</div>';
function pformView() {
  const d = S.draft;
  return head(d.id ? t('customize') : t('addProfile'), null, 'cancelForm') +
    '<div class="hero">' + mas(d.mascot, 96) + '</div>' +
    '<label>' + t('name') + '<input id="f_name" class="inp" maxlength="20" value="' + esc(d.name) + '"></label>' +
    '<label>' + t('shopName') + '<input id="f_shop" class="inp" maxlength="28" value="' + esc(d.shopName) + '"></label>' +
    (d.id ? '' : '<label>' + t('lvlPick') + '</label>' + lvlGrid(d.lvl || 'explorer', 'pickLvl', '')) +
    '<label>' + t('chooseBuddy') + '</label><div class="mgrid">' + MASCOTS.map(k => '<button class="mc ' + (d.mascot === k ? 'sel' : '') + '" data-act="pickMascot" data-k="' + k + '">' + mas(k, 52) + '</button>').join('') + '</div>' +
    '<label>' + t('theme') + '</label><div class="seg wrap themes">' + THEMES.map(([k, bg, s2]) => '<button class="' + (d.theme === k ? 'sel' : '') + '" data-act="pickTheme" data-v="' + k + '"><i class="sw2" style="background:linear-gradient(135deg,' + bg + ' 50%,' + s2 + ' 50%)"></i>' + t('th_' + k) + '</button>').join('') + '</div>' +
    '<label>' + t('color') + '</label><div class="sw">' + ACCENTS.map(c => '<button class="' + (d.accent === c ? 'sel' : '') + '" style="background:' + c + '" data-act="pickAccent" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
    (d.lvl === 'little' || (!d.id && S.draft.lvl === 'little') ? '' : '<label>📱 ' + t('holdT') + '</label>' + holdChips(holdOf(d), 'pickHold')) +   // v40: how to hold the phone
    '<label>' + t('currency') + '<select id="f_cur" class="inp">' + CURRENCIES.map(c => '<option ' + (d.currency === c ? 'selected' : '') + '>' + c + '</option>').join('') + '</select></label>' +
    '<button class="btn big" data-act="saveProfile">' + ic('check') + ' ' + t('save') + '</button>';
}

/* v40: sideways, upright, or as the phone is turned */
const holdChips = (cur, act) => '<div class="seg wrap holds">' + HOLDS.map(k => '<button class="' + (cur === k ? 'sel' : '') + '" data-act="' + act + '" data-v="' + k + '"><i class="hpic h' + k + '"></i><b>' + t('hold_' + k) + '</b><small>' + t('holdH_' + k) + '</small></button>').join('') + '</div>';
/* ----- the seller's shop ----- */
function priceTag(x) {
  const d = x.disc || 0;
  return (d ? '<s class="old">' + fmt(x.pr) + '</s>' : '') + '<span class="tag">' + fmt(unitLocal(x)) + '</span>';
}
function productCard(x) {
  const out = x.qty < 1, d = x.disc || 0, low = !out && x.qty <= 2 && feat(S.cur, 'lowstock');
  return '<button class="prod" data-act="prod" data-id="' + x.id + '"><div class="pimg">' + imgOrPh(x) +
    (d ? '<span class="off">' + bdi('-' + d + '%') + '</span>' : '') + (itemDeal(x) ? '<span class="off b2">🎁 ' + bdi('2+1') + '</span>' : '') +
    (out ? '<span class="so">' + (inWh(x) ? '↻ ' + t('refillT') : t('soldOut')) + '</span>' : '<span class="qty' + (low ? ' low' : '') + '">' + (low ? '⚠️ ' : '') + bdi('×' + x.qty) + '</span>') + (inWh(x) ? '<span class="whq">🏬' + bdi(String(inWh(x))) + '</span>' : '') +
    '</div><div class="pname">' + catEmoji(x.cat) + ' ' + esc(x.name) + '</div><div class="prices">' + priceTag(x) + '</div></button>';
}

const restockCost = x => Math.max(minUnit(), rnd(costOf(x) * RESTOCK_N));   // uses the locked cost: changing the price never changes it
function sceneHtml(p, open) {
  const signEq = p.eq.sign, items = SLOTS.filter(s => s !== 'sign').reduce((a, s) => a.concat([p.eq[s], (p.eq2 || {})[s]]), []).filter(Boolean).map(id => (DECOR.find(d => d.id === id) || {}).e).filter(Boolean);
  return '<div class="shopwrap" data-skin="' + p.skin + '"' + (p.awn ? ' style="--a1:' + p.awn + '"' : '') + '><div class="awning"></div><div class="scene"><h1 class="shoptitle ' + (signEq || '') + '">' + esc(p.shopName) + '</h1>' +
    '<div class="decor">' + (items.length ? items.map((e, i) => '<span class="dec d' + (i % 3) + '">' + e + '</span>').join('') : '<span class="muted small">' + t('decorHint') + '</span>') + '</div>' +
    (open === undefined ? '' : '<button class="hang ' + (open ? 'open' : 'closed') + '" data-act="toggleOpen">' + (open ? t('open') : t('closed')) + '</button>') + '</div></div>';
}

function shopView() {
  const p = S.cur, [xi, xn] = xpIn(p), pr = Math.round(xi / xn * 100), open = p.open !== false;
  const rating = p.st.rcount ? (p.st.rsum / p.st.rcount).toFixed(1) : '–';
  const todo = S.orders.filter(o => o.status !== 'delivered').length + S.orders.filter(o => o.cmp && !o.cmp.done).length;
  const unseen = S.orders.some(o => o.src === 'cpu' && !o.seen);
  const low = feat(p, 'lowstock') ? S.products.filter(x => x.qty > 0 && x.qty <= 2).length : 0;
  const ev = todayEvent(p);
  const tool = (act, icn, label, badge, dot) => '<button class="tool" data-act="' + act + '">' + (icn.length > 2 && ICONS[icn] ? ic(icn, 24) : '<i class="te">' + icn + '</i>') + '<span>' + label + '</span>' + (badge ? '<i class="nb' + (dot ? ' pulse' : '') + '">' + badge + '</i>' : '') + '</button>';
  const quick = (act, e, label, badge) => '<button class="quick" data-act="' + act + '"><i>' + e + '</i><span>' + label + '</span>' + (badge ? '<b class="nb">' + badge + '</b>' : '') + '</button>';
  return '<header class="hud"><button class="ibtn" data-act="back" aria-label="' + t('back') + '">' + back() + '</button>' +
    '<button class="ring" data-act="goals" style="--p:' + pr + '" aria-label="' + t('level', { n: level(p) }) + '">' + mas(p.mascot, 40) + '<i class="lvb">' + bdi(String(level(p))) + '</i></button>' +
    '<div class="who"><b>' + esc(p.name) + '</b><small>⭐ ' + rating + ' · ' + t('level', { n: level(p) }) + '</small></div>' +
    (feat(p, 'pic') ? '<button class="ibtn" data-act="msgLog" aria-label="' + t('msgLog') + '">🔔</button>' : '') + '<button class="ibtn" data-act="sound" aria-label="' + t('sound') + '">' + ic(S.sound ? 'volume' : 'mute') + '</button>' +
    '<button class="ibtn" data-act="customize" aria-label="' + t('customize') + '">' + ic('sliders') + '</button></header>' +
    '<div class="wallet"><button class="coins" id="cash" data-act="orders" aria-label="' + t('dailySales') + '"><i class="cn">' + ic('coin', 18) + '</i><b>' + money(p.cash) + '</b></button>' +
    (feat(p, 'jars') ? '<button class="jarchip" data-act="jars" aria-label="' + t('jars') + '">🏦 <b>' + money(p.jars.save) + '</b></button>' : '') + '</div>' +
    (feat(p, 'room') ? roomHtml(p, open) : sceneHtml(p, open)) +
    '<div class="quicks">' + quick('decor', '🎨', t('decor')) + (feat(p, 'room') ? quick('shelves', '🧺', t('shelvesT'), shelves().s.length || '') : '') + (staffOn(p) ? quick('wh', '🏬', t('whT')) + quick('staff', '🧑‍🔧', t('staffT')) + (adsOn(p) ? quick('ads', '📣', t('adsT')) + quick('reviews', '⭐', t('reviewsT')) : '') + (loanOn(p) ? quick('bank', '🏦', t('bankT')) : '') : '') + (typeof lgShow === 'function' && lgShow(p) ? quick('lounge', '🍽️', t('lgT')) : '') + (feat(p, 'jars') ? quick('jars', '🫙', t('jars')) : '') + (feat(p, 'coupons') || feat(p, 'idel') || feat(p, 'fee') ? quick('deals', '🏷️', t('deals')) : '') +
    (feat(p, 'exch') ? quick('exch', '💱', t('exchange')) : '') + (feat(p, 'ledger') ? quick('ledger', '📒', t('ledger')) : '') + '</div>' +
    (S.full ? prodDrawer(p, low) :                      // v31: sideways, the cards live in the bell and the products in a drawer
    (ev ? '<div class="evt">' + ev.e + ' ' + t('ev_' + ev.id) + '</div>' : '') + evCard(p) + growCards(p) + goalHtml(p) + shopCards(p) +
    (low ? '<p class="lowline">⚠️ ' + t('lowStock', { n: low }) + '</p>' : '') +
    (S.products.length ? '<div class="shelf">' + S.products.map(productCard).join('') + '</div>' : '<div class="empty">' + ic('box', 48) + '<p>' + t('emptyShop') + '</p></div>')) +
    tabBar('shop', todo || (unseen ? '•' : ''), unseen);
}
/* v31: the products drawer under the full-screen shop (one tap opens it) */
function prodDrawer(p, low) {
  return '<div class="fdraw' + (S.fdraw ? ' on' : '') + '" id="fdraw"><button class="fdt" data-act="fdraw" aria-expanded="' + !!S.fdraw + '"><i class="fdh"></i>🧺 <span>' + t('nProducts') + '</span><b class="fdn">' + bdi(String(S.products.length)) + '</b>' +
    (low ? '<b class="fdlow">⚠️ ' + bdi(String(low)) + '</b>' : '') + '<i class="fda">' + (S.fdraw ? '▼' : '▲') + '</i></button>' +
    '<div class="fdb"><div class="fdrow"><button class="fdadd" data-act="addItem">' + ic('plus', 22) + '<span>' + t('addItem') + '</span></button>' +
    (S.products.length ? S.products.map(productCard).join('') : '<p class="muted fdempty">' + t('emptyShop') + '</p>') + '</div></div></div>';
}
/* bottom tab bar on the shop's main screens, with the add-item button in the middle */
function tabBar(on, badge, dot) {
  const p = S.cur;
  if (badge === undefined) { badge = S.orders.filter(o => o.status !== 'delivered').length || ''; }
  const tab = (v, act, icn, label, b) => '<button class="tab' + (on === v ? ' on' : '') + '" data-act="' + act + '">' + ic(icn, 22) + '<span>' + label + '</span>' + (b ? '<i class="nb' + (dot ? ' pulse' : '') + '">' + b + '</i>' : '') + '</button>';
  return '<nav class="tabbar">' + tab('shop', 'toShop', 'home', t('tab_shop')) + tab('orders', 'orders', 'truck', t('orders'), badge) +
    '<button class="fab" data-act="addItem" aria-label="' + t('addItem') + '">' + ic('plus', 28) + '</button>' +
    tab('custs', 'custs', 'users', t('customers')) + tab('goals', 'goals', 'target', t('goals')) + '</nav>';
}

function goalHtml(p) {
  if (!feat(p, 'goal')) return '';
  const g = p.goal;
  if (!g) return '<button class="goalc" style="width:100%;color:var(--text);font-weight:800;cursor:pointer" data-act="goalSet">🎯 ' + t('goalSet') + '</button>';
  const base = goalBase(p), pc = Math.min(100, Math.round(base / g.amt * 100));
  return '<div class="goalc"><div class="row" style="margin:0"><b style="flex:1">' + (g.done ? '🏆 ' : '🎯 ') + esc(g.name) + '</b><span class="muted small">' + (feat(p, 'jars') ? '🏦 ' : '') + fmt(Math.min(base, g.amt)) + ' / ' + fmt(g.amt) + '</span></div>' +
    '<div class="xp"><i style="width:' + pc + '%"></i></div>' + (g.done ? '<button class="btn sm" style="margin-top:8px" data-act="goalSet">' + t('goalNew') + '</button>' : '') + '</div>';
}
/* price meter: how the typed price feels to customers, compared with the hidden market price of the category */
function draftUnit(d) {
  const price = parseNum(d.price);
  if (!(price > 0)) return null;
  return rnd(conv(price, d.cur || curCode(), curCode()) * (1 - (d.disc || 0) / 100));
}
function meterHtml(d) {
  const u = draftUnit(d);
  if (u == null) return '<div class="pmeter" id="pmeter"><i>🏷️</i><span class="muted">' + t('pmEmpty') + '</span></div>';
  const r = u / mktOf(d.cat || 'other');
  if (d.cat === 'lux') { const k = r <= 3 ? 'lux' : 'luxhi'; return '<div class="pmeter ' + (r <= 3 ? 'fair' : 'pricey') + ' lux" id="pmeter" role="status"><i>💎</i><span><b>' + t('pm_' + k) + '</b><small>' + t('pmd_' + k) + '</small></span></div>'; }   // v35: luxuries have no top price
  const k = r < 0.8 ? 'cheap' : r <= 1.25 ? 'fair' : 'pricey';
  return '<div class="pmeter ' + k + '" id="pmeter" role="status"><i>' + { cheap: '😀', fair: '🙂', pricey: '😬' }[k] + '</i><span><b>' + t('pm_' + k) + '</b><small>' + t('pmd_' + k) + '</small></span></div>';
}
function stockHtml(d) {          // Merchant and Tycoon: what the first stock costs (half the price for each item)
  if (d.id || !feat(S.cur, 'profit')) return '';
  const price = parseNum(d.price), q = Math.max(1, Math.min(99, parseInt(normDigits(d.qty), 10) || 1));
  if (!(price > 0)) return '<p class="muted small" id="stockln">' + t('stockHint') + '</p>';
  const c = newCost(conv(price, d.cur || curCode(), curCode())), tot = rnd(c * q);
  return '<p class="small" id="stockln" style="color:' + (tot > S.cur.cash ? '#F87171' : 'inherit') + '">📦 ' + t('stockPay', { q: bdi('×' + q), c: fmt(c), t: fmt(tot), m: fmt(S.cur.cash) }) + '</p>';
}
function updItemLive() {         // refresh the meter and the stock line while the kid types (no full render, so the keyboard stays open)
  syncItem();
  const m = $('#pmeter'); if (m) m.outerHTML = meterHtml(S.idraft);
  const s = $('#stockln'); if (s) s.outerHTML = stockHtml(S.idraft);
}
function itemView() {
  const d = S.idraft, cur = d.cur || S.cur.currency, edit = !!d.id;
  return head(edit ? t('editItem') : t('addItem'), null, 'cancelItem') +
    itemPicHtml(d) +
    '<label>' + t('itemName') + '<input id="i_name" class="inp" maxlength="40" value="' + esc(d.name) + '"></label>' +
    '<div class="row two"><label>' + t('price') + '<input id="i_price" class="inp" inputmode="decimal" autocomplete="off" value="' + esc(d.price == null ? '' : d.price) + '"></label>' +
    '<label>' + t('currency') + '<select id="i_cur" class="inp">' + CURRENCIES.map(c => '<option ' + (cur === c ? 'selected' : '') + '>' + c + '</option>').join('') + '</select></label></div>' +
    meterHtml(d) + (!feat(S.cur, 'sum') ? '<button class="btn ghost big" style="margin-top:8px" data-act="suggestPrice">💡 ' + t('suggest') + ' · ' + fmt(mktOf(d.cat || 'other')) + '</button>' : '') +
    '<label>' + t('category') + '</label><div class="chips wrap">' + CATS.filter(c => c[0] !== 'cold' || d.cat === 'cold' || coldOk(S.cur)).map(c => '<button class="chip ' + (d.cat === c[0] ? 'sel' : '') + '" data-act="pickCat" data-v="' + c[0] + '">' + c[1] + ' ' + t('cat_' + c[0]) + '</button>').join('') + '</div>' +
    catNote(d) +
    '<label>' + t('discount') + '</label><div class="seg wrap">' + DISCS.map(n => '<button class="' + (d.disc === n ? 'sel' : '') + '" data-act="pickDisc" data-v="' + n + '">' + (n ? bdi('-' + n + '%') : t('none')) + '</button>').join('') + '</div>' +
    (edit ? '<p class="muted small">' + t('inStock', { n: d.qty }) + ' · ' + t('restockHint') + '</p>' +
      (feat(S.cur, 'profit') ? '<p class="muted small">🔒 ' + t('costLocked', { c: fmt(costOf(S.products.find(x => x.id === d.id) || { pr: 0 })) }) + '</p>' : '') :
      '<label>' + t('quantity') + '<input id="i_qty" class="inp" type="number" inputmode="numeric" min="1" max="99" value="' + esc(d.qty) + '"></label>' + stockHtml(d)) +
    '<button class="btn big" data-act="saveItem">' + ic('check') + ' ' + t('save') + '</button>';
}

/* v35: cold food needs the fridge (when the shop has a room); electronics may come with a warranty; luxuries sell best in their corner */
const coldOk = p => !feat(p, 'room') || ((p.room && p.room.furn) || {}).fridge != null;
function catNote(d) {
  const p = S.cur, fu = (p.room && p.room.furn) || {};
  if (d.cat === 'cold') return '<p class="small catnote" id="catnote">🧊 ' + t(feat(p, 'room') && fu.fridge !== true ? 'coldNeed' : 'coldH') + '</p>';
  if (d.cat === 'elec') return '<div class="chips wrap" id="catnote" style="margin-top:8px"><button class="chip ' + (d.war ? 'sel' : '') + '" data-act="pickWar">🛡️ ' + t('warT', { n: bdi(WAR.pct + '%') }) + ' · ' + t(d.war ? 'on' : 'off') + '</button></div><p class="muted small">' + t('warH', { n: bdi(WAR.pct + '%') }) + '</p>';
  if (d.cat === 'lux') return '<p class="small catnote" id="catnote">💎 ' + t(feat(p, 'room') && fu.luxc !== true ? 'luxNeed' : 'luxH') + '</p>';
  return '';
}

/* ----- customers ----- */
function custsView() {
  const cards = S.customers.map(c => '<div class="ccard"><button class="pcard" data-act="shopAs" data-id="' + c.id + '">' + cface(c, 72) + '<b>' + (loyal(c) ? '⭐ ' : '') + esc(c.name) + '</b>' + (c.mem ? careHearts(c) : '') +
    (isCpu(c) ? '<span class="pill mood">🤖 ' + t('mode_cpu') + '</span>' : '<span class="pill mood">' + mood(c) + ' ' + t(canShop(c) ? 'moodOk' : 'moodNo') + '</span>') + '<small>' + t('pers_' + c.pers) + '</small></button>' +
    '<button class="ibtn ed" data-act="editCust" data-id="' + c.id + '" aria-label="' + t('edit') + '">' + ic('edit', 16) + '</button></div>').join('');
  return head(t('customers'), null, 'toShop') + '<p class="muted small" style="margin-top:0">' + t('custHint') + '</p><div class="cgrid">' + cards +
    '<button class="pcard add" data-act="newCust">' + ic('plus', 34) + '<b>' + t('newCustomer') + '</b></button></div>';
}
function modeHtml(d) {             // manual or robot: chosen when the customer is made; later only parents can change it
  if (!feat(S.cur, 'cpu') && d.mode !== 'cpu') return '';
  const seg = d.id ? '<div class="row"><span class="pill">' + (d.mode === 'cpu' ? '🤖 ' + t('mode_cpu') : '🧑 ' + t('mode_manual')) + '</span><button class="btn ghost sm" style="width:auto;margin:0" data-act="modeSwap">🔒 ' + t('modeParent') + '</button></div>' :
    '<div class="seg"><button class="' + (d.mode !== 'cpu' ? 'sel' : '') + '" data-act="pickMode" data-v="manual">🧑 ' + t('mode_manual') + '</button><button class="' + (d.mode === 'cpu' ? 'sel' : '') + '" data-act="pickMode" data-v="cpu">🤖 ' + t('mode_cpu') + '</button></div>';
  return '<label>' + t('custMode') + '</label>' + seg + '<p class="muted small">' + t('moded_' + (d.mode === 'cpu' ? 'cpu' : 'manual')) + '</p>' +
    (d.mode === 'cpu' ? '<label>' + t('favCats') + '</label><div class="chips wrap">' + CATS.map(c => '<button class="chip ' + (d.favs.includes(c[0]) ? 'sel' : '') + '" data-act="pickFav" data-v="' + c[0] + '">' + c[1] + ' ' + t('cat_' + c[0]) + '</button>').join('') + '</div>' +
      '<div class="chips wrap" style="margin-top:8px"><button class="chip ' + (d.hunt ? 'sel' : '') + '" data-act="pickHunt">🏷️ ' + t('hunt') + ' · ' + t(d.hunt ? 'on' : 'off') + '</button></div><p class="muted small">' + t('huntd') + '</p>' : '');
}
function cformView() {
  const d = S.cdraft;
  return head(d.id ? t('editCustomer') : t('newCustomer'), null, 'cancelCust') +
    (peopleOk() ? '<div class="hero">' + cface(d, 110) + '</div><button class="btn ghost avedit" data-act="avOpen" data-w="cust">👕 ' + t('avEdit') + '</button>' +
      '<label>' + t('name') + '<input id="c_name" class="inp" maxlength="16" value="' + esc(d.name) + '"></label>' + modeHtml(d) :
    '<div class="hero">' + avatar(d.mascot, 100, d.hat, d.color) + '</div>' +
    '<label>' + t('name') + '<input id="c_name" class="inp" maxlength="16" value="' + esc(d.name) + '"></label>' + modeHtml(d) +
    '<label>' + t('chooseBuddy') + '</label><div class="mgrid">' + MASCOTS.map(k => '<button class="mc ' + (d.mascot === k ? 'sel' : '') + '" data-act="pickCm" data-k="' + k + '">' + mas(k, 52) + '</button>').join('') + '</div>' +
    '<label>' + t('hat') + '</label><div class="hats">' + HATS.map(h => '<button class="' + (d.hat === h ? 'sel' : '') + '" data-act="pickHat" data-v="' + h + '">' + (h || '∅') + '</button>').join('') + '</div>' +
    '<label>' + t('bgcolor') + '</label><div class="sw">' + BGS.map(c => '<button class="' + (d.color === c ? 'sel' : '') + '" style="background:' + c + '" data-act="pickBg" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>') +
    '<label>' + t('personality') + '</label><div class="seg">' + PERS.map(x => '<button class="' + (d.pers === x ? 'sel' : '') + '" data-act="pickPers" data-v="' + x + '">' + t('pers_' + x) + '</button>').join('') + '</div>' +
    '<p class="muted small">' + t('persd_' + d.pers) + '</p>' +
    '<button class="btn big" data-act="saveCust">' + ic('check') + ' ' + t('save') + '</button>' +
    (d.id ? '<button class="btn red big" data-act="delCust">' + ic('trash') + ' ' + t('delete') + '</button>' : '');
}

/* ----- the customer's storefront ----- */
function storeGrid() {
  const q = S.q.trim().toLowerCase();
  const list = S.products.filter(x => (S.cat === 'all' || (S.cat === 'fav' ? x.fav : x.cat === S.cat)) && (!q || x.name.toLowerCase().includes(q)));
  if (!list.length) return '<div class="empty" style="grid-column:1/-1">' + ic('search', 40) + '<p>' + t('noResults') + '</p></div>';
  const back = feat(S.cur, 'room') ? shelves().s : [];
  return list.map(x => {
    const away = back.includes(x), out = x.qty < 1 || away, inCart = (S.cart.find(l => l.id === x.id) || {}).qty || 0, d = x.disc || 0;
    return '<div class="prod ' + (out ? 'out' : '') + '"><div class="pimg" data-act="pview" data-id="' + x.id + '">' + imgOrPh(x) +
      (d ? '<span class="off">' + bdi('-' + d + '%') + '</span>' : '') + (itemDeal(x) ? '<span class="off b2">🎁 ' + bdi('2+1') + '</span>' : '') +
      '<button class="heart ' + (x.fav ? 'on' : '') + '" data-act="fav" data-id="' + x.id + '" aria-label="' + t('favorites') + '">' + ic('heart', 16) + '</button>' +
      (out ? '<span class="so">' + (away ? '📦 ' + t('sh_s') : t('soldOut')) + '</span>' : '') + '</div>' +
      '<div class="pname">' + esc(x.name) + '</div><div class="prices">' + priceTag(x) + '</div>' +
      '<button class="btn sm" data-act="addCart" data-id="' + x.id + '"' + (out ? ' disabled' : '') + '>' + ic('cart', 16) + ' ' + (inCart ? t('inCart', { n: inCart }) : t('addCart')) + '</button></div>';
  }).join('');
}
const cartBadge = n => '<i class="nb" id="nb" style="display:' + (n ? 'flex' : 'none') + '">' + n + '</i>';
function cartBar() {
  const T = cartTotals();
  return '<div class="dock" id="cartbar"><button class="btn" data-act="cart">' + ic('cart') + ' ' + t('viewCart') + ' (' + T.count + ') · ' + fmt(T.total) + '</button></div>';
}
function storeView() {
  const c = S.shopper, p = S.cur, T = cartTotals();
  return '<header class="top"><button class="ibtn" data-act="back" aria-label="' + t('back') + '">' + back() + '</button>' +
    '<div class="me">' + cface(c, 36) + '<b>' + esc(c.name) + '</b></div>' +
    '<div class="row"><span class="pill mood" id="wallet">' + mood(c) + '</span><button class="ibtn" id="cbtn" data-act="cart" aria-label="' + t('yourCart') + '">' + ic('cart') + cartBadge(T.count) + '</button></div></header>' +
    '<h1 class="shoptitle" style="margin-top:0">' + esc(p.shopName) + '</h1>' +
    '<div class="search">' + ic('search', 18) + '<input id="q" class="inp" placeholder="' + t('search') + '" value="' + esc(S.q) + '"></div>' +
    '<div class="chips"><button class="chip ' + (S.cat === 'all' ? 'sel' : '') + '" data-act="setCat" data-v="all">' + t('all') + '</button><button class="chip ' + (S.cat === 'fav' ? 'sel' : '') + '" data-act="setCat" data-v="fav">♥ ' + t('favorites') + '</button>' +
    CATS.map(x => '<button class="chip ' + (S.cat === x[0] ? 'sel' : '') + '" data-act="setCat" data-v="' + x[0] + '">' + x[1] + ' ' + t('cat_' + x[0]) + '</button>').join('') + '</div>' +
    '<div class="storecols"><div class="shelf" id="grid">' + storeGrid() + '</div><aside id="cartpane">' + (isWide() ? cartHtml() : '') + '</aside></div>' + cartBar();
}
const isWide = () => window.matchMedia && matchMedia('(min-width:1000px)').matches;
const paneOn = () => !!$('#cartpane') && isWide();
let wasWide = isWide();
window.addEventListener('resize', () => { const w = isWide(); if (w !== wasWide) { wasWide = w; if (S.view === 'store' && !$('#ov')) render(); else if (S.view === 'store') { closeSheet(); render(); } } });
function refreshCart() {                      // the cart lives in the side panel on wide screens, in a sheet otherwise
  const a = $('#cartpane');
  if (a) a.innerHTML = isWide() ? cartHtml() : '';
  if (!paneOn() && $('#ov') && S.cartOpen) sheet(cartHtml());
}
function updateStore() {
  const g = $('#grid'), cb = $('#cartbar'), nb = $('#nb'), T = cartTotals();
  if (g) g.innerHTML = storeGrid();
  if (cb) cb.outerHTML = cartBar();
  const pa = $('#cartpane'); if (pa && isWide()) pa.innerHTML = cartHtml();
  if (nb) { nb.textContent = T.count; nb.style.display = T.count ? 'flex' : 'none'; }
}

function cartHtml() {
  const T = cartTotals();
  if (!T.ls.length) return '<h2>' + t('yourCart') + '</h2><div class="empty">' + ic('cart', 44) + '<p>' + t('cartEmpty') + '</p></div><button class="btn big" data-act="closeSheet">' + t('keepShopping') + '</button>';
  const mathOn = feat(S.cur, 'sum');
  return '<h2>' + t('yourCart') + '</h2>' + T.ls.map(l => '<div class="line"><div class="thumb">' + imgOrPh(l.x, 20) + '</div><div class="lt"><b>' + esc(l.x.name) + '</b><span class="muted small">' + fmt(l.unit) + '</span></div>' +
    '<div class="stp"><button class="ibtn" data-act="qtyMinus" data-id="' + l.x.id + '" aria-label="-">' + ic('minus', 16) + '</button><b>' + l.qty + '</b><button class="ibtn" data-act="qtyPlus" data-id="' + l.x.id + '" aria-label="+">' + ic('plus', 16) + '</button></div>' +
    '<b class="lp">' + fmt(rnd(l.unit * l.qty)) + '</b></div>').join('') +
    (feat(S.cur, 'coupons') ? '<div class="row" style="margin-top:12px"><input id="cpn" class="inp" style="flex:1" placeholder="' + t('coupon') + '" value="' + (S.coupon ? esc(S.coupon.code) : '') + '"><button class="btn ghost" style="flex:none" data-act="applyCoupon">' + t('apply') + '</button></div>' : '') +
    (S.cpnErr ? '<p class="err" style="margin:4px 0">' + S.cpnErr + '</p>' : '') +
    (mathOn ? '<p class="center muted" style="margin:12px 0 0">🧮 ' + t('addUpHint') + (T.pct ? ' · ' + t('coupon') + ' ' + bdi('-' + T.pct + '%') : '') + (T.free ? ' · 🎁 ' + t('dealB2g1') : '') + (T.freeDel ? ' · 🚚 ' + t('freeDel') : '') + (T.fee ? ' · ' + t('fee') : '') + '</p>' :
      '<div class="tot"><span>' + t('subtotal') + '</span><b>' + fmt(T.gross) + '</b></div>' +
      (T.free ? '<div class="tot"><span>🎁 ' + t('dealB2g1') + '</span><b>' + sgn('-', T.free) + '</b></div>' : '') +
      (T.freeDel ? '<div class="tot"><span>🚚 ' + t('freeDel') + '</span><b>' + fmt(0) + '</b></div>' : '') +
      (T.disc ? '<div class="tot"><span>' + t('coupon') + ' ' + bdi('(-' + T.pct + '%)') + '</span><b>' + sgn('-', T.disc) + '</b></div>' : '') +
      (T.fee ? '<div class="tot"><span>' + t('fee') + '</span><b>' + sgn('+', T.fee) + '</b></div>' : '') +
      '<div class="tot big"><span>' + t('total') + '</span><b>' + fmt(T.total) + '</b></div>') +
    '<div class="row"><button class="btn ghost" data-act="closeSheet">' + t('keepShopping') + '</button><button class="btn" data-act="checkout">' + ic(mathOn ? 'target' : 'check') + ' ' + t(mathOn ? 'addUp' : 'checkout') + '</button></div>';
}
const focusSoon = sel => setTimeout(() => { const i = $(sel); if (i) i.focus(); }, 80);
function niceUp(v) {
  for (let e = 1; e <= 1e8; e *= 10) for (const m of [e, 2 * e, 5 * e]) if (m > v) return m;
  return Math.ceil(v) + 1;
}
/* checkout is a short chain of stages: sum (add up), change (or 'auto' = the app shows it), profit (Tycoon) */
function enterStage(i) {
  const P = S.pay; P.i = i; P.stage = P.stages[i]; P.tries = 0; P.reveal = false; P.err = '';
  P.target = P.stage === 'sum' ? (P.hard ? P.total : P.sub) : P.stage === 'change' ? rnd(P.bill - P.total) : P.stage === 'profit' ? rnd(P.total - P.cost) : null;
  P.rounded = P.stage === 'sum' && P.hard && P.pct > 0 && Math.abs(P.sub * P.pct / 100 - P.disc) > 1e-6;   // the coupon amount was rounded to the shop's coins
  sheet(payHtml());
  if (P.stage !== 'auto') focusSoon('#ans');
}
function nextStage() {
  const P = S.pay;
  if (P.i + 1 >= P.stages.length) return P.inv ? finishInvoice() : finishOrder(P.ok, P.asked, P.res, P.chg);
  enterStage(P.i + 1);
}
const payLines = () => S.pay && S.pay.inv ? S.pay.inv.items : cartLines().map(l => ({ name: l.x.name, qty: l.qty, unit: l.unit }));
function payHtml() {
  const P = S.pay, c = S.shopper, st = P.stage;
  const tl = (k, v, cls) => '<div class="tot ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
  const coupon = P.pct ? tl(t('coupon') + ' ' + bdi('(-' + P.pct + '%)'), '', '') : '';
  if (st === 'auto') {
    return '<h2>' + t('checkout') + '</h2>' + (P.disc ? tl(t('coupon'), sgn('-', P.disc)) : '') + (P.fee ? tl(t('fee'), sgn('+', P.fee)) : '') + tl(t('total'), fmt(P.total), 'big') +
      '<p class="center muted">' + t('customerPays', { n: esc(c.name) }) + '</p><div class="note">' + fmt(P.bill) + '</div>' +
      '<p class="center" style="font-size:18px">' + t('yourChange') + '</p><div class="note ok">' + fmt(rnd(P.bill - P.total)) + '</div>' +
      '<button class="btn big" data-act="ansNext">' + t('next') + '</button>';
  }
  let head2 = '', ctx = '', q = '';
  if (st === 'sum') {
    head2 = P.inv ? '🧾 ' + t('invTitle') : '🧮 ' + t('addUp'); q = P.inv ? t('invQ') : t(P.hard ? 'sumQ2' : 'sumQ');
    ctx = payLines().map(l => '<div class="tot"><span>' + esc(l.name) + ' ' + bdi('×' + l.qty) + ' <small class="muted">(' + fmt(l.unit) + ')</small></span></div>').join('') +
      (P.free ? tl('🎁 ' + t('dealB2g1'), sgn('-', P.free)) : '') +
      (P.hard && P.pct ? tl(t('coupon'), bdi('-' + P.pct + '%')) : '') + (P.hard && P.fee ? tl(t('fee'), sgn('+', P.fee)) : '') + (P.hard && P.war ? tl('🛡️ ' + t('warLine'), sgn('+', P.war)) : '') + (P.hard && P.freeDel ? tl('🚚 ' + t('freeDel'), fmt(0)) : '');
  } else if (st === 'change') {
    head2 = t('checkout'); q = t('giveChange');
    ctx = (P.disc ? tl(t('coupon'), sgn('-', P.disc)) : '') + (P.fee ? tl(t('fee'), sgn('+', P.fee)) : '') + tl(t('total'), fmt(P.total), 'big') +
      '<p class="center muted">' + t('customerPays', { n: esc(c.name) }) + '</p><div class="note">' + fmt(P.bill) + '</div>';
  } else {
    head2 = '📈 ' + t('profitQT'); q = t('profitQ');
    ctx = tl(t('soldFor'), fmt(P.total)) + tl(t('itemsCost'), fmt(P.cost));
  }
  return '<h2>' + head2 + '</h2>' + ctx + '<p class="center" style="font-size:18px">' + q + '</p>' + (P.rounded ? '<p class="center muted small">🔄 ' + t('roundedNote', { u: fmt(minUnit()) }) + '</p>' : '') +
    (P.reveal ? '<div class="note ok">' + fmt(P.target) + '</div><button class="btn big" data-act="ansNext">' + t('next') + '</button>' :
      '<input id="ans" class="inp pin" style="letter-spacing:2px" inputmode="decimal" placeholder="?" autocomplete="off"><p class="err">' + (P.err || '') + '</p>' +
      '<div class="row"><button class="btn ghost" data-act="ansSkip">' + t('skip') + '</button><button class="btn" data-act="ansCheck">' + ic('check') + ' ' + t('check') + '</button></div>');
}
function doneHtml(o, math) {   // math = number of correct answers
  return '<div class="center sold"><div class="okwrap"><div class="okbig">' + ic('check', 46) + '</div>' + [-60, -20, 20, 60].map((x, i) => '<span class="coin" style="--dx:' + x + 'px;--d:' + (0.3 + i * 0.1) + 's"></span>').join('') + '</div>' +
    '<h2>' + t('orderPlaced') + '</h2><p class="muted">#' + o.n + ' · ' + fmt(o.total, o.cur) + (math ? ' · ' + bdi('+' + o.xp + ' XP') + ' 🧮' : '') + '</p>' +
    '<p>' + t('thanks', { n: esc(o.cname) }) + '</p><p class="muted small">' + t('thanksSub') + '</p>' +
    '<div class="row"><button class="btn ghost" data-act="closeSheet">' + t('keepShopping') + '</button><button class="btn" data-act="toShop">' + ic('shop') + ' ' + t('myShop') + '</button></div></div>';
}

/* ----- orders and daily sales ----- */
function orderRow(o) {
  const wait = o.status !== 'delivered' && Date.now() - o.ts > 864e5;
  return '<button class="orow" data-act="order" data-id="' + o.id + '"><span class="muted">#' + o.n + '</span>' + oface(o, 34) + '<b class="gr">' + (o.vip ? '👑 ' : o.src === 'cpu' ? '🤖 ' : '') + esc(o.cname) +
    (o.src === 'cpu' && !o.seen && o.status !== 'delivered' ? ' <i class="newtag">' + t('newTag') + '</i>' : '') + (wait ? ' <span title="' + t('waitLong') + '">⏰</span>' : '') + (o.cmp && !o.cmp.done ? ' ⚠️' : '') + (o.walk ? ' <span title="' + t('cmShop') + '">🏪</span>' : o.by === 'h2' ? ' <span title="' + t('adBy', { n: esc(helperName(S.cur, 'h2')) }) + '">🧑‍💼</span>' : '') + '</b><span class="st ' + o.status + '">' + t('st_' + o.status) + '</span><b>' + fmt(o.total, o.cur) + '</b></button>';
}
function ordersView() {
  const now = today(), day = S.day || now;
  const dayOrders = S.orders.filter(o => o.day === day);
  const ocost = o => o.cost != null ? o.cost : rnd(o.items.reduce((a, i) => a + rnd(i.unit * 0.5, o.cur) * i.qty, 0), o.cur);
  const profit = dayOrders.reduce((s, o) => s + inCur(o.total - ocost(o), o.cur), 0);
  const rev = dayOrders.reduce((s, o) => s + inCur(o.total, o.cur), 0), items = dayOrders.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0);
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(day, i - 6));
  const sums = days.map(k => S.orders.filter(o => o.day === k).reduce((s, o) => s + inCur(o.total, o.cur), 0)), mx = Math.max(...sums, 0.0001);
  const todo = S.orders.filter(o => o.status !== 'delivered').sort((a, b) => a.ts - b.ts);
  const done = dayOrders.filter(o => o.status === 'delivered').sort((a, b) => b.ts - a.ts);
  return head(t('dailySales'), null, 'toShop') +
    '<div class="datenav"><button class="ibtn" data-act="dayPrev" aria-label="' + t('prev') + '"><span class="flip">' + ic('chev-l') + '</span></button><b>' + (day === now ? t('today') + ' · ' : '') + dlabel(day) + '</b><button class="ibtn" data-act="dayNext" aria-label="' + t('next') + '" ' + (day >= now ? 'disabled style="opacity:.35"' : '') + '><span class="flip">' + ic('chev-r') + '</span></button></div>' +
    '<div class="metrics"><div class="metric"><b>' + money(rev) + '</b><span>' + t('revenue') + '</span></div><div class="metric"><b>' + dayOrders.length + '</b><span>' + t('orders') + '</span></div><div class="metric"><b>' + items + '</b><span>' + t('itemsSold') + '</span></div>' + (feat(S.cur, 'profit') ? '<div class="metric"><b style="color:' + (profit < 0 ? '#F87171' : '#4ADE80') + '">' + money(profit) + '</b><span>' + t('profit') + '</span></div>' : '') + '</div>' +
    '<div class="bars">' + days.map((k, i) => '<button class="bar ' + (k === day ? 'sel' : '') + '" data-act="pickDay" data-v="' + k + '"><i style="height:' + Math.max(3, Math.round(sums[i] / mx * 70)) + 'px"></i><span>' + dlabel(k, { weekday: 'narrow' }) + '</span></button>').join('') + '</div>' +
    missedStrip(day) + (feat(S.cur, 'report') ? '<button class="btn ghost big" style="margin-top:10px" data-act="report">📊 ' + t('report') + '</button>' : '') + (feat(S.cur, 'cpu') ? '<button class="btn ghost big" style="margin-top:10px" data-act="compare">🏪 🌐 ' + t('cmT') + '</button>' : '') +
    '<h2>' + t('toProcess') + ' (' + todo.length + ')</h2>' + (todo.length ? todo.map(orderRow).join('') : '<p class="muted small">' + t('allDone') + '</p>') +
    '<h2>' + t('delivered') + '</h2>' + (done.length ? done.map(orderRow).join('') : '<p class="muted small">' + t('noOrders') + '</p>');
}
function orderHtml(o) {
  const idx = ST.indexOf(o.status), rv = o.review, inv = o.src === 'cpu' && o.status === 'ordered' && !o.chk && feat(S.cur, 'invoice');
  return '<div class="oh"><h2 style="margin:0">' + t('order') + ' #' + o.n + '</h2><span class="st ' + o.status + '">' + t('st_' + o.status) + '</span></div>' +
    '<div class="who">' + oface(o, 40) + '<b>' + (o.vip ? '👑 ' : o.src === 'cpu' ? '🤖 ' : '') + esc(o.cname) + '</b>' + (o.chk ? '<span class="pill">' + (o.chk === 'ok' || o.chk === 1 ? '🧾 ✓' : '🧾 🔎') + '</span>' : '') + (o.walk ? '<span class="pill">🏪 ' + t('cmShop') + '</span>' : '') + (o.by === 'h2' ? '<span class="pill">🧑‍💼 ' + t('adBy', { n: esc(helperName(S.cur, 'h2')) }) + '</span>' : '') + '</div>' +
    '<div class="tl">' + ST.map((s, i) => '<div class="step ' + (i <= idx ? 'on' : '') + '"><span class="dot">' + ic(ST_ICON[s], 18) + '</span><small>' + t('st_' + s) + '</small></div>').join('') + '</div>' +
    o.items.map(i => '<div class="tot"><span>' + esc(i.name) + ' ' + bdi('×' + i.qty) + '</span><b>' + fmt(rnd(i.unit * i.qty, o.cur), o.cur) + '</b></div>').join('') +
    (o.free ? '<div class="tot"><span>🎁 ' + t('dealB2g1') + '</span><b>' + sgn('-', o.free, o.cur) + '</b></div>' : '') +
    (o.disc ? '<div class="tot"><span>' + esc(o.code) + ' ' + bdi('(-' + o.pct + '%)') + '</span><b>' + sgn('-', o.disc, o.cur) + '</b></div>' : '') +
    (o.freeDel ? '<div class="tot"><span>🚚 ' + t('freeDel') + '</span><b>' + fmt(0, o.cur) + '</b></div>' : '') +
    (o.fee ? '<div class="tot"><span>' + t('fee') + '</span><b>' + sgn('+', o.fee, o.cur) + '</b></div>' : '') +
    (o.war ? '<div class="tot"><span>🛡️ ' + t('warLine') + '</span><b>' + sgn('+', o.war, o.cur) + '</b></div>' : '') +
    '<div class="tot big"><span>' + t('total') + '</span><b>' + fmt(o.total, o.cur) + '</b></div>' +
    (feat(S.cur, 'profit') && o.cost != null ? '<div class="tot muted"><span>' + t('itemsCost') + '</span><b>' + fmt(o.cost, o.cur) + '</b></div><div class="tot"><span>' + t('profit') + '</span><b>' + fmt(rnd(o.total - o.cost, o.cur), o.cur) + '</b></div>' : '') +
    (rv ? '<div class="review">' + stars(rv.stars) + '<p>“' + (rv.late || rv.stars < 3 ? t('lateRv') : t('rv' + rv.stars + '_' + rv.k)) + '”</p>' + (o.tip ? '<p class="tag">' + sgn('+', o.tip, o.cur) + ' ' + t('tip') + '</p>' : '') + '</div>' : '') +
    cmpHtml(o) +
    (o.status !== 'delivered' ? '<button class="btn big" data-act="advance" data-id="' + o.id + '">' + (inv ? '🧾 ' + t('invTitle') : ic(ST_ICON[ST[idx + 1]]) + ' ' + t('adv_' + o.status)) + '</button>' : '') +
    '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}

/* ----- goals: missions, badges, ranks ----- */
function goalsView() {
  const p = S.cur, tab = S.gtab;
  let body = '';
  if (tab === 'missions') {
    body = tierHtml(p) + '<p class="muted small">' + t('missionsHint') + '</p>' + ensureMissions(p).list.map(m => {
      const d = MISSIONS.find(x => x.id === m.id), ok = m.prog >= d.goal;
      return '<div class="mis"><div class="row" style="margin:0"><b style="flex:1">' + t('m_' + d.id, { n: d.goal }) + '</b><span class="pill gold">' + ic('coin', 14) + ' ' + money(lp(d.r)) + '</span></div>' +
        '<div class="xp" style="margin:8px 0"><i style="width:' + Math.round(m.prog / d.goal * 100) + '%"></i></div>' +
        '<div class="row" style="margin:0"><span class="muted small" style="flex:1">' + m.prog + ' / ' + d.goal + '</span>' +
        (m.claimed ? '<span class="st delivered">' + t('claimed') + ' ✓</span>' : '<button class="btn sm" style="width:auto;margin:0" data-act="claim" data-id="' + m.id + '"' + (ok ? '' : ' disabled') + '>' + t('claim') + '</button>') + '</div></div>';
    }).join('') + chestHtml(p);
  } else if (tab === 'album') {
    body = albumHtml(p);
  } else if (tab === 'quests') {
    body = questHtml();
  } else if (tab === 'badges') {
    body = '<div class="bgrid">' + BADGES.map(b => { const on = p.badges.includes(b.id); return '<div class="badge-t ' + (on ? '' : 'lock') + '"><i>' + b.e + '</i><b>' + t('b_' + b.id) + '</b><small class="muted">' + t('bd_' + b.id) + '</small></div>'; }).join('') + '</div>';
  } else {
    const usdv = x => x.st.rev / rateOf(x.currency), rows = S.profiles.slice().sort((a, b) => usdv(b) - usdv(a));
    body = rows.map((x, i) => '<div class="prow"><b style="flex:none;width:26px">' + (['🥇', '🥈', '🥉'][i] || (i + 1)) + '</b>' + mas(x.mascot, 40) + '<div class="gr"><b>' + esc(x.name) + '</b><div class="muted small">' + t('level', { n: level(x) }) + ' · ' + t('sold') + ': ' + x.st.sold + '</div></div><span class="pill gold">' + money(x.st.rev, x.currency) + '</span></div>').join('');
  }
  return head(t('goals'), null, 'toShop') + '<div class="seg gseg">' + ['missions'].concat(feat(p, 'quests') ? ['quests'] : [], ['album', 'badges', 'ranks']).map(k => '<button class="' + (tab === k ? 'sel' : '') + '" data-act="gtab" data-v="' + k + '">' + t('tab_' + k) + '</button>').join('') + '</div><div style="margin-top:10px">' + body + '</div>';
}

/* ----- decoration shop and deals ----- */
const floorSwatch = id => id === 'checker' ? '<path d="M0 0h10v7H0zM20 0h10v7H20zM10 7h10v7H10zM30 7h10v7H30zM0 14h10v7H0zM20 14h10v7H20zM10 21h10v7H10zM30 21h10v7H30z" class="rw-chk"/>' :
  id === 'stone' ? '<rect x="1" y="1" width="18" height="12" rx="3" class="rw-stone0"/><rect x="21" y="1" width="18" height="12" rx="3" class="rw-stone1"/><rect x="1" y="15" width="18" height="12" rx="3" class="rw-stone2"/><rect x="21" y="15" width="18" height="12" rx="3" class="rw-stone0"/>' :
  id === 'tiles' ? '<path d="M1 1h12v8H1zM14 1h12v8H14zM27 1h12v8H27zM1 10h12v8H1zM14 10h12v8H14zM27 10h12v8H27zM1 19h12v8H1zM14 19h12v8H14zM27 19h12v8H27z" class="rw-tile"/>' :
  id === 'marble' ? '<rect width="40" height="28" rx="6" class="rw-marble"/><path d="M4 4q10 8 6 14t12 8M26 2q-6 10 4 14" class="rw-vein"/>' :
  '<g class="rw-tiles"><path d="M10 0V28M20 0V28M30 0V28M0 9H10M20 9H30M10 19H20M30 19H40"/></g>';
function roomDecorHtml(p) {          // the walk-in room: wallpaper, paint, floor, rug, door, wall things, move mode
  const r = p.room, lv = level(p);
  const card = (kind, id, e, price, need, on, owned) => {
    const lock = lv < need, own = !price || owned;
    return '<button class="rcard' + (on ? ' sel' : '') + '" data-act="roomPick" data-k="' + kind + '" data-v="' + id + '"' + (lock ? ' disabled' : '') + '>' + e + '<b>' + t('r' + kind[0] + '_' + id) + '</b><small>' +
      (lock ? '🔒 ' + t('level', { n: need }) : own ? (on ? '✓' : t('equip')) : money(lp(price))) + '</small></button>';
  };
  const sw = (k, id) => '<svg viewBox="0 0 40 28" class="rsw rsw-' + k + '-' + id + '"><rect width="40" height="28" rx="6"/>' + (k === 'w' && WALLPAT[id] ? '<defs>' + WALLPAT[id].replace('id="wp"', 'id="wps' + id + '"') + '</defs><rect width="40" height="28" rx="6" fill="url(#wps' + id + ')"/>' : '') + (k === 'f' ? floorSwatch(id) : '') + '</svg>';
  const own = id => (r.own || []).includes(id), rugOwn = own('f_carpet') || own('rug');
  const rug = rugOwn ? '<div class="swr"><button class="auto ' + (r.rug ? '' : 'sel') + '" data-act="roomPick" data-k="rug" data-v="">' + t('none') + '</button>' + ROOM_RUGS.map(c => '<button class="' + (r.rug === c ? 'sel' : '') + '" style="background:' + c + '" data-act="roomPick" data-k="rug" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' :
    '<div class="rcards">' + '<button class="rcard" data-act="roomPick" data-k="rug" data-v="' + ROOM_RUGS[0] + '"' + (lv < RUG[1] ? ' disabled' : '') + '><svg viewBox="0 0 40 28" class="rsw"><rect width="40" height="28" rx="6" fill="#E2B887"/><rect x="5" y="4" width="30" height="20" rx="3" class="rw-rug" style="fill:' + ROOM_RUGS[0] + '"/><rect x="9" y="8" width="22" height="12" rx="2" class="rw-rug2"/></svg><b>' + t('rugT') + '</b><small>' + (lv < RUG[1] ? '🔒 ' + t('level', { n: RUG[1] }) : money(lp(RUG[0]))) + '</small></button></div>';
  return '<h3 class="sech">🏠 ' + t('roomT') + '</h3>' + '<div class="row two" style="margin-top:8px"><button class="btn ghost" style="margin:0" data-act="roomEdit">✋ ' + t('roomMove') + '</button><button class="btn ghost" style="margin:0" data-act="shelves">🧺 ' + t('shelvesT') + '</button></div>' +
    '<button class="btn ghost avkb" data-act="furn">🛒 ' + t('furnT') + '</button>' +
    (p.lg && p.lg.own ? '<button class="btn ghost avkb" data-act="lgDecorGo">🍽️ ' + t('lgDecT') + '</button>' : '') +       // v33: the lounge is decorated on its own
    (peopleOk() ? '<button class="btn ghost avkb" data-act="avOpen" data-w="keeper">🧑‍💼 ' + t('avKeeperB') + '</button>' : '') +
    '<div class="muted small" style="margin-top:10px">🐾 ' + t('petSndT') + '</div><div class="chips wrap"><button class="chip ' + (SFX.pets ? 'sel' : '') + '" data-act="petSnd" data-v="1">' + t('on') + '</button><button class="chip ' + (SFX.pets ? '' : 'sel') + '" data-act="petSnd" data-v="0">' + t('off') + '</button></div>' +
    (p.lg && p.lg.own ? '<div id="lmset">' + lmuRow() + '</div>' : '') +
    '<div class="muted small" style="margin-top:10px">🧊 ' + t('lookT') + ' · ' + t('lookHint') + '</div><div class="chips wrap">' + R3D_LOOKS.map(k => '<button class="chip ' + (r3dPref() === k ? 'sel' : '') + '" data-act="lookPick" data-v="' + k + '">' + t('look_' + k) + '</button>').join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">' + t('roomWall') + '</div><div class="rcards">' + ROOM_WALLS.map(([id, pr, nd]) => card('wall', id, sw('w', id), pr, nd, r.wall === id, own('w_' + id))).join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">' + t('roomPaint') + '</div><div class="swr"><button class="auto ' + (r.wc ? '' : 'sel') + '" data-act="roomPick" data-k="paint" data-v="">' + t('auto') + '</button>' + ROOM_PAINT.map(c => '<button class="' + (r.wc === c ? 'sel' : '') + '" style="background:' + c + '" data-act="roomPick" data-k="paint" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">' + t('roomFloor') + '</div><div class="rcards">' + ROOM_FLOORS.map(([id, pr, nd]) => card('floor', id, sw('f', id), pr, nd, r.floor === id, own('f_' + id))).join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">🧱 ' + t('dadoT') + '</div><div class="rcards">' + DADOS.map(([id, pr, nd]) => card('dado', id, dadoSw(id), pr, nd, r.dado === id, own('d_' + id))).join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">🟥 ' + t('rugT') + (rugOwn ? ' · ' + t('rugHint') : '') + '</div>' + rug +
    (rugOwn ? '<div class="rcards">' + RUGK.map(k => card('rugk', k[0], rugSw(k, r.rug || ROOM_RUGS[0]), k[0] === 'oval' ? 0 : k[5], k[6], (r.rugk || 'oval') === k[0] && !!r.rug, own('k_' + k[0]))).join('') + '</div>' : '') +
    '<div class="muted small" style="margin-top:10px">' + t('roomDoor') + '</div><div class="swr"><button class="auto ' + (r.door ? '' : 'sel') + '" data-act="roomPick" data-k="door" data-v="">' + t('auto') + '</button>' + BGS.concat(ACCENTS).map(c => '<button class="' + (r.door === c ? 'sel' : '') + '" style="background:' + c + '" data-act="roomPick" data-k="door" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">🪵 ' + t('roomMat') + '</div><div class="rcards">' + WOODS.map(([id, a, b, c, d, pr, nd]) => card('mat', id, '<svg viewBox="0 0 40 28" class="rsw"><rect width="40" height="28" rx="6" fill="' + (b || 'var(--accent)') + '"/><rect x="4" y="5" width="32" height="7" rx="2" fill="' + (a || 'var(--accent)') + '" opacity="' + (a ? 1 : .6) + '"/><rect x="4" y="15" width="32" height="7" rx="2" fill="' + (c || 'var(--accent)') + '"/></svg>', pr, nd, (r.wood || 'oak') === id, own('m_' + id))).join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">🎉 ' + t('evtT') + '</div><div class="chips wrap">' + TREES.map(k => '<button class="chip ' + ((r.tree || 'auto') === k ? 'sel' : '') + '" data-act="evtPick" data-v="' + k + '">' + TREE_E[k] + ' ' + t('tree_' + k) + '</button>').join('') + '</div>' +
    '<div class="muted small" style="margin-top:10px">' + t('roomItems') + ' · ' + bdi(wallThings(p).length + '/' + wallCap(p)) + '</div><div class="rcards">' + ROOM_ITEMS.map(([id, e, pr, nd]) => card('item', id, SIGN_K(id) ? signHtml(id) : '<i>' + e + '</i>', pr, nd, r.items.includes(id), own('i_' + id))).join('') + '</div>';
}
/* v23: little pictures for the lower wall and the carpet cards */
const DADO_SW = { zel_b: ['#F7F3EA', '#1D4E89', '#E9C46A'], zel_g: ['#FBF6EA', '#2A9D8F', '#E9C46A'], mosaic: ['#48CAE4', '#2A9D8F', '#F4A261'], stripes: ['#FFF1E0', '#F4A261', '#E76F51'], wood: ['#B9773D', '#8A5527', '#D69A5A'], marble: ['#F3F1EE', '#C9B79C', '#B8B8C0'] };
function dadoSw(id) {
  const [a, b, c] = DADO_SW[id] || DADO_SW.wood; let o = '<svg viewBox="0 0 40 28" class="rsw"><rect width="40" height="28" rx="6" fill="#F6E9D6"/><rect y="12" width="40" height="16" fill="' + a + '"/><rect y="11" width="40" height="2.5" fill="#B5542B"/>';
  if (id.startsWith('zel')) for (let x = 4; x < 40; x += 8) o += '<path d="M' + x + ' 15l2 3.5 3.5 .5-2.5 2.5.5 3.5-3.5-1.5-3.5 1.5.5-3.5-2.5-2.5 3.5-.5z" fill="' + b + '"/><circle cx="' + x + '" cy="20.5" r="1.2" fill="' + c + '"/>';
  else if (id === 'mosaic') for (let y = 14; y < 28; y += 4) for (let x = 0; x < 40; x += 4) o += '<rect x="' + (x + .4) + '" y="' + (y + .4) + '" width="3.2" height="3.2" fill="' + [a, b, c, '#fff'][(x * 7 + y * 3) % 4] + '"/>';
  else if (id === 'stripes') for (let x = 2; x < 40; x += 6) o += '<rect x="' + x + '" y="13" width="2.5" height="15" fill="' + b + '"/>';
  else if (id === 'wood') for (let x = 0; x < 40; x += 6) o += '<rect x="' + x + '" y="13" width="1" height="15" fill="' + b + '"/>';
  else o += '<path d="M3 28C8 20 12 22 15 14M22 28c3-6 8-8 10-14" stroke="' + c + '" fill="none"/>';
  return o + '</svg>';
}
function rugSw(k, c) {
  const [, sh, w, d, pat] = k, W = w * 7.5, D = d * 7.5, x = 20 - W / 2, y = 14 - D / 2;
  let o = '<svg viewBox="0 0 40 28" class="rsw"><rect width="40" height="28" rx="6" fill="#E2B887"/>';
  if (sh !== 'r') { const rx = W / 2, ry = D / 2; o += '<ellipse cx="20" cy="14" rx="' + rx + '" ry="' + ry + '" fill="' + c + '"/>' + (pat === 'rings' ? '<ellipse cx="20" cy="14" rx="' + rx * .66 + '" ry="' + ry * .66 + '" fill="#F2E8CF"/><ellipse cx="20" cy="14" rx="' + rx * .36 + '" ry="' + ry * .36 + '" fill="#E9C46A"/>' : '<ellipse cx="20" cy="14" rx="' + rx * .72 + '" ry="' + ry * .72 + '" fill="#fff" opacity=".3"/>'); }
  else { o += '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + D + '" fill="' + c + '"/>';
    if (pat === 'stripes') for (let i = 1; i < 6; i += 2) o += '<rect x="' + (x + i * W / 6) + '" y="' + y + '" width="' + W / 6 + '" height="' + D + '" fill="#F1FAEE"/>';
    else { o += '<rect x="' + (x + W * .08) + '" y="' + (y + D * .12) + '" width="' + W * .84 + '" height="' + D * .76 + '" fill="none" stroke="#F2E8CF" stroke-width="1"/>';
      for (let i = 0; i < 3; i++) { const cx = x + W * (.3 + i * .2); o += '<path d="M' + cx + ' ' + (y + D * .25) + 'l' + W * .07 + ' ' + D * .25 + 'l' + (-W * .07) + ' ' + D * .25 + 'l' + (-W * .07) + ' ' + (-D * .25) + 'z" fill="' + ['#F2E8CF', '#264653', '#E9C46A'][i] + '"/>'; } } }
  return o + '</svg>';
}
/* v23: the furniture sheet: shop furniture with product places, the pet corner (Lv 40) and a bigger room */
function furnHtml() {
  const p = S.cur, r = p.room, lv = level(p), fu = r.furn || {};
  const card = f => { const [id, e, pr, nd, n] = f, lock = lv < nd, st = fu[id];
    return '<div class="dcard fucard' + (st === true ? ' eq' : '') + '"><i>' + e + '</i><b>' + t('fu_' + id) + '</b><small class="muted">' + (n ? t('fuPlaces', { n }) : t('fuh_' + id)) + '</small>' +
      (st === true ? '<span class="pill">✓ ' + t('fuIn') + '</span>' : st === false ? '<button class="btn sm ghost" data-act="roomEdit">🧺 ' + t('fuTrayB') + '</button>' :
        '<button class="btn sm blue" data-act="buyFurn" data-id="' + id + '"' + (lock ? ' disabled' : '') + '>' + (lock ? '🔒 ' + t('level', { n: nd }) : money(lp(pr))) + '</button>') + '</div>'; };
  const sz = r.sz || 0, dim = s => t('szDim', { a: bdi((LSIZE[s][0] + 4.1).toFixed(1)), b: bdi((LSIZE[s][1] + 3.1).toFixed(1)) }), next = ROOM_SZ.find(z => z[0] === sz + 1);
  return '<div class="oh"><h2 style="margin:0">🛒 ' + t('furnT') + '</h2><span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span></div><p class="muted small">' + t('furnHint') + '</p>' +
    '<h3 class="sech">🛒 ' + t('fuShop') + '</h3><div class="dgrid">' + FURN.filter(f => !FURN_PET.includes(f[0])).map(card).join('') + '</div>' +
    '<h3 class="sech">🐾 ' + t('fuPets') + '</h3><div class="dgrid">' + FURN.filter(f => FURN_PET.includes(f[0])).map(card).join('') + '</div>' +
    '<h3 class="sech">📐 ' + t('szT') + '</h3><p class="muted small">' + t('szNow') + ' ' + dim(sz) + '</p>' +
    (next ? '<div class="dcard fucard szcard"><i>📐</i><b>' + dim(next[0]) + '</b><small class="muted">' + t('szHint') + '</small>' +
      '<button class="btn sm blue" data-act="roomSize" data-v="' + next[0] + '"' + (lv < next[2] ? ' disabled' : '') + '>' + (lv < next[2] ? '🔒 ' + t('level', { n: next[2] }) : money(lp(next[1]))) + '</button></div>' : '<p class="muted small">✓ ' + t('szMax') + '</p>') +
    '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}
function decorHtml() {
  const p = S.cur, room = feat(p, 'room');
  const skins = SKINS.map(([k, lv, em]) => { const ok = level(p) >= lv; return '<button class="chip ' + (p.skin === k ? 'sel' : '') + '" data-act="skin" data-v="' + k + '">' + (ok ? em + ' ' + t('skin_' + k) : '🔒 ' + t('skin_' + k) + ' · ' + t('level', { n: lv })) + '</button>'; }).join('');
  const sec = SLOTS.map(s => {
    const two = room && DUO.includes(s), n = [p.eq[s], p.eq2[s]].filter(Boolean).length;
    return '<h3 class="sech">' + t('slot_' + s) + (two ? ' <small class="muted">' + bdi(n + '/2') + '</small>' : s === 'poster' && room ? ' <small class="muted">' + t('onWall') + '</small>' : '') + '</h3><div class="dgrid">' + DECOR.filter(d => d.slot === s && (!d.season || typeof seasonOn !== 'function' || seasonOn(d.season) || p.owned.includes(d.id))).map(d => {
      const own = p.owned.includes(d.id), eq = p.eq[s] === d.id || p.eq2[s] === d.id;
      const home = room && s === 'pet' && eq ? '<button class="btn sm ghost nestb" data-act="homeToggle" data-id="' + d.id + '">' + (p.homes[d.id] !== false ? '🏠 ✓' : '🏠 ' + t('off')) + '</button>' : '';
      return '<div class="dcard ' + (eq ? 'eq' : '') + '"><i>' + d.e + (d.season ? '<sup>' + SEASONS[d.season].e + '</sup>' : '') + '</i><b>' + t('d_' + d.id) + '</b>' + (own ? '<button class="btn sm ' + (eq ? 'ghost' : '') + '" data-act="equip" data-id="' + d.id + '">' + (eq ? t('unequip') : t('equip')) + '</button>' + home : '<button class="btn sm blue" data-act="buyDecor" data-id="' + d.id + '">' + money(lp(d.p)) + '</button>') + '</div>';
    }).join('') + '</div>';
  }).join('');
  return '<div class="oh"><h2 style="margin:0">' + t('decor') + '</h2><span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span></div>' + (room ? roomDecorHtml(p) : '') + sec +
    '<h3 class="sech">' + t('shopTheme') + '</h3><div class="chips wrap">' + skins + '</div>' +
    '<h3 class="sech">' + t('studio') + '</h3><div class="chips wrap"><button class="chip ' + (p.wall !== false ? 'sel' : '') + '" data-act="wall">🖼️ ' + t('wallpaper') + ' · ' + t(p.wall !== false ? 'on' : 'off') + '</button></div>' +
    '<div class="muted small" style="margin-top:8px">' + t('awning') + '</div><div class="swr"><button class="auto ' + (p.awn ? '' : 'sel') + '" data-act="awn" data-v="">' + t('auto') + '</button>' + BGS.concat(ACCENTS).map(c => '<button class="' + (p.awn === c ? 'sel' : '') + '" style="background:' + c + '" data-act="awn" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
    '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}
/* the shelves: what stands on the wall shelf, the middle shelf, and what waits in the stockroom */
function shelvesHtml() {
  const L = shelves(), P = placesOf(S.cur), E = k => ({ w: '🧱', m: '🛒', s: '📦' })[k] || (FURN.find(f => f[0] === k) || [])[1], N = k => k.length > 1 ? t('fu_' + k) : t('sh_' + k);   // v23: and the bought furniture
  const keys = P.map(q => q[0]).concat('s');
  const row = (x, at) => '<div class="prow shrow"><div class="thumb">' + imgOrPh(x, 20) + '</div><b class="gr">' + esc(x.name) + '<small class="muted"> ' + bdi('×' + x.qty) + '</small></b><div class="seg' + (keys.length > 3 ? ' segw' : '') + '">' +
    keys.map(k => !placeOk(x, k) ? '<button disabled aria-hidden="true" class="off">' + E(k) + '</button>' : '<button class="' + (at === k ? 'sel' : '') + '" data-act="shelfMove" data-id="' + x.id + '" data-v="' + k + '" aria-label="' + N(k) + '">' + E(k) + '</button>').join('') + '</div></div>';
  const part = (k, list, cap) => '<h3 class="sech">' + E(k) + ' ' + N(k) + ' <small class="muted">' + bdi(cap ? list.length + '/' + cap : String(list.length)) + '</small></h3>' +
    (k === 's' ? '<p class="muted small">' + t('stockHint') + '</p>' : '') + (list.length ? list.map(x => row(x, k)).join('') : '<p class="muted small">' + t('shEmpty') + '</p>');
  return '<h2>🧺 ' + t('shelvesT') + '</h2><p class="muted small">' + t('shelvesHint') + '</p>' +
    '<div class="space"><span>🏬 ' + t('whT') + '</span><div class="xp"><i style="width:' + Math.min(100, Math.round(whUsed(S.cur) / whCap(S.cur) * 100)) + '%"></i></div><b>' + bdi(whUsed(S.cur) + '/' + whCap(S.cur)) + '</b></div>' +
    (feat(S.cur, 'autofill') ? '' : '<button class="btn ghost" style="width:100%;margin-top:8px" data-act="refillAll">↻ ' + t('refillAllT') + '</button>') + dcHtml(S.cur) + P.map(([k, n]) => part(k, L[k], n)).join('') + part('s', L.s) +
    '<button class="btn big" data-act="closeSheet">' + t('done') + '</button>';
}
/* v15: the deals corner switch (in the Shelves and Deals sheets) */
const dcHtml = p => feat(p, 'idel') && feat(p, 'room') ? '<button class="dcsw' + (p.room.dealc ? ' on' : '') + '" data-act="dealCorner"><span class="te2">🏷️</span><span class="gr"><b>' + t('dcT') + '</b><small class="muted"> ' + t('dcHint') + '</small></span><i class="tgl"></i></button>' : '';
function dealsHtml() {
  const p = S.cur;
  const items = feat(p, 'idel') ? '<h3 class="sech">🎁 ' + t('itemDeals') + '</h3><p class="muted small">' + t('itemDealsHint') + '</p>' + S.products.map(x =>
    '<div class="prow dealrow"><div class="thumb">' + imgOrPh(x, 20) + '</div><b class="gr">' + esc(x.name) + '</b><div class="seg">' +
    [['none', t('dealNone')], ['d10', bdi('-10%')], ['d20', bdi('-20%')], ['b2g1', bdi('2+1')]].map(([k, l]) => {
      const on = k === 'b2g1' ? x.deal === 'b2g1' : k === 'none' ? !x.deal && !x.disc : x.disc === +k.slice(1) && !x.deal;
      return '<button class="' + (on ? 'sel' : '') + '" data-act="itemDeal" data-id="' + x.id + '" data-v="' + k + '">' + l + '</button>'; }).join('') + '</div></div>').join('') : '';
  const fd = feat(p, 'fee') ? '<h3 class="sech">🚚 ' + t('freeDel') + '</h3><p class="muted small">' + t('freeDelHint') + '</p><div class="seg wrap">' +
    [['', t('dealNone')], ['items3', t('fd_items3')], ['loyal', '⭐ ' + t('fd_loyal')]].map(([k, l]) => '<button class="' + ((p.freeDel || '') === k ? 'sel' : '') + '" data-act="freeDel" data-v="' + k + '">' + l + '</button>').join('') + '</div>' : '';
  return '<h2>' + t('deals') + '</h2>' + dcHtml(p) + items + fd + '<h3 class="sech">🎟️ ' + t('coupons') + '</h3><p class="muted small">' + t('dealsHint') + '</p>' +
    (p.coupons.length ? p.coupons.map(c => '<div class="prow"><b class="gr">' + esc(c.code) + '</b><span class="pill gold">' + bdi('-' + c.pct + '%') + '</span><button class="ibtn red" data-act="delCoupon" data-code="' + esc(c.code) + '" aria-label="' + t('delete') + '">' + ic('trash') + '</button></div>').join('') : '<p class="muted small">' + t('noCoupons') + '</p>') +
    '<label>' + t('couponCode') + '<input id="ncode" class="inp" maxlength="12" autocapitalize="characters" style="text-transform:uppercase" value="' + esc(S.ncode) + '"></label>' +
    '<div class="seg wrap">' + [5, 10, 15, 20, 30, 50].map(n => '<button class="' + (S.npct === n ? 'sel' : '') + '" data-act="npct" data-v="' + n + '">' + bdi('-' + n + '%') + '</button>').join('') + '</div>' +
    '<button class="btn big" data-act="addCoupon">' + ic('plus') + ' ' + t('add') + '</button><button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}

/* ----- parent panel ----- */
function newExchange() {
  const shop = curCode(), others = CURRENCIES.filter(c => c !== shop), cur = pick(others);
  const amt = nice(lp(pick([5, 10, 20, 25, 40, 50, 100])));
  S.ex = { cur, amt, ans: rnd(amt / rateOf(shop) * rateOf(cur), cur), tries: 0, done: false, show: false, err: '', reward: false };
}
function exchHtml() {
  const E = S.ex, shop = curCode();
  return '<h2>💱 ' + t('exchange') + '</h2><p class="center muted">' + t('exQ', { a: fmt(E.amt), c: E.cur }) + '</p>' +
    '<div class="tot"><span>1 USD</span><b>' + rateOf(shop) + ' ' + shop + '</b></div><div class="tot"><span>1 USD</span><b>' + rateOf(E.cur) + ' ' + E.cur + '</b></div>' +
    (E.done ? '<div class="note ' + (E.show ? '' : 'ok') + '">' + fmt(E.ans, E.cur) + '</div>' + (E.reward ? '<p class="center tag">' + sgn('+', lp(1)) + ' 🎉</p>' : '') +
      '<button class="btn big" data-act="exNext">' + t('next') + '</button><button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>' :
      '<input id="xans" class="inp pin" style="letter-spacing:2px" inputmode="decimal" placeholder="' + E.cur + '?" autocomplete="off"><p class="err">' + (E.err || '') + '</p>' +
      '<div class="row"><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn" data-act="exAnswer">' + ic('check') + ' ' + t('check') + '</button></div>');
}
function lvlHint(p) {              // a suggestion only: the parent decides
  if ((p.hist || []).length < 20) return '';
  const acc = p.hist.reduce((a, b) => a + b, 0) / p.hist.length, i = LEVELS.indexOf(p.lvl);
  if (acc >= 0.85 && i < LEVELS.length - 1) return 'up';
  if (acc < 0.4 && i > 0) return 'down';
  return '';
}
function lvlHtml(p) {
  const hint = lvlHint(p), acc = (p.hist || []).length ? Math.round(p.hist.reduce((a, b) => a + b, 0) / p.hist.length * 100) : null;
  return '<h2>' + esc(p.name) + ' · ' + t('lvlTitle') + '</h2>' + (hint ? '<div class="hintbox">💡 ' + t('hint_' + hint) + '</div>' : '') +
    (acc != null ? '<p class="muted small">' + t('lastAnswers', { n: acc }) + '</p>' : '') +
    lvlGrid(p.lvl, 'setLvl', p.id) + '<p class="muted small">' + t('lvlD_' + p.lvl) + '</p>' +
    '<h3 class="sech">' + t('lvlFeatures') + '</h3><div class="ftl">' + FEATS.map(k => '<button class="ft ' + (feat(p, k) ? 'on' : '') + '" data-act="toggleFt" data-id="' + p.id + '" data-k="' + k + '">' + (feat(p, k) ? '✓ ' : '') + t('ft_' + k) + '</button>').join('') + '</div>' +
    '<button class="btn ghost big" data-act="resetFt" data-id="' + p.id + '">' + t('lvlReset') + '</button><button class="btn big" data-act="closeSheet">' + t('done') + '</button>';
}
function backupNote() {          // remind parents to back up, and say whether the browser promised to keep the data
  const days = S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / 864e5) : null;
  const due = days == null || days >= 7 || days < 0;
  const st = S.persist === true ? '🔒 ' + t('persistYes') : S.persist === false ? '⚠️ ' + t('persistNo') : '';
  return (due ? '<div class="hintbox">💾 ' + (days == null ? t('backupNever') : t('backupOld', { n: Math.max(7, days) })) + '</div>' : '<p class="muted small">✅ ' + t('backupLast', { d: new Date(S.lastBackup).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' }) }) + '</p>') +
    (st ? '<p class="muted small">' + st + '</p>' : '');
}
function parentView() {
  const rows = S.profiles.map(p => '<div class="prow">' + mas(p.mascot, 40) + '<div class="gr"><b>' + esc(p.name) + '</b><div class="muted small">' + t('level', { n: level(p) }) + ' · ' + t('sold') + ': ' + p.st.sold + ' · ' + t('revenue') + ': ' + bdi(fmt(p.st.rev, p.currency)) + (p.st.rcount ? ' · ⭐ ' + (p.st.rsum / p.st.rcount).toFixed(1) : '') + ' · 🧮 ' + bdi(p.st.math + '/' + p.st.mq) + '</div>' +
    '<button class="btn ghost sm" style="margin-top:8px" data-act="lvlSheet" data-id="' + p.id + '">🎓 ' + t('lvl_' + p.lvl) + ' · ' + t('lvlEdit') + (lvlHint(p) ? ' 💡' : '') + '</button> <button class="btn ghost sm" style="margin-top:8px" data-act="skillsSheet" data-id="' + p.id + '">📊 ' + t('skillsT') + '</button></div>' +
    '<button class="ibtn red" data-act="delProfile" data-id="' + p.id + '" aria-label="' + t('delete') + '">' + ic('trash') + '</button></div>').join('');
  return head(t('parent'), null, 'parentDone') +
    '<h2>' + t('profiles') + '</h2>' + rows + '<button class="btn big" data-act="newProfile">' + ic('plus') + ' ' + t('addProfile') + '</button>' +
    '<h2>' + t('rates') + '</h2><div class="rates">' + CURRENCIES.filter(c => c !== 'USD').map(c => '<label>' + c + '<input class="inp" data-rate="' + c + '" inputmode="decimal" value="' + S.rates[c] + '"></label>').join('') + '</div>' +
    '<h2>' + t('backup') + '</h2><p class="muted small">' + t('backupHint') + '</p>' + backupNote() +
    '<div class="row two"><button class="btn blue" data-act="exportData">' + ic('download') + ' ' + t('export') + '</button><label class="btn ghost" style="margin:0"><input type="file" id="fimp" accept="application/json,.json" hidden>' + ic('upload') + ' ' + t('import') + '</label></div>' +
    '<button class="btn ghost big" data-act="changePin">' + ic('lock') + ' ' + t('changePin') + '</button>' + installBlock() + updBlock() +
    '<button class="btn big" data-act="parentDone">' + ic('check') + ' ' + t('done') + '</button>';
}

/* v18: the Arrange screen: a taller room with a floor grid; tap a thing, drag it, turn it (room3d.js does the moving) */
const ED_IC = {
  dice: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><g fill="currentColor" stroke="none"><circle cx="8.7" cy="8.7" r="1.5"/><circle cx="15.3" cy="8.7" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="8.7" cy="15.3" r="1.5"/><circle cx="15.3" cy="15.3" r="1.5"/></g></svg>',
  undo: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  tl: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  tr: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
  done: '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>',
  lays: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  away: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h18l-1.5 12h-15z"/><path d="M8 8V5h8v3"/><path d="M12 11v6M9.5 14.5 12 17l2.5-2.5"/></svg>',
  view: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 4 8l8 4 8-4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M17 19.5a8 3 0 0 1-10 0"/><path d="m8.5 18-1.5 1.5 2 1"/></svg>'
};
function arrangeView() {
  const p = S.cur, b = (ed, act, icn, label, extra) => '<button data-ed="' + ed + '" data-act="' + act + '"' + (extra || '') + '>' + ED_IC[icn] + '<b>' + label + '</b></button>';
  return '<div class="edtop"><span>✏️ ' + t('arrT') + '</span><small>🔒 ' + t('arrClosed') + '</small></div>' + roomHtml(p, false) +
    '<div class="edbar">' + b('view', 'edView', 'view', t('arrView')) + b('lays', 'layouts', 'lays', t('arrLayouts')) + b('undo', 'edUndo', 'undo', t('arrUndo'), ' hidden') + b('dice', 'arDice', 'dice', t('arDice')) +
    b('turn', 'edTurn', 'tl', t('arrTurn'), ' data-v="1" hidden aria-label="↺ ' + t('arrTurn') + '"') + b('turn', 'edTurn', 'tr', t('arrTurn'), ' data-v="-1" hidden aria-label="↻ ' + t('arrTurn') + '"') +
    b('away', 'trayAway', 'away', t('arrAway'), ' hidden') +
    (p.lg && p.lg.own && G3D ? '<button class="lgo" data-act="edToLg"><i>🍽️</i><b>' + t('arrLg') + '</b></button>' : '') +   // v34: arrange the lounge next
    '<button class="go" data-act="edDone">' + ED_IC.done + '<b>' + t('done') + '</b></button></div>' +
    arStrip(p) + '<div id="arside">' + arSideHtml(p) + '</div>';      // v42: the box strip, the wish and style cards (arrange.js)
}
/* v19: ready-made layouts, each with a little map seen from above */
function layMapSvg(L) {
  const X0 = LAY.x0, Z0 = LAY.z0, W = LAY.x1 - X0, D = LAY.z1 - Z0, c = { counter: '#C98B4F', side: '#9A6640', shelf: '#7A4A2A', aqua: '#38BDF8', cage: '#E5B832', rug: '#93C5FD', pine: '#16A34A', plant: '#4ADE80', nest: '#F9A8D4', side2: '#9A6640', island: '#B9773D', fridge: '#94A3B8', luxc: '#9B1B30', stand: '#2A9D8F', basket: '#C8A06A', dogh: '#E9C46A', cattw: '#D4A373', play: '#7C5CFF' };
  let o = '<svg viewBox="0 0 ' + W * 10 + ' ' + D * 10 + '" class="lmap"><rect width="' + W * 10 + '" height="' + D * 10 + '" rx="4" fill="#F3E3C7"/><rect x="' + (LDOOR[0] - X0) * 10 + '" y="0" width="' + (LDOOR[2] - LDOOR[0]) * 10 + '" height="3" fill="#0F9D8A"/>';
  const ks = Object.keys(L.lay).filter(k => L.items[k] && L.items[k] !== 'wall').sort((a, b) => (L.items[a] === 'rug' ? -1 : 0) - (L.items[b] === 'rug' ? -1 : 0));
  for (const k of ks) { const b = layBox(L.items[k], L.lay[k]); if (!b) continue; o += '<rect x="' + ((b[0] - X0) * 10).toFixed(1) + '" y="' + ((b[1] - Z0) * 10).toFixed(1) + '" width="' + ((b[2] - b[0]) * 10).toFixed(1) + '" height="' + ((b[3] - b[1]) * 10).toFixed(1) + '" rx="' + (L.items[k] === 'rug' ? 8 : 2) + '" fill="' + (c[L.items[k]] || '#CBD5E1') + '"' + (L.items[k] === 'rug' ? ' opacity=".7"' : '') + '/>'; }
  return o + '</svg>';
}
function layoutsHtml() {
  const p = S.cur, cur = window.ROOM3D && ROOM3D.edState().lay;
  return '<h2>🗺️ ' + t('layT') + '</h2><p class="muted small">' + t('layHint') + '</p><div class="lgrid">' +
    Object.keys(LPRESETS).map(id => '<button class="lcard" data-act="layPick" data-v="' + id + '">' + layMapSvg(layPreset(p, id, cur)) + '<b>' + LPRESET_E[id] + ' ' + t('lp_' + id) + '</b></button>').join('') +
    '</div><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button>';
}
/* v24: the warehouse: its own little 3D room behind the side door, with the racks the kid buys, and a panel */
function whView() {
  const p = S.cur, F = S.whFull = sideOn() && G3D;      // v34: sideways, the warehouse fills the screen like the shop and the lounge (bar on top, the stock in a drawer)
  document.body.classList.toggle('lgfull', !!F);
  return '<div class="whwrap' + (F ? ' lgwrap lgf whf' : '') + '">' + head('🏬 ' + t('whT'), '<span class="pill gold">' + ic('coin', 14) + ' ' + money(p.cash) + '</span>', 'toShop') +
    '<div class="whmain"><div class="whroomw"><div class="room whr" id="room" data-mode="wh"' + (p.room.door ? ' style="--door:' + esc(p.room.door) + '"' : '') + '><button class="whback" data-act="toShop">🏪 ' + t('backShop') + '</button>' +
    '<button class="whdoor whsdoor" data-act="toShop" aria-label="' + t('backShop') + '"></button>' +            // v34: tap the door to go back to the shop
    (G3D && !F ? ucamHtml() : '') + (G3D ? '' : '<div class="wh2d">' + '📦'.repeat(Math.min(12, Math.ceil(whUsed(p) / 10))) + '</div>') + '</div></div>' +
    (F ? '<div class="lgdraw' + (S.whDraw ? ' on' : '') + '" id="whdraw"><button class="fdt" data-act="whDraw" aria-expanded="' + !!S.whDraw + '"><i class="fdh"></i>' + whDrawTab(p) + '</button>' : '') +
    '<div class="whpanel">' + whPanelHtml(p) + '</div>' + (F ? '</div>' : '') + '</div></div>';
}
function whDrawTab(p) { const low = S.products.filter(x => displayed(x) && x.qty < SHELF_MAX && inWh(x) > 0).length; return '🏬 <span>' + t('whStock') + ' · ' + bdi(whUsed(p) + ' / ' + whCap(p)) + '</span>' + (low ? '<b class="fdn">' + bdi(String(low)) + '</b>' : '') + '<i class="fda">' + (S.whDraw ? '▼' : '▲') + '</i>'; }
function whPanelHtml(p) {
  const used = whUsed(p), cap = whCap(p), w = p.wh || {}, lv = level(p), mx = RACK.max[w.big ? 1 : 0], pend = id => (p.inbox || []).filter(o => o.x === id).reduce((a, o) => a + o.n, 0);
  const row = x => { const pd = pend(x.id), can = displayed(x) && x.qty < SHELF_MAX && inWh(x) > 0;
    return '<div class="whrow"><b class="gr">' + catEmoji(x.cat) + ' ' + esc(x.name) + '</b><small class="muted">🧺 ' + bdi(x.qty + '/' + SHELF_MAX) + ' · 🏬 ' + bdi(String(inWh(x))) + (pd ? ' · ⏳ ' + bdi(String(pd)) : '') + '</small>' +
      (can ? '<button class="btn sm" data-act="whFill" data-id="' + x.id + '">' + t('whFillB') + '</button>' : !inWh(x) && !pd ? '<button class="btn sm gold" data-act="restock" data-id="' + x.id + '">' + t('whOrderB') + '</button>' : '<span></span>') + '</div>'; };
  const buy = (v, e, title, sub, usd, need, done) => '<div class="whbuy' + (done ? ' on' : '') + '"><span class="te2">' + e + '</span><div class="gr"><b>' + title + '</b><small class="muted">' + sub + '</small></div>' +
    (done ? '<span class="pill">✓</span>' : '<button class="btn sm blue" data-act="whBuy" data-v="' + v + '"' + (lv < need ? ' disabled' : '') + '>' + (lv < need ? '🔒 ' + t('level', { n: need }) : money(lp(usd))) + '</button>') + '</div>';
  const h1 = helperOf(p, 'h1');
  return '<div class="whcap"><div class="row" style="margin:0"><b class="gr">🏬 ' + t('whT') + ' · ' + bdi(used + ' / ' + cap) + '</b></div><div class="xp"><i style="width:' + Math.min(100, Math.round(used / cap * 100)) + '%"></i></div>' +
    '<small class="muted">' + t('whRacks', { n: w.racks | 0, m: mx, b: RACK.box }) + '</small></div>' +
    (h1 ? '<div class="whhelp">🧑‍🔧 ' + t(helperWorks(p, 'h1') ? 'whH1' : 'whH1home', { n: esc(helperName(p, 'h1')) }) + '</div>' : '') +
    '<div class="whlist">' + (S.products.length ? S.products.slice().sort((a, b) => (a.qty - b.qty) || (inWh(a) - inWh(b))).map(row).join('') : '<p class="muted small">' + t('emptyShop') + '</p>') + '</div>' +
    ((w.racks | 0) < mx ? buy('rack', '🗄️', t('whRackB', { n: (w.racks | 0) + 1 }), t('whRackH', { b: RACK.box }), RACK.usd, RACK.lv) : '') +
    buy('big', '🧱', t('whBigB'), t('whBigH', { n: RACK.max[1] }), WH2[0], WH2[1], w.big) +
    buy('truck', '🚚', t('whTruckB'), t('whTruckH'), TRUCK[0], TRUCK[1], w.truck);
}
const VIEWS = { wh: whView, arrange: arrangeView, setup: setupView, picker: pickerView, pform: pformView, shop: shopView, item: itemView, custs: custsView, cform: cformView, store: storeView, orders: ordersView, goals: goalsView, parent: parentView };

function render() {
  const y = window.scrollY;
  if (S.cur && S.view === 'shop') { const fc = autoFill().concat(helperFill(S.cur)); if (fc.length) saveStock(fc, true); }
  if (S.cur && S.view === 'shop') {           // money came in since the shop was last shown: coins fly to the cash button
    if (S.lastCash && S.lastCash.id === S.cur.id && S.cur.cash > S.lastCash.v + 1e-9) S.flyFrom = S.lastCash.v;
    S.lastCash = { id: S.cur.id, v: S.cur.cash };
  }
  if (S.cur && S.view === 'shop' && feat(S.cur, 'room') && sideOn() && !ROOM.edit && !S.full) { S.full = true; S.autoF = true; }   // v31: sideways, the shop always fills the screen
  $('#app').innerHTML = VIEWS[S.view]() + (S.cur && ['custs', 'orders', 'goals'].includes(S.view) ? tabBar(S.view) : '');
  document.body.classList.toggle('edfull', S.view === 'arrange' && sideOn());   // v34: sideways, the Arrange screen fills the screen like the game
  turnCard();
  roomMount();
  window.scrollTo(0, S.view === lastView ? y : 0);
  lastView = S.view;
}
const setView = v => {
  if (S.view === 'arrange' && v !== 'arrange') { if (window.ROOM3D && ROOM3D.edStop) ROOM3D.edStop(); ROOM.edit = false; ROOM.walkers = []; }   // v34: leaving the Arrange screen any way never leaves the shop stuck in it
  S.view = v; render();
};

/* ---------- drafts ---------- */
const newDraft = () => ({ lvl: 'explorer', id: null, name: '', shopName: '', mascot: 'fox', theme: S.theme, accent: ACCENTS[0], currency: 'USD' });
function syncDraft() {
  const n = $('#f_name');
  if (n) { S.draft.name = n.value; S.draft.shopName = $('#f_shop').value; S.draft.currency = $('#f_cur').value; }
}
function syncItem() {
  const n = $('#i_name');
  if (n) {
    S.idraft.name = n.value; S.idraft.price = $('#i_price').value; S.idraft.cur = $('#i_cur').value;
    const q = $('#i_qty'); if (q) S.idraft.qty = q.value;
  }
}
function syncCust() { const n = $('#c_name'); if (n) S.cdraft.name = n.value; }
function shrink(file, max) {
  max = max || 640;
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      res(c.toDataURL('image/jpeg', 0.8));
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('img')); };
    im.src = u;
  });
}

/* ----- v17: the avatar maker, for the shopkeeper and for a customer (pictures drawn by people3d.js) ----- */
const peopleOk = () => !!(window.PEOPLE && PEOPLE.ok !== false);
const AV_TABS = [['🙂', [['skin', 'sw'], ['eyes', 'tile', 'head'], ['mouth', 'tile', 'head'], ['brows', 'chip'], ['fx', 'chip'], ['beard', 'tile', 'head'], ['glasses', 'tile', 'head']]], ['💇', [['hair', 'tile', 'head'], ['hc', 'sw']]],
  ['👕', [['top', 'tile', 'body'], ['pat', 'chip'], ['tc', 'sw'], ['bottom', 'tile', 'full'], ['bc', 'sw']]], ['👟', [['shoe', 'tile', 'full'], ['shoes', 'sw']]], ['🧢', [['hat', 'tile', 'head'], ['hatc', 'sw']]], ['🎒', [['extra', 'tile', 'body'], ['xc', 'sw']]],
  ['🧍', [['age', 'tile', 'full'], ['pose', 'tile', 'body']]]];
const AV_LBL = { skin: 'avSkin', glasses: 'avGlasses', hair: 'avHair', hc: 'avHc', top: 'avTop', tc: 'avTc', bottom: 'avBottom', bc: 'avBc', shoe: 'avShoe', shoes: 'avShoes', hat: 'avHat', hatc: 'avHatc', extra: 'avExtra', xc: 'avXc',
  eyes: 'avEyes', mouth: 'avMouth', brows: 'avBrows', fx: 'avFx', beard: 'avBeard', age: 'avAge', pat: 'avPat', pose: 'avPose' };
const AV_NAME = { hair: 'hair_', top: 'top_', bottom: 'bot_', hat: 'hat_', glasses: 'gl_', extra: 'ex_', eyes: 'eye_', mouth: 'mou_', brows: 'brow_', fx: 'fx_', beard: 'beard_', age: 'age_', pat: 'pat_', pose: 'pose_', shoe: 'shoe_' };
const avSkip = (A, k) => (A.who === 'keeper' && (k === 'age' || k === 'beard')) || (A.who !== 'keeper' && k === 'pose') || (k === 'beard' && A.who !== 'keeper' && (PEOPLE.sexOf(A.look) === 'f' || !['adult', 'grand'].includes(A.look.age)));   // v22: the keeper stays a kid; the greeting is the keeper's
function avShown(look) {            // the look as it is drawn: the keeper's shop uniform puts the shop cap and apron on
  const A = S.av;
  if (A.who === 'h1' || A.who === 'h2') return [Object.assign({}, look, { hat: 'cap', hatc: A.acc }), { apron: A.acc }];   // v24: helpers always wear the shop cap and apron
  if (A.who !== 'keeper') return [look, {}];
  const k = PEOPLE.keeperLook({ keeper: { look, uni: A.uni } }, A.acc); return [k.look, k.opt];
}
/* v49: man or lady (boy or girl): the lists show what fits; what the look already wears stays in its list */
const avList = (L, k) => PEOPLE.LOOKS[k].filter(v => v === L[k] || PEOPLE.fits(k, v, PEOPLE.sexOf(L)));
function sexHtml(L, act, kid) { const s = PEOPLE.sexOf(L); return '<div class="avsex">' + ['m', 'f'].map(v => '<button class="' + (s === v ? 'sel' : '') + '" data-act="' + act + '" data-v="' + v + '"><i>' + (kid ? { m: '👦', f: '👧' } : { m: '👨', f: '👩' })[v] + '</i><b>' + t((kid ? 'sexK_' : 'sex_') + v) + '</b></button>').join('') + '</div>'; }
function avHtml() {
  const A = S.av, L = A.look, [show, opt] = avShown(L), looks = (S.cur && S.cur.looks) || [];
  const big = PEOPLE.snap(show, Object.assign({ w: 300, h: 250, frame: 'full', ry: A.ry }, opt));
  const kept = '<div class="avsec">⭐ ' + t('avLooks') + '</div><div class="avlooks">' + looks.map((l, i) => { const u = PEOPLE.snap(A.who === 'keeper' ? Object.assign({}, l, { age: 'kid', beard: 'none' }) : l, { w: 64, h: 64, frame: 'head', ry: .25 });
    return '<span class="avlk"><button data-act="avUse" data-v="' + i + '">' + (u ? '<img src="' + u + '" alt="">' : '🙂') + '</button><button class="x" data-act="avDelL" data-v="' + i + '" aria-label="' + t('avDelL') + '">✕</button></span>'; }).join('') +
    '<button class="chip" data-act="avKeep">＋ ' + t('avKeep') + '</button></div>';
  const title = A.who === 'keeper' ? '🧑‍💼 ' + t('avKeeper') : A.who === 'h1' || A.who === 'h2' ? '🧑‍🔧 ' + esc(A.name) : '🙂 ' + (A.name ? t('avCust', { n: esc(A.name) }) : t('avNew'));
  const sec = ([k, kind, fr]) => {
    let h = '<div class="avsec">' + t(AV_LBL[k]) + '</div>';
    if (kind === 'sw') return h + '<div class="avsw">' + PEOPLE.LOOKS[k].map(c => '<button class="' + (L[k] === c ? 'sel' : '') + '" style="background:' + c + '" data-act="avSet" data-k="' + k + '" data-v="' + c + '" aria-label="' + t(AV_LBL[k]) + ' ' + c + '"></button>').join('') + '</div>';
    if (kind === 'chip') return h + '<div class="chips wrap">' + avList(L, k).map(v => '<button class="chip' + (L[k] === v ? ' sel' : '') + '" data-act="avSet" data-k="' + k + '" data-v="' + v + '">' + t(AV_NAME[k] + v) + '</button>').join('') + '</div>';
    if (k === 'hat' && ((A.who === 'keeper' && A.uni) || A.who === 'h1' || A.who === 'h2')) h += '<p class="muted small" style="margin:0 0 6px">' + t('avUniOn') + '</p>';
    if (k === 'pose') h += '<p class="muted small" style="margin:0 0 6px">' + t('avPoseHint') + '</p>';
    if (k === 'bottom' && ['dress', 'abaya', 'gandoura', 'burnous', 'summer', 'kaftan'].includes(L.top)) return '';      // a dress covers them
    return h + '<div class="avgrid">' + avList(L, k).map(v => {
      const one = Object.assign({}, L, { [k]: v }); if (k === 'hair') { one.hat = 'none'; one.glasses = 'none'; } if (k === 'top') one.extra = 'none'; if (k === 'pose' && v === 'stand') one.pose = 'wave'; if (k !== 'pose') one.pose = 'stand';
      if (A.who === 'keeper') { one.age = 'kid'; one.beard = 'none'; }
      const u = PEOPLE.snap(one, { w: 120, h: fr === 'head' ? 110 : fr === 'full' ? 170 : 130, frame: fr, ry: k === 'extra' ? .9 : k === 'hair' ? .6 : .25, fit: k === 'age' ? 1.3 : 0 });
      return '<button class="avtile' + (L[k] === v ? ' sel' : '') + '" data-act="avSet" data-k="' + k + '" data-v="' + v + '">' + (u ? '<img src="' + u + '" alt="">' : '') + '<span class="avl">' + t(AV_NAME[k] + v) + '</span></button>';
    }).join('') + '</div>';
  };
  return '<h2>' + title + '</h2><div class="avwrap"><div class="avleft"><div class="avprev">' + (big ? '<img src="' + big + '" alt="">' : '') +
    '<button class="avturn l" data-act="avTurn" data-v="-1" aria-label="' + t('avTurnL') + '">↺</button><button class="avturn r" data-act="avTurn" data-v="1" aria-label="' + t('avTurnR') + '">↻</button></div>' +
    (A.who === 'keeper' ? '<button class="chip avuni' + (A.uni ? ' sel' : '') + '" data-act="avUni">🧢 ' + t('avUni') + ' · ' + t(A.uni ? 'on' : 'off') + '</button>' + (A.uni ? '<p class="muted small" style="margin:4px 0 0">' + t('avUniHint') + '</p>' : '') : '') +
    kept + '<div class="row two" style="margin-top:14px"><button class="btn ghost" style="margin:0" data-act="avRnd">🎲 ' + t('avRnd') + '</button><button class="btn" style="margin:0" data-act="avSave">' + ic('check') + ' ' + t(A.who === 'cust' ? 'done' : 'save') + '</button></div></div>' +
    '<div class="avright">' + sexHtml(L, 'avSex', A.who === 'keeper' || L.age === 'kid' || L.age === 'teen') + '<div class="avtabs">' + AV_TABS.map(([e], i) => '<button class="chip' + (i === A.tab ? ' sel' : '') + '" data-act="avTab" data-v="' + i + '">' + e + ' ' + t('av_t' + i) + '</button>').join('') + '</div>' +
    AV_TABS[A.tab][1].filter(([k]) => !avSkip(A, k)).map(sec).join('') + '</div></div>';
}
