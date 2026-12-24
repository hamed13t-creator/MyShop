'use strict';
/* MyShop actions: every data-act click handler. Async handlers return their promise (busy lock). */
/* ---------- actions ---------- */
/* put a decoration away (v19: also from the Arrange screen's storage tray); the second one moves up into the first place */
function decorOff(p, x) {
  const s = x.slot;
  if (p.eq[s] === x.id) {
      delete p.eq[s];
      if (p.eq2[s]) { p.eq[s] = p.eq2[s]; delete p.eq2[s]; const a = s === 'pet' ? ['pet', 'nest'] : s === 'plant' ? ['plant'] : []; a.forEach(k => { const q = p.room.pos[k + '2']; if (q) p.room.pos[k] = q; delete p.room.pos[k + '2']; const l = p.room.lay; if (l) { if (l[k + '2']) l[k] = l[k + '2']; else delete l[k]; delete l[k + '2']; } }); }
  } else if (p.eq2[s] === x.id) { delete p.eq2[s]; const l = p.room.lay; if (l) (s === 'pet' ? ['nest2'] : s === 'plant' ? ['plant2'] : []).forEach(k => delete l[k]); }
}
const ACT = {
  closeSheet,
  back() { handleBack(); },
  msgLog() { sheet(logHtml()); },
  goProfiles() { closeSheet(); ACT.home(); },
  exitNow() { closeSheet(); exitApp(); },
  byeOut() { const d = $('#bye'); if (d) d.remove(); S.exiting = false; S.todFree = false; S.full = false; ACT.home(); rearm(); },   // v38.1 iOS: ✕ = leave the game for the profiles screen
  stayBye() { const d = $('#bye'); if (d) d.remove(); S.exiting = false; rearm(); },
  confirmYes() {
    const cb = S.cb; S.cb = null; closeSheet();
    if (!cb) return;
    try { const r = cb(); return r && typeof r.then === 'function' ? r.catch(failToast) : r; } catch (e) { failToast(e); }
  },
  async install() { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; render(); },
  async lang() { if (S.view === 'pform') syncDraft(); S.lang = S.lang === 'en' ? 'ar' : 'en'; await setMeta('lang', S.lang); applyLang(); render(); },
  async theme() { const i = THEMES.findIndex(x => x[0] === S.theme); S.theme = THEMES[(i + 1) % THEMES.length][0]; await setMeta('theme', S.theme); applyTheme(S.theme, ACCENTS[0]); render(); },
  async sound() { S.sound = !S.sound; SFX.on = S.sound; await setMeta('sound', S.sound); if (S.sound) sfx.coin(); render(); },

  async setupDone() {
    const v = normDigits($('#setpin').value);
    if (!/^\d{4}$/.test(v)) { $('#seterr').textContent = t('pinFour'); return; }
    S.pin = await hashPin(v); await setMeta('pin', S.pin);
    S.draft = newDraft(); S.back = 'picker'; setView('pform');
  },
  async pinok() {
    const i = $('#pinin'); if (!i) return;
    if (S.pinLock - Date.now() > 30000) S.pinLock = Date.now() + 30000;     // the clock was moved back: never lock longer than 30 s
    if (Date.now() < S.pinLock) { $('#pinerr').textContent = t('pinWait', { n: Math.ceil((S.pinLock - Date.now()) / 1000) }); sfx.err(); i.value = ''; return; }
    if ((await hashPin(normDigits(i.value))) === S.pin) { S.pinFails = 0; await setMeta('pinFails', 0); closeSheet(); const cb = PINCB; PINCB = null; if (cb) cb(); }
    else {
      S.pinFails = (S.pinFails || 0) + 1;
      if (S.pinFails >= 5) { S.pinFails = 0; S.pinLock = Date.now() + 30000; $('#pinerr').textContent = t('pinWait', { n: 30 }); }   // a child cannot guess all 10,000 PINs
      else $('#pinerr').textContent = t('wrongPin');
      sfx.err(); i.value = ''; i.focus();
      await setMeta('pinFails', S.pinFails); await setMeta('pinLock', S.pinLock || 0);   // kept on the device, so reloading the app does not reset the lock
    }
  },
  parent() { askPin(() => setView('parent')); },
  newProfile() {
    if (S.profiles.length >= MAX_PROFILES) { toast(t('maxProfiles'), '✋'); return; }
    const go = () => { S.draft = newDraft(); S.back = S.view === 'parent' ? 'parent' : 'picker'; setView('pform'); };
    if (S.view === 'parent') go(); else askPin(go);
  },
  async parentDone() {
    document.querySelectorAll('[data-rate]').forEach(i => {
      const v = parseNum(i.value);
      if (v > 0) S.rates[i.dataset.rate] = v;
    });
    await setMeta('rates', S.rates);
    setView('picker');
  },
  changePin() {
    sheet('<h2>' + t('newPin') + '</h2><input id="npin" class="inp pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><p class="err" id="nerr"></p><div class="row"><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn" data-act="changePinOk">' + t('save') + '</button></div>');
  },
  async changePinOk() {
    const v = normDigits($('#npin').value);
    if (!/^\d{4}$/.test(v)) { $('#nerr').textContent = t('pinFour'); return; }
    S.pin = await hashPin(v); await setMeta('pin', S.pin); closeSheet(); toast(t('saved'), '✅');
  },
  delProfile(d) {
    const p = S.profiles.find(x => x.id === d.id);
    confirmBox('confirmDelete', 'yes', async () => {
      for (const x of await DB.byPid('products', d.id)) await DB.del('products', x.id);
      for (const x of await DB.byPid('customers', d.id)) await DB.del('customers', x.id);
      for (const x of await DB.byPid('orders', d.id)) await DB.del('orders', x.id);
      for (const x of await DB.byPid('ledger', d.id)) await DB.del('ledger', x.id);
      await DB.del('profiles', d.id);
      S.profiles = S.profiles.filter(q => q.id !== d.id); render();
    }, esc(p.name), true);
  },
  async exportData() {
    const data = { app: 'myshop', v: 5, ts: Date.now(), meta: { lang: S.lang, theme: S.theme, pin: S.pin, rates: S.rates, sound: S.sound },
      profiles: await DB.all('profiles'), products: await DB.all('products'), customers: await DB.all('customers'), orders: await DB.all('orders'), ledger: await DB.all('ledger') };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' }), name = 'myshop-backup-' + dkey() + '.json';
    try {
      const file = new File([blob], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); await backedUp(); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    await backedUp();
    toast(t('saved'), '💾');
  },

  open(d) { return openProfile(d.id); },
  home() { S.cur = null; S.cart = []; applyTheme(S.theme, ACCENTS[0]); setView('picker'); },
  toShop() { closeSheet(); S.lgArr = false; document.body.classList.remove('lgarr'); S.cart = []; S.coupon = null; S.shopper = null; setView('shop'); },
  customize() { S.draft = Object.assign({}, S.cur); S.back = 'shop'; setView('pform'); },
  pickLvl(d) { syncDraft(); S.draft.lvl = d.v; render(); },
  pickMascot(d) { syncDraft(); S.draft.mascot = d.k; render(); },
  pickHold(d) { if (!HOLDS.includes(d.v)) return; syncDraft(); S.draft.hold = d.v; render(); },
  holdSheet() { sheet('<h2>📱 ' + t('holdT') + '</h2>' + holdChips(holdOf(), 'holdSet') + '<button class="btn ghost" data-act="closeSheet">' + t('done') + '</button>'); },
  pickTheme(d) { if (!isTheme(d.v)) return; syncDraft(); S.draft.theme = d.v; applyTheme(d.v, S.draft.accent); render(); },
  pickAccent(d) { syncDraft(); S.draft.accent = d.v; applyTheme(S.draft.theme, d.v); render(); },
  cancelForm() {
    if (S.back === 'shop' && S.cur) applyTheme(S.cur.theme, S.cur.accent); else applyTheme(S.theme, ACCENTS[0]);
    setView(S.back);
  },
  async saveProfile() {
    syncDraft();
    const d = S.draft, name = d.name.trim();
    if (!name) { toast(t('nameReq'), '⚠️'); sfx.err(); return; }
    const old = d.id ? S.profiles.find(x => x.id === d.id) : null, oldCur = old && old.currency;
    const rec = normProfile(Object.assign(old || { id: uid(), cash: Math.round(20 * rateOf(d.currency) / 5) * 5, xp: 0, created: Date.now(), m3: true, lvl: d.lvl || 'explorer' }, {
      name, shopName: (d.shopName || '').trim() || t('shopOf', { n: name }), mascot: d.mascot, theme: d.theme, accent: d.accent, currency: d.currency, hold: HOLDS.includes(d.hold) ? d.hold : (old && old.hold) || undefined
    }));
    if (old && oldCur !== d.currency) {            // the shop changes currency: convert everything it owns
      for (const x of S.products) { x.pr = Math.max(minUnit(d.currency), conv(x.pr, oldCur, d.currency)); x.cost = Math.max(minUnit(d.currency), conv(costOf(x), oldCur, d.currency)); await DB.put('products', x); }
      rec.cash = conv(rec.cash, oldCur, d.currency); rec.st.rev = conv(rec.st.rev, oldCur, d.currency);
      if (rec.goal) rec.goal.amt = conv(rec.goal.amt, oldCur, d.currency);
      ['save', 'share', 'given'].forEach(j => { rec.jars[j] = conv(rec.jars[j], oldCur, d.currency); });
      for (const c of S.customers) { c.day = ''; c.budget = null; await DB.put('customers', c); }
    }
    await DB.put('profiles', rec);
    if (!old) { S.profiles.push(rec); await seedCustomers(rec.id); }
    sfx.coin();
    await openProfile(rec.id);
  },
  goalSet() {
    sheet('<h2>🎯 ' + t('goalSet') + '</h2><label>' + t('goalName') + '<input id="g_name" class="inp" maxlength="24"></label><label>' + t('goalAmt') + '<input id="g_amt" class="inp" inputmode="decimal" autocomplete="off"></label>' +
      '<div class="row"><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button><button class="btn" data-act="goalSave">' + t('save') + '</button></div>');
  },
  async goalSave() {
    const n = ($('#g_name').value || '').trim(), a = rnd(parseNum($('#g_amt').value));
    if (!n || !(a > goalBase(S.cur))) { toast(t('goalBad'), '⚠️'); sfx.err(); return; }
    S.cur.goal = { name: n, amt: a, done: false }; sfx.coin(); await saveP(); closeSheet(); render();
  },
  exch() { newExchange(); sheet(exchHtml()); focusSoon('#xans'); },
  exAnswer() {
    const E = S.ex, xi = $('#xans');
    if (!xi || E.done) return;
    const v = parseNum(xi.value);
    if (isNaN(v)) return;
    const p = S.cur, ok = Math.abs(v - E.ans) <= Math.max(minUnit(E.cur), E.ans * 0.01);
    E.tries++;
    if (ok) {
      E.done = true; sfx.star(); p.st.math++; p.st.mq++; p.hist = (p.hist || []).concat([1]).slice(-20); qrec(p, 'exch', 1);
      const day = gameDay(p); if (!p.exd || (p.exd.day || '') < day) p.exd = { day, n: 0 };
      if (p.exd.n < 5) { p.exd.n++; earn(p, lp(1), 'exch'); addXp(4); E.reward = true; }
      track('math', 1); checkBadges(); saveP(); render();
    } else { sfx.err(); if (E.tries >= 2) { E.done = true; E.show = true; p.st.mq++; p.hist = (p.hist || []).concat([0]).slice(-20); qrec(p, 'exch', 0); saveP(); } else E.err = t('tryAgain'); }
    sheet(exchHtml());
  },
  exNext() { newExchange(); sheet(exchHtml()); focusSoon('#xans'); },
  lvlSheet(d) { sheet(lvlHtml(S.profiles.find(x => x.id === d.id))); },
  async setLvl(d) { const p = S.profiles.find(x => x.id === d.id); p.lvl = d.v; p.ft = {}; freshMissions(p); await DB.put('profiles', p); sheet(lvlHtml(p)); render(); },
  async toggleFt(d) { const p = S.profiles.find(x => x.id === d.id); p.ft = p.ft || {}; p.ft[d.k] = !feat(p, d.k); freshMissions(p); await DB.put('profiles', p); sheet(lvlHtml(p)); render(); },
  async resetFt(d) { const p = S.profiles.find(x => x.id === d.id); p.ft = {}; freshMissions(p); await DB.put('profiles', p); sheet(lvlHtml(p)); render(); },
  toggleOpen() { S.cur.open = !S.cur.open; S.cur.openTs = Date.now(); saveP(); S.cur.open ? sfx.bell() : sfx.whoosh(); toast(S.cur.open ? t('nowOpen') : t('nowClosed'), S.cur.open ? '🟢' : '🔴'); render(); },

  /* items */
  addItem() { S.idraft = { id: null, name: '', price: '', cur: S.cur.currency, qty: 1, img: '', cat: 'toys', disc: 0 }; setView('item'); },
  cancelItem() { setView('shop'); },
  pickCat(d) { syncItem(); S.idraft.cat = d.v; render(); },
  pickWar() { syncItem(); S.idraft.war = !S.idraft.war; render(); },
  pickDisc(d) { syncItem(); S.idraft.disc = parseInt(d.v, 10); render(); },
  suggestPrice() { syncItem(); S.idraft.price = String(mktOf(S.idraft.cat || 'other')); S.idraft.cur = curCode(); S.idraft.disc = 0; sfx.coin(); render(); },
  prod(d) {
    const x = S.products.find(p => p.id === d.id), cost = restockCost(x);
    sheet('<div class="bigimg">' + imgOrPh(x, 60) + '</div><h2 style="margin:0">' + catEmoji(x.cat) + ' ' + esc(x.name) + '</h2>' +
      '<p class="prices">' + priceTag(x) + ' <span class="muted">' + t('inStock', { n: x.qty }) + '</span></p>' +
      (feat(S.cur, 'profit') ? '<div class="tot"><span>' + t('costEach') + '</span><b>' + fmt(costOf(x)) + '</b></div><div class="tot"><span>' + t('profitEach') + '</span><b style="color:' + (unitLocal(x) < costOf(x) ? '#F87171' : 'inherit') + '">' + bdi(fmt(rnd(unitLocal(x) - costOf(x)))) + '</b></div>' +
        '<div class="tot"><span>' + t('margin') + '</span><b>' + bdi(marginPct(x) + '%') + '</b></div><p class="muted small">' + t('marginHint') + '</p>' : '') +
      (feat(S.cur, 'lowstock') && x.qty <= 2 ? '<div class="hintbox">⚠️ ' + t(x.qty ? 'lowOne' : 'outOne') + '</div>' : '') +
      (feat(S.cur, 'room') ? '<div class="muted small">' + t('standsOn') + '</div><div class="seg' + (placesOf(S.cur).length > 2 ? ' wrap pseg' : '') + '">' + placesOf(S.cur).map(q => q[0]).filter(k => placeOk(x, k)).concat('s').map(k => [k, ({ w: '🧱', m: '🛒', s: '📦' })[k] || FURN.find(f => f[0] === k)[1]]).map(([k, e]) => '<button class="' + (whereOf(x) === k ? 'sel' : '') + '" data-act="shelfMove" data-id="' + x.id + '" data-v="' + k + '" aria-label="' + (k.length > 1 ? t('fu_' + k) : t('sh_' + k)) + '">' + e + (placesOf(S.cur).length > 2 ? '' : ' ' + t('sh_' + k)) + '</button>').join('') + '</div>' : '') +
      (feat(S.cur, 'plan') ? '<button class="btn ghost big" data-act="planStart" data-id="' + x.id + '">🧮 ' + t('planT') + '</button>' : '') +
      '<div class="stockbox"><span>🧺 ' + t('onShelf', { n: x.qty, m: SHELF_MAX }) + '</span><span>🏬 ' + t('whN', { n: inWh(x) }) + '</span></div>' +
      '<div class="row"><button class="btn ghost" data-act="refillShelf" data-id="' + x.id + '"' + (x.qty >= SHELF_MAX || !inWh(x) || !displayed(x) || feat(S.cur, 'autofill') ? ' disabled' : '') + '>↻ ' + t('refillT') + '</button>' +
      '<button class="btn blue" data-act="restock" data-id="' + x.id + '">🚚 ' + t('buyMore') + '</button></div>' +
      '<div class="row"><button class="btn ghost" data-act="editItem" data-id="' + x.id + '">' + ic('edit') + ' ' + t('edit') + '</button><button class="btn red" data-act="delItem" data-id="' + x.id + '">' + ic('trash') + ' ' + t('delete') + '</button></div>');
  },
  restock(d) { const x = S.products.find(p => p.id === d.id); if (x) sheet(supHtml(x)); },      // v13: the suppliers
  supBuy(d) { return supBuy(S.cur, S.products.find(p => p.id === d.id), d.v); },
  supAns(d) {
    const x = S.products.find(p => p.id === d.id), p = S.cur; if (!x) return;
    const best = SUPS.slice().sort((a, b) => supUnit(p, a, x) - supUnit(p, b, x))[0].id, Q = S.supQ = S.supQ && S.supQ.id === x.id ? S.supQ : { id: x.id, tries: 0 };
    Q.tries++;
    if (d.v === best) { Q.done = true; Q.err = ''; addXp(2); sfx.star(); toast('🧮 ' + t('supRight')); saveP(); }
    else if (Q.tries >= 2) { Q.done = true; sfx.err(); toast(t('supShow'), '🧮'); }
    else { Q.err = t('supWrong'); sfx.err(); }
    sheet(supHtml(x));
  },
  async refillShelf(d) {
    const x = S.products.find(p => p.id === d.id); if (!x) return;
    const n = shelfFill(x); if (!n) { sfx.err(); return; }
    await saveStock([x]); sfx.whoosh(); toast(t('refilled', { n }), '🧺'); if ($('.shrow')) sheet(shelvesHtml()); else ACT.prod({ id: x.id }); render();
  },
  async whFill(d) {                    // v24: from the warehouse screen
    const x = S.products.find(p => p.id === d.id); if (!x) return;
    const n = shelfFill(x); if (!n) { sfx.err(); return; }
    await saveStock([x]); sfx.whoosh(); toast(t('refilled', { n }), '🧺'); render();
  },
  async refillAll() {
    const ch = S.products.filter(x => x.qty < SHELF_MAX && shelfFill(x) > 0);
    if (!ch.length) { sfx.err(); toast(t('nothingRefill'), '🧺'); return; }
    await saveStock(ch); sfx.whoosh(); toast(t('refilled', { n: ch.length }), '🧺'); sheet(shelvesHtml()); render();
  },
  editItem(d) {
    closeSheet();
    const x = S.products.find(p => p.id === d.id);
    S.idraft = { id: x.id, name: x.name, price: x.pr, cur: curCode(), qty: x.qty, img: x.img, lib: x.lib || '', created: x.created, cat: x.cat || 'other', disc: x.disc || 0, fav: x.fav, war: !!x.war };
    setView('item');
  },
  delItem(d) {
    confirmBox('confirmDelete', 'yes', async () => {
      await DB.del('products', d.id); S.products = S.products.filter(p => p.id !== d.id); await rebudget(); render();
    }, null, true);
  },
  async saveItem() {
    syncItem();
    const d = S.idraft, name = d.name.trim(), price = parseNum(d.price), pr = conv(price, d.cur, curCode());
    if (!name) { toast(t('nameReq'), '⚠️'); sfx.err(); return; }
    if (!(price > 0) || !(pr >= minUnit()) || pr > 1e7) { toast(t('priceReq'), '⚠️'); sfx.err(); return; }
    const qty = d.id ? d.qty : Math.max(1, Math.min(99, parseInt(normDigits(d.qty), 10) || 1));
    const old = d.id ? S.products.find(p => p.id === d.id) : null, p = S.cur;
    const cost = old ? costOf(old) : newCost(pr);              // the cost is locked when the stock is bought; editing the price never changes it
    const due = !old && feat(p, 'profit') ? rnd(cost * qty) : 0;   // Merchant and Tycoon pay for the first stock
    if (due > p.cash) {
      const n = Math.floor((p.cash + 1e-9) / cost);
      toast(n > 0 ? t('stockLower', { n }) : t('notEnough'), '📦'); sfx.err(); return;
    }
    const rec = { id: d.id || uid(), pid: p.id, name, price: pr, cur: curCode(), pr, cost, qty, img: d.img || '', created: d.created || Date.now(), cat: d.cat || 'other', disc: d.disc || 0, fav: !!d.fav, war: d.cat === 'elec' && !!d.war };
    if (d.lib && !rec.img) rec.lib = d.lib;                                                          // v47: from the item library
    if (old) ['shelf', 'deal', 'dd', 'wh'].forEach(k => { if (old[k] != null) rec[k] = old[k]; });   // editing keeps the item's shelf, deal and warehouse stock
    else { rec.wh = Math.max(0, qty - SHELF_MAX); rec.qty = Math.min(qty, SHELF_MAX); }              // v13: at most 10 on the shelf, the rest in the warehouse
    if (!old) { pay(p, due, 'stock'); track('add', 1); }
    try { await commit(['products', 'profiles'], os => { os.products.put(rec); os.profiles.put(p); }); }
    catch (e) { failToast(e); await reloadCur(); setView('shop'); return; }
    const i = S.products.findIndex(x => x.id === rec.id);
    if (i >= 0) S.products[i] = rec; else S.products.push(rec);
    await rebudget();
    sfx.coin(); setView('shop'); toast(t('saved'), '✅');
    if (!old && feat(p, 'room') && shelves().s.includes(rec)) { normStock(); await saveStock([rec]); toast(t('wentStock'), '🏬'); }
  },

  /* customers */
  async custs() { await refill(); setView('custs'); },
  newCust() {
    if (S.customers.length >= MAX_CUST) { toast(t('maxCust'), '✋'); return; }
    S.cdraft = { id: null, name: '', mascot: pick(MASCOTS), hat: '', color: pick(BGS), pers: 'regular', mode: 'manual', favs: [], hunt: false, look: null };
    if (peopleOk()) { S.cdraft.look = PEOPLE.personLook((Math.random() * 4294967295) >>> 0); S.cdraft.color = S.cdraft.look.tc; }   // v22: new customers get any look (ages too)
    setView('cform');
  },
  editCust(d) { closeSheet(); const c = S.customers.find(x => x.id === d.id); S.cdraft = { id: c.id, name: c.name, mascot: c.mascot, hat: c.hat, color: c.color, pers: c.pers, mode: c.mode, favs: c.favs.slice(), hunt: c.hunt, look: custLook(c) }; setView('cform'); },
  pickMode(d) { syncCust(); S.cdraft.mode = d.v === 'cpu' ? 'cpu' : 'manual'; render(); },
  pickFav(d) { syncCust(); const f = S.cdraft.favs; if (f.includes(d.v)) f.splice(f.indexOf(d.v), 1); else { f.push(d.v); if (f.length > 2) f.shift(); } render(); },
  pickHunt() { syncCust(); S.cdraft.hunt = !S.cdraft.hunt; render(); },
  modeSwap() { syncCust(); askPin(() => { S.cdraft.mode = S.cdraft.mode === 'cpu' ? 'manual' : 'cpu'; render(); }); },
  cancelCust() { setView('custs'); },
  pickCm(d) { syncCust(); S.cdraft.mascot = d.k; render(); },
  pickHat(d) { syncCust(); S.cdraft.hat = d.v; render(); },
  pickBg(d) { syncCust(); S.cdraft.color = d.v; render(); },
  pickPers(d) { syncCust(); S.cdraft.pers = d.v; render(); },
  async saveCust() {
    syncCust();
    const d = S.cdraft, name = d.name.trim();
    if (!name) { toast(t('nameReq'), '⚠️'); sfx.err(); return; }
    if (!d.id && !d.look && peopleOk()) d.look = PEOPLE.lookFor(d);   // the look the form showed
    const old = d.id ? S.customers.find(x => x.id === d.id) : null;
    if (d.mode === 'cpu' && !(old && old.mode === 'cpu') && cpuCusts().length >= cpuLv().max) { toast(t('cpuMax', { n: cpuLv().max }), '✋'); sfx.err(); return; }
    const rec = Object.assign(old || { id: uid(), pid: S.cur.id, budget: null, day: '', orders: 0, spent: 0, created: Date.now() }, { name, mascot: d.mascot, hat: d.hat, color: d.color, look: d.look ? Object.assign({}, d.look) : (old && old.look) || undefined, pers: d.pers, mode: d.mode === 'cpu' ? 'cpu' : 'manual', favs: (d.favs || []).slice(0, 2), hunt: !!d.hunt });
    if (old && old.pers !== d.pers) rec.day = '';   // refill with the new personality's wallet
    await DB.put('customers', rec);
    if (!old) { S.customers.push(rec); S.cur.st.custs++; checkBadges(); await saveP(); }
    await refill(); sfx.coin(); setView('custs'); toast(t('saved'), '✅');
  },
  /* v17: the avatar maker */
  avOpen(d) {
    if (!peopleOk()) return;
    if (d.w === 'cust') {
      syncCust(); const c = S.cdraft;
      S.av = { who: 'cust', name: c.name.trim(), look: PEOPLE.lookFor(c), tab: 0, ry: .35 };
    } else if (d.w === 'h1' || d.w === 'h2') {          // v24: a helper (any age, always in the shop cap and apron)
      const p = S.cur; if (!helperOf(p, d.w)) return;
      S.av = { who: d.w, name: helperName(p, d.w), look: helperLook(p, d.w), tab: 0, ry: .35, acc: PEOPLE.hexOf(p.awn || getComputedStyle(document.documentElement).getPropertyValue('--accent')) };
    } else {
      const p = S.cur, k = p.keeper || {}, el = document.querySelector('#room') || document.querySelector('.shopwrap') || document.documentElement;
      S.av = { who: 'keeper', look: PEOPLE.normLook(k.look || PEOPLE.KEEPER0), uni: k.uni !== false, tab: 0, ry: .35, acc: PEOPLE.hexOf(p.awn || getComputedStyle(el).getPropertyValue('--a1') || getComputedStyle(document.documentElement).getPropertyValue('--accent')) };
    }
    sfx.pop(); sheet(avHtml());
  },
  avTab(d) { if (!S.av) return; S.av.tab = Math.max(0, Math.min(AV_TABS.length - 1, +d.v || 0)); sheet(avHtml()); },
  async avKeep() {                    // v22: keep this look in the profile's list (8 at most), to put it on again later
    if (!S.av) return; const p = S.cur; p.looks = p.looks || [];
    if (p.looks.length >= 8) { toast(t('avFull'), '⭐'); sfx.err(); return; }
    p.looks.push(PEOPLE.normLook(S.av.look)); await saveP(); sfx.coin(); toast(t('avKept'), '⭐'); sheet(avHtml());
  },
  avUse(d) { const l = (S.cur.looks || [])[+d.v]; if (!S.av || !l) return; S.av.look = PEOPLE.normLook(l); sfx.pop(); sheet(avHtml()); },
  async avDelL(d) { const p = S.cur; if (!S.av || !(p.looks || [])[+d.v]) return; p.looks.splice(+d.v, 1); await saveP(); sheet(avHtml()); },
  avSet(d) { if (!S.av || !PEOPLE.LOOKS[d.k]) return; S.av.look = PEOPLE.normLook(Object.assign({}, S.av.look, { [d.k]: d.v })); sfx.pop(); sheet(avHtml()); },
  avSex(d) { if (!S.av || !['m', 'f'].includes(d.v)) return; S.av.look = PEOPLE.asSex(S.av.look, d.v); sfx.pop(); sheet(avHtml()); },      // v49
  avTurn(d) { if (!S.av) return; S.av.ry += (+d.v < 0 ? -1 : 1) * .7; sheet(avHtml()); },
  avUni() { if (!S.av) return; S.av.uni = !S.av.uni; sfx.pop(); sheet(avHtml()); },
  avRnd() { if (!S.av) return; const pose = S.av.look.pose; S.av.look = PEOPLE.personLook((Math.random() * 4294967295) >>> 0, PEOPLE.sexOf(S.av.look)); if (S.av.who === 'keeper') { S.av.look.age = 'kid'; S.av.look.beard = 'none'; S.av.look.pose = pose; } sfx.cha(); sheet(avHtml()); },
  async avSave() {
    const A = S.av; if (!A) return;
    S.av = null; closeSheet();
    if (A.who === 'keeper') { S.cur.keeper = { look: PEOPLE.normLook(A.look), uni: !!A.uni }; await saveP(); render(); sfx.coin(); toast(t('avSaved'), '✅'); return; }
    if (A.who === 'h1' || A.who === 'h2') { const h = helperOf(S.cur, A.who); if (h) { h.look = PEOPLE.normLook(A.look); await saveP(); } render(); sfx.coin(); toast(t('avSaved'), '✅'); sheet(staffHtml()); return; }
    if (!S.cdraft) return;
    S.cdraft.look = PEOPLE.normLook(A.look); S.cdraft.color = S.cdraft.look.tc; render();
  },
  delCust() {
    const id = S.cdraft.id;
    confirmBox('confirmDelete', 'yes', async () => {
      await DB.del('customers', id); S.customers = S.customers.filter(c => c.id !== id); setView('custs');
    }, null, true);
  },

  /* the storefront */
  shopAs(d) {
    const rc = S.customers.find(c => c.id === d.id);
    if (isCpu(rc)) { sheet(cpuInfoHtml(rc)); return; }
    if (!S.cur.open) { toast(t('closedMsg'), '⚠️'); sfx.err(); return; }
    if (!S.products.length) { toast(t('noItems'), '⚠️'); sfx.err(); return; }
    if (!S.products.some(x => x.qty > 0)) { toast(t('allSold'), '⚠️'); sfx.err(); return; }
    const sc = S.customers.find(c => c.id === d.id);
    if (!canShop(sc)) { toast(t('noMoney', { n: sc.name }), '⚠️'); sfx.err(); return; }
    S.shopper = sc; S.cart = []; S.coupon = null; S.cpnErr = ''; S.q = ''; S.cat = 'all';
    sfx.whoosh(); setView('store');
  },
  leaveStore() {
    const go = () => { S.cart = []; S.coupon = null; setView('custs'); };
    if (S.cart.length) confirmBox('leaveStoreQ', 'leave', go, t('cartLost')); else go();
  },
  setCat(d) { S.cat = d.v; render(); },
  fav(d) { const x = S.products.find(p => p.id === d.id); x.fav = !x.fav; DB.put('products', x); if (x.fav) sfx.star(); updateStore(); },
  pview(d) {
    const x = S.products.find(p => p.id === d.id), out = x.qty < 1;
    sheet('<div class="bigimg">' + imgOrPh(x, 60) + '</div><h2 style="margin:0">' + catEmoji(x.cat) + ' ' + esc(x.name) + '</h2><p class="prices">' + priceTag(x) + ' <span class="muted">' + t('inStock', { n: x.qty }) + '</span></p>' +
      '<div class="row"><button class="btn ghost" data-act="closeSheet">' + t('back') + '</button><button class="btn" data-act="addCart" data-id="' + x.id + '" data-close="1"' + (out ? ' disabled' : '') + '>' + ic('cart') + ' ' + t('addCart') + '</button></div>');
  },
  addCart(d) {
    const x = S.products.find(p => p.id === d.id), l = S.cart.find(q => q.id === d.id), have = l ? l.qty : 0;
    if (!x || have >= x.qty) { toast(t('noMore'), '⚠️'); sfx.err(); return; }
    if (feat(S.cur, 'room') && shelves().s.includes(x)) { toast(t('inStockroom'), '📦'); sfx.err(); return; }
    if (l) l.qty++; else S.cart.push({ id: d.id, qty: 1 });
    sfx.pop();
    if (d.close) closeSheet();
    updateStore();
    const nb = $('#cbtn'); if (nb) { nb.classList.remove('bump'); void nb.offsetWidth; nb.classList.add('bump'); }
  },
  cart() { S.cpnErr = ''; if (paneOn()) { closeSheet(); refreshCart(); S.cartOpen = false; } else { S.cartOpen = true; sheet(cartHtml()); } },
  qtyPlus(d) { ACT.addCart({ id: d.id }); refreshCart(); },
  qtyMinus(d) {
    const l = S.cart.find(q => q.id === d.id); if (!l) return;
    l.qty--; if (l.qty < 1) S.cart = S.cart.filter(q => q.id !== d.id);
    sfx.tick(); updateStore(); refreshCart();
  },
  applyCoupon() {
    if (!feat(S.cur, 'coupons')) return;
    const v = ($('#cpn').value || '').trim().toUpperCase(), c = S.cur.coupons.find(x => x.code === v);
    if (c) { S.coupon = c; S.cpnErr = ''; sfx.coin(); } else { S.coupon = null; S.cpnErr = v ? t('badCoupon') : ''; if (v) sfx.err(); }
    updateStore(); refreshCart();
  },
  checkout() {
    const T = cartTotals(), c = S.shopper, p = S.cur;
    if (!T.count) return;
    S.cartOpen = false;
    if (T.total > c.budget) {                    // the customer's budget is hidden: they just say it is too much
      sfx.err();
      sheet('<div class="center">' + cface(c, 80) + '<h2>' + t('cantAfford', { n: esc(c.name) }) + '</h2><p class="muted">' + t('cantHint') + '</p><button class="btn big" data-act="cart">' + ic('cart') + ' ' + t('yourCart') + '</button></div>');
      return;
    }
    const trivial = T.ls.length === 1 && T.count === 1 && !T.pct && !T.fee && !T.free;
    const stages = [];
    if (feat(p, 'sum') && !trivial) stages.push('sum');
    stages.push(feat(p, 'change') ? 'change' : 'auto');
    if (feat(p, 'profitQ')) stages.push('profit');
    S.pay = { stages, hard: feat(p, 'pct'), sub: T.sub, free: T.free, freeDel: T.freeDel, total: T.total, disc: T.disc, pct: T.pct, fee: T.fee, cost: T.cost, bill: niceUp(T.total), ok: 0, asked: 0, res: [] };
    enterStage(0);
  },
  ansCheck() {
    const P = S.pay, v = parseNum(($('#ans') || {}).value);
    if (isNaN(v)) return;
    if (Math.abs(v - P.target) <= minUnit() + 1e-9) {     // within one smallest coin: kids who skip the rounding are right too
      sfx.star(); P.ok++; P.asked++; P.res.push(1); qrec(S.cur, P.inv ? 'invoice' : P.stage, 1);
      if (P.stage === 'change') P.chg = 1;
      if (Math.abs(v - P.target) > 0.004) toast(t('roundedOk', { n: fmt(P.target) }), '🔄');
      return nextStage();
    }
    P.tries++; sfx.err();
    if (P.tries >= 2) { P.reveal = true; P.asked++; P.res.push(0); P.err = ''; qrec(S.cur, P.inv ? 'invoice' : P.stage, 0); } else P.err = t('tryAgain');
    sheet(payHtml()); focusSoon('#ans');
  },
  ansSkip() { const P = S.pay; if (P.reveal) return; P.reveal = true; P.asked++; P.res.push(0); qrec(S.cur, P.inv ? 'invoice' : P.stage, 0); sheet(payHtml()); },
  ansNext() { return nextStage(); },

  /* orders */
  orders() { S.day = today(); setView('orders'); },
  dayPrev() { S.day = addDays(S.day || today(), -1); render(); },
  dayNext() { const n = addDays(S.day || today(), 1); if (n <= today()) { S.day = n; render(); } },
  pickDay(d) { S.day = d.v; render(); },
  order(d) {
    const o = S.orders.find(x => x.id === d.id); if (!o) return;
    if (o.src === 'cpu' && !o.seen) { o.seen = true; DB.put('orders', o).catch(failToast); render(); }
    sheet(orderHtml(o));
  },
  async report() { let led = []; if (realOn(S.cur)) try { led = await DB.byPid('ledger', S.cur.id); } catch (e) { /* the cash book is optional */ } sheet(reportHtml(led)); },   // v24: the real profit reads the cash book
  awayOrders() { closeSheet(); ACT.orders(); },
  missedList(d) { sheet(missedHtml(d.v)); },
  planStart(d) { newPlan(S.products.find(x => x.id === d.id)); sheet(planHtml()); focusSoon('#plans'); },
  planCheck() {
    const P = S.plan, i = $('#plans'), p = S.cur;
    if (!P || P.done || !i) return;
    const v = parseNum(i.value); if (isNaN(v)) return;
    P.tries++;
    if (Math.abs(v - P.ans) < 0.5) { P.done = true; P.ok = true; sfx.star(); p.st.math++; p.st.mq++; qrec(p, 'plan', 1); addXp(4); track('math', 1); }
    else if (P.tries >= 2) { P.done = true; sfx.err(); p.st.mq++; qrec(p, 'plan', 0); }
    else { P.err = t('tryAgain'); sfx.err(); }
    if (P.done) { checkBadges(); saveP(); }
    sheet(planHtml()); if (!P.done) focusSoon('#plans');
  },
  async advance(d) {
    const o = S.orders.find(x => x.id === d.id);
    if (!o || o.status === 'delivered') return;
    if (o.src === 'cpu' && o.status === 'ordered' && !o.chk && feat(S.cur, 'invoice')) { startInvoice(o); return; }   // Tycoon checks the invoice first
    o.status = ST[ST.indexOf(o.status) + 1];
    let hon = false;
    if (o.status === 'delivered') { deliver(o); complaintCheck(o); hon = honestyCheck(o); }
    const sara = o.status === 'shipped' && staffOn(S.cur) && helperWorks(S.cur, 'h1');            // v27: Sara takes the parcel out to the truck
    if (sara) hlog(S.cur, 'h1', 'l');
    try { await commit(['orders', 'profiles'], os => { os.orders.put(o); os.profiles.put(S.cur); }); }
    catch (e) { failToast(e); closeSheet(); await reloadCur(); render(); return; }
    if (o.status === 'delivered') { sfx.bell(); toast('⭐ ' + o.review.stars + '/5' + (o.tip ? ' · ' + iso('+' + money(o.tip, o.cur)) : '')); } else sfx.whoosh();
    if (sara) { saraGo('ship'); whGo('load'); }
    sheet(hon ? honestyHtml(o) : orderHtml(o)); render();
  },

  /* jars, cash book, honesty, complaints, quests, plans */
  jars() { sheet(jarsHtml()); },
  async setSplit(d) {
    const p = S.cur, s = Object.assign({}, p.split, { [d.k]: parseInt(d.v, 10) || 0 });
    if (s.save + s.share > 70) { toast(t('splitMax'), '✋'); sfx.err(); return; }      // at least 30% stays for spending
    p.split = s; sfx.pop(); await saveP(); sheet(jarsHtml());
  },
  giveOpen() { sheet(giveHtml()); },
  async giveTo(d) {
    const p = S.cur, amt = p.jars.share; if (!(amt > 0)) return;
    jarMove(p, 'share', 'given', amt, 'give'); p.st.given++; track('give', 1); addXp(10); checkBadges();
    try { await saveP(); } catch (e) { failToast(e); await reloadCur(); closeSheet(); render(); return; }
    sfx.star(); toast(t('gaveTo', { n: money(amt), c: t('cause_' + d.v) }), CAUSES.find(c => c[0] === d.v)[1]); sheet(jarsHtml()); render();
  },
  unsave() {
    const p = S.cur;
    confirmBox('unsaveQ', 'unsave', async () => { jarMove(p, 'save', 'cash', p.jars.save, 'unsave'); await saveP(); render(); toast(t('unsaved'), '🏦'); }, t('unsaveHint'));
  },
  async ledger() { sheet('<p class="center muted">…</p>'); sheet(await ledgerHtml()); },
  async honBack(d) {
    const o = S.orders.find(x => x.id === d.id), p = S.cur; if (!o || !o.hon || o.hon.done) return;
    o.hon.done = 'back'; p.st.honest++; p.rr = Math.min(5, round1((p.rr || 4) + 0.1)); addXp(10); checkBadges();
    try { await commit(['orders', 'profiles'], os => { os.orders.put(o); os.profiles.put(p); }); } catch (e) { failToast(e); await reloadCur(); }
    sfx.star(); toast(t('honBackMsg', { n: o.cname }), '🤝'); sheet(orderHtml(o)); render();
  },
  async honKeep(d) {
    const o = S.orders.find(x => x.id === d.id), p = S.cur; if (!o || !o.hon || o.hon.done) return;
    o.hon.done = 'kept'; p.st.kept++; earn(p, conv(o.hon.amt, o.cur, curCode()), 'keep'); p.rr = Math.max(1, round1((p.rr || 4) - 0.3));
    try { await commit(['orders', 'profiles'], os => { os.orders.put(o); os.profiles.put(p); }); } catch (e) { failToast(e); await reloadCur(); }
    sfx.err(); toast(t('honKeepMsg', { n: o.cname }), '😕'); sheet(orderHtml(o)); render();
  },
  async cmpDo(d) {
    const o = S.orders.find(x => x.id === d.id), p = S.cur; if (!o || !o.cmp || o.cmp.done) return;
    let x = null;
    if (d.v === 'replace') {
      x = S.products.find(y => o.items.some(i => i.id === y.id) && y.qty > 0);
      if (!x) { toast(t('cmpNoStock'), '📦'); sfx.err(); return; }
      x.qty--; p.rr = Math.min(5, round1((p.rr || 4) + 0.2));
    } else if (d.v === 'refund') {
      const a = conv(o.items[0] ? o.items[0].unit : o.total, o.cur, curCode());
      if (p.cash < a) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
      pay(p, a, 'refund'); p.rr = Math.min(5, round1((p.rr || 4) + 0.15));
    } else p.rr = Math.min(5, round1((p.rr || 4) + (o.cmp.why === 'late' ? 0.1 : 0.05)));
    o.cmp.done = d.v; p.st.cmp++; addXp(5); checkBadges();
    try { await commit(['orders', 'profiles', 'products'], os => { os.orders.put(o); os.profiles.put(p); if (x) os.products.put(x); }); }
    catch (e) { failToast(e); closeSheet(); await reloadCur(); render(); return; }
    sfx.coin(); sheet(orderHtml(o)); render();
  },
  async questStart(d) { const p = S.cur, q = QUESTS.find(x => x.id === d.id); if (!q || p.quest) return; p.quest = { id: q.id, start: today(), end: addDays(today(), q.days - 1), prog: {}, done: false }; sfx.whoosh(); await saveP(); render(); },
  async questClaim() {
    const p = S.cur, Q = p.quest, q = Q && QUESTS.find(x => x.id === Q.id); if (!Q || !Q.done) return;
    earn(p, lp(q.r), 'quest'); addXp(20); p.st.quests++; p.quest = null; checkBadges();
    await saveP(); sfx.cha(); toast(iso('+' + money(lp(q.r))), '🗺️'); render();
  },
  async questDrop() { S.cur.quest = null; await saveP(); render(); },
  async discPick(d) {
    const p = S.cur, x = S.products.find(y => y.id === d.id), v = parseInt(d.v, 10) || 0;
    p.ddDay = today();
    if (x && v) { x.disc = v; x.dd = { day: today(), pct: v }; await commit(['products', 'profiles'], os => { os.products.put(x); os.profiles.put(p); }); await rebudget(); sfx.coin(); }
    else await saveP();
    render();
  },
  async dplanSet() {
    const v = parseInt(normDigits(($('#dplan') || {}).value), 10);
    if (!(v >= 0) || v > 999) { toast(t('dplanBad'), '⚠️'); sfx.err(); return; }
    S.cur.plan = { day: today(), n: v, rev: false }; sfx.pop(); await saveP(); render();
  },
  async dplanOk() {
    const p = S.cur, P = p.plan; if (!P || P.rev) return;
    const s = soldOn(P.day), good = Math.abs(s - P.n) <= Math.max(1, Math.round(P.n * 0.2));
    P.rev = true; p.st.plans++; if (good) addXp(10);
    await saveP(); render();
  },
  skillsSheet(d) { sheet(skillsHtml(S.profiles.find(x => x.id === d.id))); },

  /* goals, decor, deals */
  goals() { S.gtab = 'missions'; setView('goals'); },
  gtab(d) { S.gtab = d.v; render(); },
  async claim(d) {
    const p = S.cur, m = ensureMissions(p).list.find(x => x.id === d.id), def = MISSIONS.find(x => x.id === d.id);
    if (!m || m.claimed || m.prog < def.goal) return;
    m.claimed = true; earn(p, lp(def.r), 'mission'); addXp(5);
    sfx.coin(); checkBadges(); await saveP(); render(); toast(iso('+' + money(lp(def.r))), '🪙');
  },
  decor() { sheet(decorHtml()); },
  /* v12: plants, pets and counter things can be two of a kind; the space meter keeps the shop from getting crowded */
  async buyDecor(d) {
    const x = DECOR.find(q => q.id === d.id), p = S.cur;
    const price = lp(x.p);
    if (p.owned.includes(x.id)) return;
    if (x.season && !seasonOn(x.season)) { toast(t('seasonOver'), SEASONS[x.season].e); sfx.err(); return; }
    if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'decor'); p.owned.push(x.id); p.st.decor++;
    const put = placeDecor(p, x, true);
    sfx.cha(); checkBadges(); await saveP(); sheet(decorHtml()); render();
    if (put !== true) toast(t('boughtKept'), put === 'space' ? '📐' : '🎒');
  },
  async equip(d) {
    const x = DECOR.find(q => q.id === d.id), p = S.cur, s = x.slot;
    if (p.eq[s] === x.id || p.eq2[s] === x.id) decorOff(p, x);   // put away; the second one moves up into the first place
    else {
      const r = placeDecor(p, x);
      if (r !== true) { toast(t(r === 'space' ? 'spaceFull' : r === 'wall' ? 'wallFull' : 'twoMax'), r === 'space' ? '📐' : '✋'); sfx.err(); return; }
    }
    sfx.pop(); await saveP(); sheet(decorHtml()); render();
  },
  async homeToggle(d) {
    const p = S.cur;
    if (p.homes[d.id] === false) {
      if (!fitsWith(p, () => { delete p.homes[d.id]; })) { toast(t('spaceFull'), '📐'); sfx.err(); return; }
      delete p.homes[d.id];
    } else p.homes[d.id] = false;
    sfx.pop(); await saveP(); sheet(decorHtml()); render();
  },
  async roomPick(d) {            // wallpaper, floor, rug, wall things (bought once), paint, rug and door colours (free)
    const p = S.cur, r = p.room, k = d.k, v = d.v;
    if (k === 'paint') r.wc = v; else if (k === 'door') r.door = v;
    else if (k === 'rug') {
      r.own = r.own || [];
      if (v && !r.own.includes('f_carpet') && !r.own.includes('rug')) {
        if (level(p) < RUG[1]) { toast(t('lockedLevel', { n: RUG[1] }), '🔒'); sfx.err(); return; }
        const price = lp(RUG[0]);
        if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
        pay(p, price, 'decor'); r.own.push('rug'); p.st.decor++; sfx.cha(); checkBadges();
      } else sfx.pop();
      r.rug = v;
    } else if (k === 'rugk' || k === 'dado') {          // v23: a carpet kind or a lower wall style: bought once each, then free to switch
      const list = k === 'rugk' ? RUGK.map(x => [x[0], x[5], x[6]]) : DADOS, it = list.find(x => x[0] === v);
      if (v && !it) return;
      const key = (k === 'rugk' ? 'k_' : 'd_') + v; r.own = r.own || [];
      if (k === 'rugk' && v !== 'oval' && !fitsWith(p, () => { r.rugk = v; })) { toast(t('spaceFull'), '📐'); sfx.err(); return; }
      if (it && it[1] && !r.own.includes(key)) {
        if (level(p) < it[2]) { toast(t('lockedLevel', { n: it[2] }), '🔒'); sfx.err(); return; }
        const price = lp(it[1]);
        if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
        pay(p, price, 'decor'); r.own.push(key); p.st.decor++; sfx.cha(); checkBadges();
      } else if (k === 'rugk' && v === 'oval' && !r.own.includes('rug') && !r.own.includes('f_carpet')) {
        if (level(p) < RUG[1]) { toast(t('lockedLevel', { n: RUG[1] }), '🔒'); sfx.err(); return; }
        const price = lp(RUG[0]);
        if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
        pay(p, price, 'decor'); r.own.push('rug'); p.st.decor++; sfx.cha(); checkBadges();
      } else sfx.pop();
      if (k === 'dado') r.dado = r.dado === v ? '' : v;
      else { r.rugk = v === 'oval' ? '' : v; if (!r.rug) r.rug = r.rug0 || ROOM_RUGS[0]; }
    } else {
      const list = k === 'wall' ? ROOM_WALLS : k === 'floor' ? ROOM_FLOORS : k === 'mat' ? WOODS.map(x => [x[0], x[5], x[6]]) : ROOM_ITEMS.map(x => [x[0], x[2], x[3]]);
      const it = list.find(x => x[0] === v); if (!it) return;
      if (level(p) < it[2]) { toast(t('lockedLevel', { n: it[2] }), '🔒'); sfx.err(); return; }
      if (k === 'item' && !r.items.includes(v) && (wallFull(p) || !fitsWith(p, () => { r.items = r.items.concat(v); }))) { toast(t('wallFull'), '✋'); sfx.err(); return; }
      const key = k[0] + '_' + v; r.own = r.own || [];
      if (it[1] && !r.own.includes(key)) {
        const price = lp(it[1]);
        if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
        pay(p, price, 'decor'); r.own.push(key); p.st.decor++; sfx.cha(); checkBadges();
      } else sfx.pop();
      if (k === 'wall') r.wall = v; else if (k === 'floor') r.floor = v; else if (k === 'mat') r.wood = v;
      else r.items = r.items.includes(v) ? r.items.filter(x => x !== v) : r.items.concat(v);
    }
    await saveP(); sheet(decorHtml()); render();
  },
  shelves() { sheet(shelvesHtml()); },
  furn() { sheet(furnHtml()); },
  /* v24: helpers, the warehouse, the bigger truck */
  staff() { sheet(staffHtml()); },
  saraDay() { sfx.pop(); sheet(saraDayHtml()); },
  /* v25: advertising, the bank loan, the reviews */
  ads() { sheet(adsHtml()); },
  async adBuy(d) {
    const p = S.cur, A = adOf(d.id); if (!A || !adsOn(p)) return; const day = gameDay(p);
    if (level(p) < A[5]) { toast(t('lockedLevel', { n: A[5] }), '🔒'); sfx.err(); return; }
    if (adsActive(p, day).some(a => a.id === A[0])) return;
    const price = lp(A[2]); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'ad'); p.ads = (p.ads || []).concat([{ k: 'ad' + Date.now().toString(36), id: A[0], from: day, to: addDays(day, A[4] - 1), paid: price }]).slice(-12);
    sfx.star(); await saveP(); sheet(adsHtml()); toast(t('adGo', { x: t('ad_' + A[0]) }), A[1]);
  },
  bank() { if (!loanOn(S.cur)) return; sheet(bankHtml()); },
  async loanTake() {
    const p = S.cur; if (!loanOn(p) || p.loan) return;
    if (level(p) < LOAN.lv) { toast(t('lockedLevel', { n: LOAN.lv }), '🔒'); sfx.err(); return; }
    const C = loanCalc(S.loanUsd || 50); earn(p, C.a, 'loanin'); p.loan = { a: C.a, wk: C.wk, left: LOAN.weeks, from: gameDay(p) };
    sfx.cha(); await saveP(); render(); sheet(bankHtml()); toast(t('loanGot', { n: money(C.a) }), '🏦');
  },
  async loanPayAll() {
    const p = S.cur, L = p.loan; if (!L) return; const all = rnd(L.wk * L.left); if (p.cash < all) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, all, 'loan'); p.loan = null; sfx.star(); await saveP(); render(); sheet(bankHtml()); toast(t('loanDone'), '🎉');
  },
  reviews() { sheet(reviewsHtml()); },
  async rvSorry(d) {                    // a kind word after a bad review: the customer feels better (the stars go up a little)
    const p = S.cur, o = S.orders.find(x => x.id === d.id); if (!o || !o.review || o.review.sorry) return;
    o.review.sorry = true; p.rr = round1(Math.min(5, (p.rr || 4) + .1)); await DB.put('orders', o); await saveP(); sfx.pop(); sheet(reviewsHtml()); toast(t('rvSorryT', { n: esc(o.cname) }), '🙏');
  },
  async hireHelper(d) {
    const p = S.cur, H = HELPERS.find(h => h[0] === d.id); if (!H || !staffOn(p) || helperOf(p, H[0])) return;
    if (level(p) < H[2]) { toast(t('lockedLevel', { n: H[2] }), '🔒'); sfx.err(); return; }
    if (H[0] === 'h2' && (p.room.furn || {}).counter2 !== true) { toast(t('needCounter2'), '🧾'); sfx.err(); return; }
    p.staff = Object.assign({}, p.staff, { [H[0]]: { name: t(H[0] + 'Name'), since: today() } });
    const ch = helperFill(p); await saveStock(ch, true); sfx.star(); sheet(staffHtml()); render(); toast(t('hired', { n: helperName(p, H[0]) }), '👋');
  },
  fireHelper(d) {
    const p = S.cur; if (!helperOf(p, d.id)) return;
    confirmBox('letGoQ', 'yes', async () => { const s = Object.assign({}, p.staff); delete s[d.id]; p.staff = s; await saveP(); sfx.pop(); render(); sheet(staffHtml()); });
  },
  wh() { S.full = false; S.fmenu = false; closeSheet(); setView('wh'); },
  async whBuy(d) {                      // a rack, the bigger warehouse or the bigger truck
    const p = S.cur, w = p.wh = Object.assign({ racks: 0, big: false, truck: false }, p.wh); if (!staffOn(p)) return;
    const it = { rack: [RACK.usd, RACK.lv], big: WH2, truck: TRUCK }[d.v]; if (!it) return;
    if (d.v === 'rack' && w.racks >= RACK.max[w.big ? 1 : 0]) { toast(t(w.big ? 'racksMax' : 'racksFull'), '🏬'); sfx.err(); return; }
    if ((d.v === 'big' && w.big) || (d.v === 'truck' && w.truck)) return;
    if (level(p) < it[1]) { toast(t('lockedLevel', { n: it[1] }), '🔒'); sfx.err(); return; }
    const price = lp(it[0]); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'decor'); p.st.decor++; if (d.v === 'rack') w.racks++; else w[d.v] = true; sfx.star(); checkBadges();
    await saveP(); render(); toast(t('whGot_' + d.v), d.v === 'truck' ? '🚚' : '🏬');
  },
  /* v23: buy a piece of furniture (it goes into the room at once, where there is a free spot) */
  async buyFurn(d) {
    const p = S.cur, r = p.room, f = FURN.find(x => x[0] === d.id); if (!f || !feat(p, 'room')) return;
    r.furn = r.furn || {};
    if (r.furn[f[0]] != null) return;
    if (level(p) < f[3]) { toast(t('lockedLevel', { n: f[3] }), '🔒'); sfx.err(); return; }
    const price = lp(f[2]);
    if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    const fits = fitsWith(p, () => { r.furn = Object.assign({}, r.furn, { [f[0]]: true }); });
    pay(p, price, 'decor'); p.st.decor++; r.furn[f[0]] = fits; sfx.cha(); checkBadges();
    if (fits) { const lo = layOf(p); if (lo.lay[f[0]]) r.lay = Object.assign({}, r.lay || {}, { [f[0]]: lo.lay[f[0]] }); }   // it keeps this place when the room grows
    const ch = normStock(); if (f[4]) S.products.forEach(x => { if (x.qty < SHELF_MAX && displayed(x) && feat(p, 'autofill') && shelfFill(x)) ch.push(x); });
    await saveStock(ch, true); sheet(furnHtml()); render();
    toast(t(fits ? 'fuBought' : 'fuTray', { x: t('fu_' + f[0]) }), fits ? f[1] : '🧺');
  },
  /* v23: make the shop room bigger (it no longer grows by itself) */
  async roomSize(d) {
    const p = S.cur, r = p.room, z = ROOM_SZ.find(x => x[0] === +d.v); if (!z || !feat(p, 'room')) return;
    if ((r.sz || 0) >= z[0]) return;
    if ((r.sz || 0) < z[0] - 1) { toast(t('szFirst'), '📐'); sfx.err(); return; }
    if (level(p) < z[2]) { toast(t('lockedLevel', { n: z[2] }), '🔒'); sfx.err(); return; }
    const price = lp(z[1]);
    if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, price, 'decor'); p.st.decor++; r.sz = z[0]; r.big = Math.max(r.big || 0, z[0]); sfx.star(); checkBadges();
    await saveP(); sheet(furnHtml()); render(); toast(t('roomGrew'), '🏠');
  },
  /* v15: the deals corner, and one choice of event decorations for the tree and the furniture */
  async dealCorner() {
    const p = S.cur; p.room.dealc = !p.room.dealc;
    const ch = normStock(); S.products.forEach(x => { if (x.qty < SHELF_MAX && displayed(x) && feat(p, 'autofill') && shelfFill(x)) ch.push(x); });
    await saveStock(ch, true); sfx.star(); if ($('#ov')) sheet($('.shrow') ? shelvesHtml() : dealsHtml()); render();
    toast(t(p.room.dealc ? 'dcOn' : 'dcOff'), '🏷️');
  },
  vip() { const v = vipNow(S.cur); if (v) { sfx.bell(); sheet(vipHtml(v)); } },
  vipServe() { return vipServe(S.cur); },
  async vipNo() { const v = vipNow(S.cur); if (v) v.st = 'gone'; await saveP(); closeSheet(); sfx.whoosh(); render(); },
  chest() { return openChest(S.cur); },
  pageClaim(d) { return pageClaim(S.cur, d.id); },
  feed(d) { return feedPet(S.cur, d.id); },
  feedAll() { return feedAll(S.cur); },
  async shelfMove(d) {           // the kid decides where each item stands; the current places are kept so nothing else jumps
    const x = S.products.find(y => y.id === d.id); if (!x) return;
    const L = shelves(), at = whereOf(x), to = d.v;
    if (at === to) return;
    if (to === 'w' && at === 'm' && dealCorner(S.cur) && dealBadge(x)) { toast(t('dcKeep'), '🏷️'); sfx.err(); return; }   // v15: deals stay in the deals corner
    const P = placesOf(S.cur), cap = (P.find(q => q[0] === to) || [])[1];
    if (to !== 's' && !cap) return;                            // v23: that furniture is not in the room
    if (!placeOk(x, to)) { toast(t(x.cat === 'cold' ? 'coldH' : 'luxOnly'), x.cat === 'cold' ? '🧊' : '💎'); sfx.err(); return; }   // v35
    if (cap && L[to].length >= cap) { toast(t('shelfFull'), '✋'); sfx.err(); return; }
    const ch = [];
    Object.keys(L).forEach(k => L[k].forEach(y => { if (y.shelf !== k) { y.shelf = k; ch.push(y); } }));
    x.shelf = to; if (!ch.includes(x)) ch.push(x);
    normStock(); if (to !== 's') shelfFill(x);                 // into the warehouse: its shelf units go too; onto a shelf: up to 10 come out
    try { await commit(['products'], os => ch.forEach(y => os.products.put(y))); } catch (e) { failToast(e); }
    sfx.pop(); if ($('#ov') && $('.shrow')) sheet(shelvesHtml()); else ACT.prod({ id: x.id }); render();
  },
  async petTap(d, el) {
    if (ROOM.edit) return;
    const p = S.cur, id = d.k === 'pet2' ? p.eq2.pet : p.eq.pet;
    petTapFx(el); sfx.pet(id);
    if (id) await petPat(p, id);
  },
  /* v14: the full view, the aquarium, the parrot and the big pine tree */
  fullView() { if (S.full) fullOff(true); else { sfx.pop(); return fullOn(); } },
  fmenu() { S.fmenu = !S.fmenu; S.fbell = false; const q = $('#fpop'); if (q) q.classList.remove('on'); sfx.tick(); fullBar(); },                           // v21: the full view's side menu
  fdraw() { S.fdraw = !S.fdraw; const d = $('#fdraw'); if (d) { d.classList.toggle('on', S.fdraw); d.querySelector('.fda').textContent = S.fdraw ? '▼' : '▲'; d.querySelector('.fdt').setAttribute('aria-expanded', String(S.fdraw)); } },   // v31: the products drawer
  whDraw() { S.whDraw = !S.whDraw; const d = $('#whdraw'); if (d) { d.classList.toggle('on', S.whDraw); d.querySelector('.fdt').innerHTML = '<i class="fdh"></i>' + whDrawTab(S.cur); d.querySelector('.fdt').setAttribute('aria-expanded', S.whDraw); } },   // v34
  camTurn(d) { if (window.ROOM3D && ROOM3D.turn) ROOM3D.turn(+d.d); },
  camZoom(d) { if (window.ROOM3D && ROOM3D.zoom) { ROOM3D.zoom(+d.d); sfx.tick(); } },                                   // v34: zoom in and out                                                  // v32: turn the room
  fbell() { S.fbell = !S.fbell; S.fmenu = false; const q = $('#fpop'); if (q) q.classList.remove('on'); if (S.full) fullBar(); },                                    // v31: the notifications
  upright() { try { localStorage.setItem('myshop.upright', '1'); } catch (e) { S.uprightMem = true; } turnCard(); render(); },
  async holdSet(d) {                                                              // v40: how this player holds the phone: sideways, upright, or as it is turned
    if (!HOLDS.includes(d.v) || !S.cur) return; const p = S.cur; p.hold = d.v; if (S.draft && S.draft.id === p.id) S.draft.hold = d.v;
    await saveP(); holdFree(); S.holdFs = false; S.full = false; S.autoF = false; sfx.tick(); if ($('#ov') && $('#ov .holds')) closeSheet(); render(); holdGrab();
  },
  holdGrab() { holdGrab(true); },                                       // v31: play with the phone upright after all
  fmGo(d) {
    S.fmenu = false; S.fbell = false; const v = d.v;
    if (['orders', 'custs', 'goals', 'addItem', 'wh', 'lounge', 'customize'].includes(v)) S.full = false;          // a new screen: the full view comes back with the shop (phone sideways)
    fullBar();
    return ACT[v]();
  },
  async aquaTap(d, el) {
    if (ROOM.edit) return;
    fishFx(el); sfx.bubble();
    if (S.cur.eq.aqua) await petPat(S.cur, 'pet_fish');
  },
  async parrotTap() {
    if (ROOM.edit) return;
    const k = ['pHello', 'pWelcome', 'pThanks', 'pBye', 'pShop'][ROOM.pk = ((ROOM.pk || 0) + 1) % 5];
    parrotSay(k, true);
    if (S.cur.eq.cage) await petPat(S.cur, 'pet_parrot');
  },
  petSnd(d) { SFX.pets = d.v === '1'; try { localStorage.setItem('myshop.petsnd', SFX.pets ? '1' : '0'); } catch (e) { /* private mode */ } if (SFX.pets) sfx.pet('pet_cat'); const b = $('#ov .sheet'); if (b) b.querySelectorAll('[data-act=petSnd]').forEach(x => x.classList.toggle('sel', (x.dataset.v === '1') === SFX.pets)); },
  treeTap(d, el) { if (ROOM.edit) return; treeFx(el); sfx.star(); },
  aquaClean() { return aquaClean(S.cur); },
  async evtPick(d) { return ACT.treePick(d); },
  lookPick(d) {                     // v16: 3D, 3D light or the classic room, kept on this device only
    if (!R3D_LOOKS.includes(d.v)) return;
    try { localStorage.setItem(R3D_KEY, d.v); } catch (e) { /* private mode: only for this visit */ }
    if (window.ROOM3D && ROOM3D.restart) ROOM3D.restart();
    ROOM.edit = false;                                     // v20: the old drag mode belongs to the classic room only
    G3D = d.v !== 'flat' && !!(window.ROOM3D && ROOM3D.ready);
    sfx.pop(); sheet(decorHtml()); render();
  },
  async treePick(d) { S.cur.room.tree = d.v; sfx.star(); await saveP(); sheet(decorHtml()); render(); },
  roomEdit() {
    closeSheet();
    if (window.ROOM3D && ROOM3D.on && ROOM3D.edStart && feat(S.cur, 'room')) {    // v18: the 3D room opens the Arrange screen; the shop closes while the kid arranges
      ROOM.edit = true; ROOM.walkers = []; if (S.full) { S.full = false; S.fmenu = false; S.fbell = false; S.fdraw = false; fullBar(); }   // v34: no render here (it used to turn the full view back on over the Arrange screen)
      ROOM3D.edStart(); setView('arrange'); return;
    }
    ROOM.edit = true; render(); const el = $('#room'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); },
  roomEditDone() { ROOM.edit = false; sfx.pop(); render(); },
  /* v19: the storage tray, Put away and ready-made layouts (Arrange screen) */
  async trayPut(d) {
    const p = S.cur, before = Object.keys(layItems(p)), ed = window.ROOM3D && ROOM3D.edState && ROOM3D.edState().lay; if (ed) p.room.lay = ed;   // v20: start from the places on screen
    if (d.k === 'rug') { if (!fitsWith(p, () => { p.room.rug = p.room.rug0 || ROOM_RUGS[0]; })) { toast(t('spaceFull'), '📐'); sfx.err(); return; } p.room.rug = p.room.rug0 || ROOM_RUGS[0]; }
    else if (d.k === 'furn') { const r = p.room; if (!fitsWith(p, () => { r.furn = Object.assign({}, r.furn, { [d.id]: true }); })) { toast(t('spaceFull'), '📐'); sfx.err(); return; } r.furn = Object.assign({}, r.furn, { [d.id]: true }); }
    else if (d.k === 'item') { if (wallFull(p) || !fitsWith(p, () => { p.room.items = p.room.items.concat(d.id); })) { toast(t('wallFull'), '✋'); sfx.err(); return; } p.room.items = p.room.items.concat(d.id); }
    else if (d.k === 'home') { if (!fitsWith(p, () => { delete p.homes[d.id]; })) { toast(t('spaceFull'), '📐'); sfx.err(); return; } delete p.homes[d.id]; }
    else { const x = DECOR.find(q => q.id === d.id); if (!x) return; const r = placeDecor(p, x);
      if (r !== true) { toast(t(r === 'space' ? 'spaceFull' : r === 'wall' ? 'wallFull' : 'twoMax'), r === 'space' ? '📐' : '✋'); sfx.err(); return; } }
    if (d.k === 'furn') { const ch = normStock(); S.products.forEach(x => { if (x.qty < SHELF_MAX && displayed(x) && feat(p, 'autofill') && shelfFill(x)) ch.push(x); }); if (ch.length) await saveStock(ch, true); }
    const add = Object.keys(layItems(p)).find(k => !before.includes(k));
    if (window.ROOM3D && ROOM3D.edReload) ROOM3D.edReload(add || null); sfx.pop(); await saveP(); render();
  },
  async trayAway() {
    const p = S.cur, st = window.ROOM3D && ROOM3D.edState(), k = st && st.sel; if (!k || !layAwayOk(k)) return;
    if (st.lay) p.room.lay = st.lay;                       // v20: start from the places on screen
    const two = k.endsWith('2');
    if (k === 'rug') { p.room.rug0 = p.room.rug; p.room.rug = ''; }
    else if (k === 'w:poster') delete p.eq.poster;
    else if (k.startsWith('w:')) p.room.items = p.room.items.filter(q => q !== k.slice(2));
    else if (k.startsWith('nest')) { const d = eqOf(p, 'pet', two); if (d) p.homes[d.id] = false; }
    else if (k.startsWith('plant')) { const d = eqOf(p, 'plant', two); if (d) decorOff(p, d); }
    else if (k === 'aqua' || k === 'cage') delete p.eq[k];
    else if (FURN.some(f => f[0] === k)) p.room.furn = Object.assign({}, p.room.furn, { [k]: false });   // v23: its products go to other places or the warehouse
    if (p.room.lay && !k.startsWith('plant')) delete p.room.lay[k];   // v20: decorOff already moved the second plant's place up (it must not jump)
    if (FURN.some(f => f[0] === k)) { const ch = normStock(); if (ch.length) await saveStock(ch, true); }
    if (window.ROOM3D && ROOM3D.edReload) ROOM3D.edReload(null); sfx.pop(); await saveP(); render();
    toast(t('lay_awayDone'), '🧺');
  },
  layouts() { sheet(layoutsHtml()); },
  async layPick(d) { closeSheet(); if (window.ROOM3D && ROOM3D.edPreset) { ROOM3D.edPreset(d.v); sfx.star(); toast(t('lp_done'), LPRESET_E[d.v] || '✨'); } },
  edDone() { if (window.ROOM3D && ROOM3D.edStop) ROOM3D.edStop(); ROOM.edit = false; sfx.star(); setView('shop'); },
  edToLg() {                                             // v34: from the shop's Arrange screen straight to the lounge's
    if (window.ROOM3D && ROOM3D.edStop) ROOM3D.edStop(); ROOM.edit = false; S.full = false; S.lgArr = true; S.lgDraw = false; setView('lounge');
  },
  edUndo() { if (window.ROOM3D && ROOM3D.edUndo) ROOM3D.edUndo(); },
  edTurn(d) { if (window.ROOM3D && ROOM3D.edTurn) ROOM3D.edTurn(+d.v || 1); },
  edView() { if (window.ROOM3D && ROOM3D.edView) { ROOM3D.edView(); sfx.pop(); } },
  async wall() { S.cur.wall = S.cur.wall === false; applySkin(); sfx.pop(); await saveP(); sheet(decorHtml()); render(); },
  async awn(d) { S.cur.awn = d.v || ''; sfx.pop(); await saveP(); sheet(decorHtml()); render(); },
  async skin(d) {
    const p = S.cur, s = SKINS.find(x => x[0] === d.v);
    if (level(p) < s[1]) { toast(t('lockedLevel', { n: s[1] }), '⚠️'); sfx.err(); return; }
    p.skin = d.v; applySkin(); sfx.star(); await saveP(); sheet(decorHtml()); render();
  },
  deals() { S.ncode = ''; sheet(dealsHtml()); },
  async itemDeal(d) {
    const x = S.products.find(y => y.id === d.id); if (!x) return;
    x.deal = d.v === 'b2g1' ? 'b2g1' : ''; x.disc = d.v === 'd10' ? 10 : d.v === 'd20' ? 20 : 0;
    x.dd = x.deal || x.disc ? { day: today(), pct: x.disc || 0, deal: x.deal } : null;
    try { await commit(['products'], os => os.products.put(x)); } catch (e) { failToast(e); }
    if (dealCorner(S.cur)) await saveStock(normStock().concat(autoFill()));      // deals corner: items change places, the warehouse rule still holds
    await rebudget(); sfx.coin(); sheet(dealsHtml()); render();
  },
  async freeDel(d) { S.cur.freeDel = d.v || ''; sfx.pop(); await saveP(); sheet(dealsHtml()); render(); },
  npct(d) { const i = $('#ncode'); if (i) S.ncode = i.value; S.npct = parseInt(d.v, 10); sheet(dealsHtml()); },
  async addCoupon() {
    const code = ($('#ncode').value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''), p = S.cur;
    S.ncode = code;
    if (code.length < 3) { toast(t('codeShort'), '⚠️'); sfx.err(); return; }
    if (p.coupons.length >= 5) { toast(t('maxCoupons'), '⚠️'); sfx.err(); return; }
    p.coupons = p.coupons.filter(c => c.code !== code); p.coupons.push({ code, pct: S.npct });
    S.ncode = ''; sfx.coin(); await saveP(); sheet(dealsHtml());
  },
  async delCoupon(d) { S.cur.coupons = S.cur.coupons.filter(c => c.code !== d.code); await saveP(); sheet(dealsHtml()); }
};
