'use strict';
/* v45: the guided start. A new player's mascot shows the first five minutes: put a toy on the shelf, serve the first
   customer, place a present in the shop, look at the daily goals. It points at the real buttons and waits until the
   player has really done it; nothing is locked, every other button keeps working, and "Skip" ends it.
   A little one gets a shorter tour with the voice and a hand: give the visitor the toy, take the money, dress up a friend,
   look in the star store. p.gd = { s: the step, g: the present, end: when it was finished or skipped }.
   A step is a function of what is on the screen now, so the tour goes on after a wrong tap, a back press or a restart. */
const GD_BIG = ['hi', 'stock', 'sell', 'decor', 'goals', 'end'], GD_TOD = ['hi', 'serve', 'dress', 'store', 'end'];
const GD = { t: 0, sig: '', el: null, at: 0, k: '' };
const gdOff = () => { try { return !!window.__noGuide || localStorage.getItem('myshop.noguide') === '1'; } catch (e) { return !!window.__noGuide; } };
const gdOn = p => !!p && isObj(p.gd) && !p.gd.end && !gdOff();
const gdSteps = p => isTod(p) ? GD_TOD : GD_BIG;
const gdVis = s => { const el = typeof s === 'string' ? document.querySelector(s) : s; if (!el || el.disabled) return null; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 ? el : null; };
const gdSold = p => S.orders.filter(o => o.src !== 'cpu' || o.walk).length;

/* ---------- start, next step, stop ---------- */
async function gdStart(p) { if (!p) return; p.gd = { s: 'hi' }; await saveP(); gdRun(); }
function gdRun() { if (!GD.t) GD.t = setInterval(gdTick, 250); GD.at = Date.now(); gdTick(); }
function gdHalt() { clearInterval(GD.t); GD.t = 0; GD.sig = ''; GD.k = ''; ['#gdb', '#gdr', '#gdh'].forEach(q => { const e = $(q); if (e) e.remove(); }); document.body.classList.remove('gding'); }
function gdNext(p, from) {
  if (!gdOn(p) || p.gd.s !== from) return;                             // two ticks never skip a step
  const L = gdSteps(p), n = L[Math.min(L.length - 1, L.indexOf(from) + 1)];
  p.gd.s = n; delete p.gd.n0; delete p.gd.seen; GD.at = Date.now(); GD.sig = '';
  if (from === 'stock' && S.fdraw) { S.fdraw = false; if (S.view === 'shop') render(); }      // sideways: the products drawer would cover the Serve button
  if (from !== 'hi') { sfx.star(); gdYay(); }
  if (n === 'end') gdGift(p);
  saveP().catch(() => {});
}
function gdYay() { const b = $('#gdb'); if (b) { b.classList.remove('yay'); void b.offsetWidth; b.classList.add('yay'); } }
function gdGift(p) {                              // the tour is done: a party, and a little something
  if (typeof todConfetti === 'function') todConfetti(); sfx.up();
  if (p.gd.again) return;                       // looked at again from the settings: no second prize
  if (isTod(p)) { todNorm(p).stars += 3; const n = $('#tstarn'); if (n) n.textContent = String(p.tod.stars); } else addXp(25);
}
/* the present for the third step: a plant that waits in the box of the Arrange screen */
function gdPresent(p) {
  if (p.gd.g) return p.gd.g;
  const d = DECOR.filter(x => x.slot === 'plant' && !x.season && !(p.owned || []).includes(x.id)).sort((a, b) => a.p - b.p)[0];
  p.gd.g = d ? d.id : '-'; if (d) { p.owned.push(d.id); saveP().catch(() => {}); }
  return p.gd.g;
}

/* ---------- the first customer: comes for the kid's own toy, at a fair price ---------- */
function gdGuest(p) {
  if (!liveOn(p) || ROOM.edit || p.open === false || liveWalkers().some(w => !w.live.no)) return;
  const SHOW = onShow().filter(x => x.qty > 0), c = S.customers.find(q => !ROOM.walkers.some(w => w.c.id === q.id)); if (!SHOW.length || !c) return;
  const x = SHOW.slice().sort((a, b) => b.created - a.created)[0], dear = x.cat !== 'lux' && unitLocal(x) > mktOf(x.cat || 'other') * 3;
  const lines = [{ x, q: 1 }], P = dear ? { why: 'price', x } : { x, cat: x.cat || 'other', lines, B: cpuBudget(c, today()), sum: () => unitLocal(x) };
  const w = { c, k: ROOM.n++, t0: performance.now(), dur: 14000, want: catEmoji(x.cat), live: { P, st: 'in', pid: x.id, no: dear ? LOST_E.price : '', gd: 1 } };
  if (dear) w.live.lost = { why: 'price', item: x.name, cat: x.cat };
  ROOM.walkers.push(w); S.liveNx = Date.now() + 30000; doorOpen(true); liveStart();
}

/* ---------- what to say and where to point, now: { k: the words, el: the button, o: numbers and names, dim, next, stop } ---------- */
const gdBack = () => ({ k: 'gdBack', act: 'gdShop', b: 'goShop' });
function gdMenu(sel, side, k) {                  // a button that sits under the shop upright, and in the ☰ menu sideways
  if (S.full) return S.fmenu ? { k, el: gdVis('#fmenu ' + side) } : { k: 'gdMenu', el: gdVis('#fullbar .fmb') };
  return { k, el: gdVis(sel) };
}
const GDV = {
  hi: p => ({ k: isTod(p) ? 'gdHiT' : 'gdHi', o: { n: p.name }, act: 'gdGo', b: 'gdGo', mid: true, dim: true }),
  stock(p) {
    if (S.products.length) return gdNext(p, 'stock');
    if (S.view === 'item') {
      const n = $('#i_name'), pr = $('#i_price'), lb = gdVis('.libtwo .a'); if (n && !n.value.trim() && lb) return { k: 'gdLib', el: lb };      // v47: the easy way first
      if (n && !n.value.trim()) return { k: 'gdName', el: n };
      if (pr && !(parseNum(pr.value) > 0)) return { k: 'gdPrice', el: pr }; return { k: 'gdSave', el: gdVis('[data-act=saveItem]') };
    }
    if (S.view === 'lib') return { k: 'gdLib2', el: gdVis('#libg .libt') };
    if (S.view !== 'shop') return gdBack();
    if (S.full) return S.fdraw ? { k: 'gdAdd', el: gdVis('.fdadd'), dim: true } : { k: 'gdDraw', el: gdVis('.fdt'), dim: true };
    return { k: 'gdAdd', el: gdVis('.tabbar .fab'), dim: true };
  },
  sell(p) {
    if (p.gd.n0 == null) p.gd.n0 = gdSold(p);
    if (gdSold(p) > p.gd.n0 && !$('#ov .co')) return gdNext(p, 'sell');
    if ($('#ov .co')) { const el = coHintEl(), a = el && el.dataset.act, s = S.co ? S.co.step : 'bye'; return { k: 'gdCo_' + (a === 'coRow' ? 'bad' : a === 'coCoin' || a === 'coUndo' ? 'coin' : s), el }; }      // v48: the checkout
    if (S.view !== 'shop') return gdBack();
    if (p.open === false) return { k: 'gdOpen', el: gdVis('[data-act=toggleOpen]') };
    if (!onShow().some(x => x.qty > 0)) return { k: 'gdNoStock', act: 'gdSkip1', b: 'next' };
    if (liveOn(p)) {
      const ws = liveWalkers(), b = gdVis('#lserve.on'), x = S.products.find(q => q.cat !== 'lux' && unitLocal(q) > mktOf(q.cat || 'other') * 3);
      if (ws.some(w => w.live.st === 'wait') && b) return { k: 'gdServe', el: b };
      if (x && onShow().filter(q => q.qty > 0).every(q => q.cat !== 'lux' && unitLocal(q) > mktOf(q.cat || 'other') * 3)) { gdGuest(p); return { k: 'gdDear', o: { i: x.name } }; }
      gdGuest(p); return { k: 'gdComing', act: Date.now() - GD.at > 40000 ? 'gdSkip1' : '', b: 'next' };
    }
    return { k: Date.now() - GD.at > 9000 || !G3D ? 'gdLater' : 'gdComing', act: 'gdSkip1', b: 'next' };      // the simple drawing: customers send orders
  },
  decor(p) {
    if (S.view === 'arrange') {
      p.gd.seen = 1; const g = gdPresent(p), tile = g !== '-' && gdVis('.arbox .tcard[data-id="' + g + '"]:not(.buy)');
      return tile ? { k: 'gdPut', el: tile } : { k: 'gdDone', el: gdVis('[data-act=edDone]') };
    }
    if (p.gd.seen && S.view === 'shop') return gdNext(p, 'decor');
    if (S.view !== 'shop') return gdBack();
    if (ROOM.edit) return { k: 'gdDone', el: gdVis('[data-act=roomEditDone]') };
    gdPresent(p);
    if ($('#ov')) { const e = gdVis('#ov [data-act=roomEdit]'); return e ? { k: 'gdMove', el: e } : { hide: true }; }
    return gdMenu('.quick[data-act=decor]', '[data-v=decor]', 'gdDecor');
  },
  goals(p) {
    if (S.view === 'goals') return { k: 'gdGoals2', act: 'gdSkip1', b: 'next' };
    if (S.view !== 'shop') return gdBack();
    return S.full && !S.fmenu ? { k: 'gdGoals', el: gdVis('#fullbar .flv') } : gdMenu('.tabbar [data-act=goals]', '[data-v=goals]', 'gdGoals');
  },
  /* the little one's own steps */
  serve(p) {
    if (p.gd.n0 == null) p.gd.n0 = todCount(p, 'served');
    if (todCount(p, 'served') > p.gd.n0) return gdNext(p, 'serve');
    if (S.view !== 'shop') return { hide: true };
    if (!(window.ROOM3D && ROOM3D.on)) return Date.now() - GD.at > 15000 ? gdNext(p, 'serve') : { hide: true };   // the simple drawing has no toys to give
    const w = ROOM.walkers.find(q => q.tod);
    if (!w) { S.todNextW = 0; spawnWalker(); ROOM.walkers.forEach(q => { q.k -= q.k % 2; }); return { k: 'gdComeT' }; }
    if (S.todServe) return { k: 'gdPayT', el: gdVis('#tserve') };
    if (w.tod.st === 'shelf') { const x = todShown().filter(q => q.fig % LIB_TOD.length === w.tod.f).map(q => gdVis('.rprod[data-id="' + q.id + '"]')).filter(e => e && gdFree(e))[0]; return { k: 'gdToyT', el: x || null }; }
    return { k: w.tod.st === 'got' ? 'gdWalkT' : w.tod.st === 'fetch' ? 'gdBringT' : 'gdComeT' };
  },
  dress(p) {
    if (p.gd.n0 == null) p.gd.n0 = todCount(p, 'dressed');
    if (todCount(p, 'dressed') > p.gd.n0) return $('#ov') ? { hide: true } : gdNext(p, 'dress');
    if (!window.PEOPLE || PEOPLE.ok === false) return gdNext(p, 'dress');
    if (S.td && $('#ov')) return { k: 'gdDress2T', el: gdVis('#ov [data-act=todDone]') };
    return S.view === 'shop' ? { k: 'gdDressT', el: gdVis('.tbtn[data-act=todDress]') } : { hide: true };
  },
  store(p) {
    if ($('#ov .todbox[data-k=todstore]')) { p.gd.seen = 1; return { k: 'gdStore2T', el: Date.now() - GD.at > 8000 ? gdVis('#ov .tclose') : null }; }
    if (p.gd.seen && !$('#ov')) return gdNext(p, 'store');
    return S.view === 'shop' ? { k: 'gdStoreT', el: gdVis('.tbtn[data-act=todStore]') } : { hide: true };
  },
  end: p => ({ k: isTod(p) ? 'gdEndT' : 'gdEnd', o: { n: p.name }, act: 'gdEnd', b: 'gdEndB', mid: true })
};
const gdFree = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 90 || y < 60 || x > innerWidth - 20 || y > innerHeight - 20) return false; const q = document.elementFromPoint(x, y); return !!q && (q === el || el.contains(q)); };

/* ---------- drawing: the mascot's bubble, the light around the button, the hand ---------- */
function gdTick() {
  const p = S.cur;
  if (!gdOn(p)) { gdHalt(); return; }
  if (document.hidden) return;
  const tod = isTod(p), step = gdSteps(p).includes(p.gd.s) ? p.gd.s : 'hi', game = !$('#turnph') && !$('#bye') && !$('#fbell.on') && !document.body.classList.contains('street') && !document.body.classList.contains('ptsh') && !document.body.classList.contains('pnon');
  let V = game ? GDV[step](p) : { hide: true };
  if (!gdOn(p)) { gdHalt(); return; }
  if (!V) V = p.gd.s !== step ? GDV[p.gd.s](p) || { hide: true } : { hide: true };
  if (!V.hide && $('#ov') && !(V.el && $('#ov').contains(V.el)) && !(tod && $('#ov .todbox,#ov .todalb'))) V = { hide: true };       // a question or a card is open: the mascot waits
  let b = $('#gdb'), r = $('#gdr'), h = $('#gdh');
  if (!b) { b = document.createElement('div'); b.id = 'gdb'; b.setAttribute('role', 'status'); document.body.appendChild(b); r = document.createElement('div'); r.id = 'gdr'; document.body.appendChild(r); h = document.createElement('i'); h.id = 'gdh'; h.textContent = '👆'; document.body.appendChild(h); }
  document.body.classList.add('gding'); b.classList.toggle('tod', tod);
  b.hidden = !!V.hide; if (V.hide) { r.hidden = h.hidden = true; GD.k = ''; return; }
  const L = gdSteps(p), i = L.indexOf(p.gd.s), txt = t(V.k, V.o), sig = [p.gd.s, V.k, txt, V.act || '', S.lang].join('|');
  if (sig !== GD.sig) {
    GD.sig = sig;
    b.innerHTML = '<span class="gdm">' + mas(p.mascot, tod ? 74 : 58) + '</span><div class="gdt"><p>' + esc(txt) + '</p>' +
      (V.act ? '<button class="btn sm gold gdgo" data-act="' + V.act + '">' + t(V.b) + '</button>' : '') +
      '<div class="gdf"><span class="gdd">' + L.map((_, j) => '<i class="' + (j < i ? 'ok' : j === i ? 'on' : '') + '"></i>').join('') + '</span>' +
      (p.gd.s === 'end' ? '' : tod ? '' : '<button class="gdx" data-act="gdQuit">' + t('gdSkip') + '</button>') + (tod ? '' : '<button class="gdx gds" data-act="gdSayB" aria-label="' + t('gdSay') + '">🔊</button>') + '</div></div>';
    if (V.k !== GD.k && (tod || p.lvl === 'starter')) setTimeout(() => todVoice(txt, S.lang), 250);          // the youngest hear it
    GD.k = V.k;
  }
  gdPlace(b, r, h, V, tod);
}
function gdPlace(b, r, h, V, tod) {
  let el = V.el; const W = innerWidth, H = innerHeight;
  if (el && GD.el !== el) { GD.el = el; const q = el.getBoundingClientRect(); if (q.top < 60 || q.bottom > H - 20) { try { el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); } catch (e) { /* old browser */ } } }
  if (!el) GD.el = null;
  r.hidden = h.hidden = !el; r.classList.toggle('dim', !!V.dim && !!el); b.classList.toggle('mid', !!V.mid); b.classList.toggle('shade', !!V.mid && !!V.dim);
  const bw = b.offsetWidth, bh = b.offsetHeight, m = 10;
  let x = (W - bw) / 2, y = H - bh - (S.view === 'shop' && !S.full ? 92 : 14);
  if (V.mid) y = (H - bh) / 2;
  else if (el) {
    const q = el.getBoundingClientRect(), x0 = q.left - 6, y0 = q.top - 6, w = q.width + 12, hh = q.height + 12;
    r.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + w + 'px;height:' + hh + 'px;border-radius:' + (Math.abs(q.width - q.height) < 6 && getComputedStyle(el).borderRadius.includes('50%') ? '50%' : '16px');
    const under = y0 + hh + 40 < H;                                             // the hand under the button, or above it at the bottom of the screen
    h.style.cssText = 'left:' + Math.max(4, Math.min(W - 40, q.left + q.width / 2 - 14)) + 'px;top:' + (under ? y0 + hh - 8 : y0 - 34) + 'px'; h.classList.toggle('dn', !under);
    const cx = Math.max(m, Math.min(W - bw - m, q.left + q.width / 2 - bw / 2)), cy = Math.max(m, Math.min(H - bh - m, q.top + q.height / 2 - bh / 2));
    const T = [[cx, y0 - bh - (under ? 12 : 42)], [cx, y0 + hh + (under ? 42 : 12)], [x0 - bw - 14, cy], [x0 + w + 14, cy]].filter(([a, c]) => a >= 4 && c >= 4 && a + bw <= W - 4 && c + bh <= H - 4);
    if (S.view === 'item') T.reverse();
    if (T.length) [x, y] = T[0]; else { x = cx; y = q.top + q.height / 2 > H / 2 ? m : H - bh - m; }
  } else if (S.full || S.lgFull || S.view === 'arrange') { x = (W - bw) / 2; y = H > W ? H - bh - 100 : 62; }
  const co = V.k.startsWith('gdCo_') && $('#ov .cosay');                          // the checkout: over the customer's words, never over the things and the bill
  if (co) { const q = co.getBoundingClientRect(), s = $('#ov .sheet').getBoundingClientRect(); x = Math.max(4, Math.min(W - bw - 4, q.left)); y = s.top - bh - 6 >= 4 ? s.top - bh - 6 : Math.max(4, q.bottom - bh); }
  b.style.left = Math.round(x) + 'px'; b.style.top = Math.round(y) + 'px';
}

/* ---------- taps ---------- */
Object.assign(ACT, {
  gdGo() { gdNext(S.cur, 'hi'); gdTick(); },
  gdSkip1() { const p = S.cur; if (gdOn(p)) { gdNext(p, p.gd.s); if (S.view === 'goals') ACT.toShop(); gdTick(); } },
  gdShop() { if (S.view === 'item') ACT.cancelItem(); else ACT.toShop(); gdTick(); },
  gdSayB() { todVoice(t(GD.k, { n: S.cur && S.cur.name, i: '' }), S.lang); },
  async gdQuit() { const p = S.cur; if (!gdOn(p)) return; p.gd.end = Date.now(); p.gd.skip = 1; gdHalt(); await saveP(); toast(t('gdLaterT'), '🧭'); },
  async gdEnd() { const p = S.cur; if (!gdOn(p)) return; p.gd.end = Date.now(); gdHalt(); sfx.coin(); await saveP(); },
  async gdAgain(d) {                               // look at the tour again (the player's settings, or the parents' page)
    const id = (d && d.id) || (S.cur && S.cur.id); closeSheet(); if (!S.cur || S.cur.id !== id) await openProfile(id); else setView('shop');
    const p = S.cur; if (!p) return; p.gd = { s: 'hi', again: 1 }; await saveP(); gdRun();
  }
});

/* a new player starts the tour; a player who closed the app in the middle goes on with it */
const _gdSave = ACT.saveProfile;
ACT.saveProfile = async function () {
  const isNew = S.draft && !S.draft.id, r = await _gdSave.apply(ACT, arguments);
  if (isNew && S.cur && S.view === 'shop' && !S.cur.gd && !gdOff()) await gdStart(S.cur);
  return r;
};
const _gdOpen = openProfile;
openProfile = async function () { gdHalt(); const r = await _gdOpen.apply(this, arguments); if (gdOn(S.cur)) gdRun(); return r; };
const _gdForm = VIEWS.pform;                        // the settings of a player: a button to see the tour again
VIEWS.pform = function () {
  const h = _gdForm.apply(this, arguments), id = S.draft && S.draft.id; if (!id || S.back !== 'shop') return h;
  return h.replace(/(<button class="btn big" data-act="saveProfile">)/, '<button class="btn ghost big" data-act="gdAgain" data-id="' + id + '">🧭 ' + t('gdAgain') + '</button>$1');
};
