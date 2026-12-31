'use strict';
/* MyShop v43: the glass front of the shop, the look from the street, the lounge's glass walls with curtains and blinds, and the graphics setting.
   front3d.js draws them; this file keeps the choices (p.room.front, p.lg.dec.win) and the buttons. */
const FR_FRAMES = ['#2F3E46', '#F5F5F4', '#7A4A2A', '#0F9D8A', '#B45309'], FR_SIGNS = ['#0F9D8A', '#E63946', '#4F46E5', '#F59E0B', '#EC4899', '#334155'];
const FR_MAX = 6, FR_PULL = 1.4;                   // places in the window; what stands there is picked a bit more often
const CUR_K = [['curtain', 12], ['roller', 8], ['slats', 10]], CUR_PATS = ['', 'stripe', 'dots', 'star', 'zel'], CUR_COLS = ['#C1121F', '#2546C9', '#0F9D8A', '#F59E0B', '#EC4899', '#7C3AED', '#F1EEE8', '#7A4A2A'];
function frontOf(p) {                              // on by default for grown-ups; little ones choose it with the 🎨
  const r = p.room || (p.room = {}); if (!isObj(r.front)) r.front = {}; const f = r.front;
  if (typeof f.on !== 'boolean') f.on = !isTod(p); if (!FR_FRAMES.includes(f.fr)) f.fr = FR_FRAMES[0]; if (typeof f.sg !== 'string') f.sg = ''; if (typeof f.aw !== 'boolean') f.aw = true;
  if (f.dsp != null && !Array.isArray(f.dsp)) f.dsp = null; return f;
}
function winOf(p) {
  const d = p.lg && isObj(p.lg.dec) ? p.lg.dec : {}; if (!isObj(d.win)) d.win = {}; const w = d.win;
  if (typeof w.on !== 'boolean') w.on = !isTod(p); if (!FR_FRAMES.includes(w.fr)) w.fr = '#7A4A2A'; if (!CUR_K.some(q => q[0] === w.k)) w.k = ''; if (!CUR_COLS.includes(w.c)) w.c = CUR_COLS[0]; if (!CUR_PATS.includes(w.pat)) w.pat = ''; if (typeof w.open !== 'boolean') w.open = true; if (!Array.isArray(w.own)) w.own = []; return w;
}
/* what stands in the shop window: the kid's own choice, or the six dearest things on the shelves */
function frontGoods(p) {
  const F = frontOf(p), L = S.products.filter(x => x.qty > 0 && displayed(x));
  if (F.dsp) return F.dsp.map(id => L.find(x => x.id === id)).filter(Boolean).slice(0, FR_MAX);
  return L.slice().sort((a, b) => b.price - a.price || (a.id < b.id ? -1 : 1)).slice(0, FR_MAX);
}
const frontPull = x => { const p = S.cur; if (!p || !feat(p, 'room')) return 1; const F = frontOf(p); return F.on && F.dsp && F.dsp.includes(x.id) ? FR_PULL : 1; };
const frontCan = p => !!p && feat(p, 'room') && !!(window.ROOM3D && ROOM3D.on && ROOM3D.street) && !isTod(p);

/* ---------- the look from the street ---------- */
const FR_TABS = [['win', '🧸'], ['sign', '🪧'], ['aw', '⛱️'], ['glass', '🪟']];
const frSw = (act, cols, cur, auto) => (auto ? '<button class="stauto' + (cur ? '' : ' sel') + '" data-act="' + act + '" data-v="">' + t('auto') + '</button>' : '') + cols.map(c => '<button class="stsw' + (cur === c ? ' sel' : '') + '" style="background:' + c + '" data-act="' + act + '" data-v="' + c + '" aria-label="' + c + '"></button>').join('');
function streetHtml(p) {
  const F = frontOf(p), k = S.street.tab, G = frontGoods(p).map(x => x.id);
  const body = k === 'win' ? '<button class="stauto' + (F.dsp ? '' : ' sel') + '" data-act="frAuto">✨ ' + t('auto') + '</button>' + S.products.filter(x => x.qty > 0 && displayed(x)).map(x => '<button class="stgood' + (G.includes(x.id) ? ' sel' : '') + '" data-act="frGood" data-id="' + x.id + '" aria-pressed="' + G.includes(x.id) + '"><span class="thumb">' + imgOrPh(x, 18) + '</span><small>' + esc(x.name) + '</small></button>').join('')
    : k === 'sign' ? frSw('frSign', FR_SIGNS, F.sg, true)
    : k === 'aw' ? '<button class="stauto' + (F.aw ? '' : ' sel') + '" data-act="frAw" data-v="off">🚫 ' + t('none') + '</button><button class="stauto' + (F.aw && !p.awn ? ' sel' : '') + '" data-act="frAw" data-v="">' + t('auto') + '</button>' + frSw('frAw', FR_SIGNS, F.aw ? p.awn : '-')
    : frSw('frFrame', FR_FRAMES, F.fr) + '<button class="stauto" data-act="frGlass" data-v="0">🧱 ' + t('frWall') + '</button>';
  return '<div class="sthd"><b>👀 ' + t('frStreet') + '</b><small>' + t(k === 'win' ? 'frWinH' : 'frStreetH') + '</small></div><button class="stx" data-act="streetOff" aria-label="' + t('frBack') + '">🏪</button>' +
    '<div class="stbar"><div class="sttabs">' + FR_TABS.map(([v, e]) => '<button class="' + (v === k ? 'sel' : '') + '" data-act="frTab" data-v="' + v + '">' + e + ' <span>' + t('frT_' + v) + '</span></button>').join('') + '</div><div class="stbody">' + body + '</div></div>';
}
function streetDraw() {
  let c = $('#stview'); const on = !!S.street && S.view === 'shop' && frontCan(S.cur) && frontOf(S.cur).on;
  if (!on) { if (S.street) { S.street = null; if (window.ROOM3D && ROOM3D.on && ROOM3D.street) ROOM3D.street(false); } document.body.classList.remove('street'); if (c) c.remove(); frPill(); return; }
  document.body.classList.add('street'); if (!c) { c = document.createElement('div'); c.id = 'stview'; document.body.appendChild(c); }
  const b = c.querySelector('.stbody'), sc = b ? b.scrollLeft : 0, tab = c.dataset.tab; c.innerHTML = streetHtml(S.cur); c.dataset.tab = S.street.tab; if (tab === S.street.tab) c.querySelector('.stbody').scrollLeft = sc;
  if (!ROOM3D.streetState().on) ROOM3D.street(true); frPill();
}
/* ---------- v53: the lounge from its balcony (the river) and from the street ---------- */
const RV_TABS = [['river', '🌊'], ['road', '👀']], rvCan = () => { const p = S.cur; return !!p && S.view === 'lounge' && !S.lgArr && !!(p.lg && p.lg.own) && !!(window.ROOM3D && ROOM3D.on && ROOM3D.lgView); };
function riverDraw() {
  let b = $('#rvpill'), c = $('#rvview'); const can = rvCan(), on = can && !!S.river;
  if (!on && S.river) { S.river = null; if (window.ROOM3D && ROOM3D.lgView) ROOM3D.lgView(''); }
  if (c && !on) { c.remove(); document.body.classList.remove('street'); }
  if (!can || on) { if (b) b.remove(); } else if (!b) { b = document.createElement('button'); b.id = 'rvpill'; b.dataset.act = 'river'; b.dataset.v = 'river'; b.innerHTML = '🌊 <span>' + t('rvT') + '</span>'; b.setAttribute('aria-label', t('rvT')); document.body.appendChild(b); }
  if (!on) return;
  document.body.classList.add('street'); if (!c) { c = document.createElement('div'); c.id = 'rvview'; document.body.appendChild(c); }
  const k = S.river.k; c.innerHTML = '<div class="sthd"><b>' + (k === 'river' ? '🌊 ' + t('rvT') : '👀 ' + t('frStreet')) + '</b><small>' + t(k === 'river' ? 'rvH' : 'rvRoadH') + '</small></div><button class="stx" data-act="riverOff" aria-label="' + t('rvBack') + '">🍽️</button>' +
    '<div class="stbar rvbar"><div class="sttabs">' + RV_TABS.map(([v, e]) => '<button class="' + (v === k ? 'sel' : '') + '" data-act="river" data-v="' + v + '" aria-pressed="' + (v === k) + '">' + e + ' <span>' + t(v === 'river' ? 'rvT' : 'frStreet') + '</span></button>').join('') + '</div></div>';
  if (ROOM3D.lgViewState().k !== k) ROOM3D.lgView(k);
}
/* the round-ended button at the bottom left: from the street (shop), curtains open or closed (lounge) */
function frPill() {
  let b = $('#frpill'); const p = S.cur, shop = !!p && S.view === 'shop' && S.full && !S.street && frontCan(p) && frontOf(p).on, lg = !!p && S.view === 'lounge' && !S.lgArr && p.lg && p.lg.own && !isTod(p) && winOf(p).on && !!winOf(p).k && document.body.classList.contains('lgfull');
  if (!shop && !lg) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'frpill'; document.body.appendChild(b); }
  const w = lg ? winOf(p) : null; b.dataset.act = shop ? 'street' : 'curtOpen'; b.innerHTML = shop ? '👀 <span>' + t('frStreet') + '</span>' : '🪟 <span>' + t(w.open ? 'curClose' : 'curOpen') + '</span>'; b.setAttribute('aria-label', b.textContent.trim());
}
const _frRender = render; render = function () { const r = _frRender.apply(this, arguments); streetDraw(); riverDraw(); return r; };
const _frBack = handleBack; handleBack = function () { if (S.street && !$('#ov')) { ACT.streetOff(); return; } if (S.river && !$('#ov')) { ACT.riverOff(); return; } return _frBack.apply(this, arguments); };

/* ---------- the Decor sheets ---------- */
const frSwatch = c => '<button class="' + c.cl + '" style="background:' + c.c + '" data-act="' + c.a + '" data-v="' + c.c + '" aria-label="' + c.c + '"></button>';
function frontRow(p) {
  if (isTod(p)) return ''; const F = frontOf(p);
  return '<h3 class="sech">🪟 ' + t('frT') + '</h3><div class="chips wrap"><button class="chip' + (F.on ? ' sel' : '') + '" data-act="frGlass" data-v="1">🪟 ' + t('frGlass') + '</button><button class="chip' + (F.on ? '' : ' sel') + '" data-act="frGlass" data-v="0">🧱 ' + t('frWall') + '</button></div>' + (F.on ? '<button class="btn ghost avkb" data-act="street">👀 ' + t('frStreet') + '</button>' : '');
}
const _frRoom = roomDecorHtml; roomDecorHtml = function (p) { return frontRow(p) + _frRoom(p); };
const CUR_PIC = { curtain: '<rect x="4" y="4" width="32" height="2" rx="1" fill="#C9A227"/><path d="M5 6h9q-1 9-4 18H5zM35 6h-9q1 9 4 18h5z" fill="COL"/>', roller: '<rect x="5" y="4" width="30" height="3" rx="1.5" fill="#CBD5E1"/><rect x="6" y="7" width="28" height="10" fill="COL"/>', slats: '<path d="M6 6h28M6 9.5h28M6 13h28M6 16.500h28M6 20h28" stroke="COL" stroke-width="2"/>' };
const curPic = (k, c) => '<svg viewBox="0 0 40 28" class="rsw"><rect width="40" height="28" rx="6" fill="#BDE6FF"/>' + (CUR_PIC[k] || '').replace(/COL/g, c) + '</svg>';
const CUR_BG = (pat, c) => ({ stripe: 'repeating-linear-gradient(90deg,' + c + ' 0 6px,#fff 6px 10px)', dots: 'radial-gradient(#fff 2.5px,transparent 3px) 0 0/10px 10px,' + c, star: 'radial-gradient(#FFE08A 2px,transparent 4px) 0 0/13px 13px,' + c, zel: 'repeating-conic-gradient(' + c + ' 0 25%,#fff 0 50%) 0 0/12px 12px' }[pat] || c);
function winHtml(p) {
  const w = winOf(p);
  return '<div id="lgwins"><h3 class="sech">🪟 ' + t('winT') + '</h3><div class="chips wrap"><button class="chip' + (w.on ? ' sel' : '') + '" data-act="winPick" data-k="on" data-v="1">🪟 ' + t('frGlass') + '</button><button class="chip' + (w.on ? '' : ' sel') + '" data-act="winPick" data-k="on" data-v="0">🧱 ' + t('frWall') + '</button></div>' +
    (!w.on ? '' : '<div class="muted small" style="margin-top:10px">' + t('frT_glass') + '</div><div class="swr">' + FR_FRAMES.map(c => '<button class="' + (w.fr === c ? 'sel' : '') + '" style="background:' + c + '" data-act="winPick" data-k="fr" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
      '<div class="rcards" style="margin-top:8px"><button class="rcard' + (w.k ? '' : ' sel') + '" data-act="winPick" data-k="k" data-v="">' + curPic('', '') + '<b>' + t('none') + '</b><small>' + (w.k ? t('equip') : '✓') + '</small></button>' +
      CUR_K.map(([k, usd]) => '<button class="rcard' + (w.k === k ? ' sel' : '') + '" data-act="winPick" data-k="k" data-v="' + k + '">' + curPic(k, w.c === '#F1EEE8' ? '#C9C2B4' : w.c) + '<b>' + t('cur_' + k) + '</b><small>' + (w.k === k ? '✓' : w.own.includes(k) ? t('equip') : money(lp(usd))) + '</small></button>').join('') + '</div>' +
      (!w.k ? '' : '<div class="muted small" style="margin-top:10px">' + t('curCol') + '</div><div class="swr">' + CUR_COLS.map(c => '<button class="' + (w.c === c ? 'sel' : '') + '" style="background:' + c + '" data-act="winPick" data-k="c" data-v="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' +
        (w.k === 'slats' ? '' : '<div class="swr curpat">' + CUR_PATS.map(q => '<button class="' + (w.pat === q ? 'sel' : '') + '" style="background:' + CUR_BG(q, w.c) + '" data-act="winPick" data-k="pat" data-v="' + q + '" aria-label="' + t('curPat_' + (q || 'plain')) + '"></button>').join('') + '</div>') +
        '<div class="chips wrap"><button class="chip' + (w.open ? ' sel' : '') + '" data-act="winPick" data-k="open" data-v="1">' + t('curOpenC') + '</button><button class="chip' + (w.open ? '' : ' sel') + '" data-act="winPick" data-k="open" data-v="0">' + t('curCloseC') + '</button></div>')) + '</div>';
}

/* v46.1: the terrace: a hedge in planters or glass screens, free to change */
const TER_PIC = { hedge: '<rect x="3" y="19" width="34" height="6" rx="1.5" fill="#8A5527"/><rect x="4" y="10" width="32" height="10" rx="4" fill="#3E9E53"/><circle cx="9" cy="10" r="4" fill="#4CB55C"/><circle cx="17" cy="9.5" r="4" fill="#3E9E53"/><circle cx="25" cy="10" r="4" fill="#4CB55C"/><circle cx="32" cy="10" r="3.5" fill="#3E9E53"/><circle cx="13" cy="14" r="1.5" fill="#FFD166"/><circle cx="27" cy="14" r="1.5" fill="#F4A3B5"/>',
  glass: '<rect x="4" y="6" width="32" height="13" fill="#E3F6FF"/><path d="M4 6v19M14.7 6v19M25.3 6v19M36 6v19M4 6h32" stroke="#A9744A" stroke-width="2" fill="none"/><rect x="3" y="18" width="34" height="7" rx="1.5" fill="#8A5527"/>' };
const terPic = k => '<svg viewBox="0 0 40 28" class="rsw"><rect width="40" height="28" rx="6" fill="#BDE6FF"/>' + TER_PIC[k] + '</svg>';
function terHtml(p) {
  if (!p.lg || !p.lg.terr) return ''; const d = lgDec(p);
  return '<h3 class="sech" id="lgters">⛱️ ' + t('lgTerrT') + '</h3><div class="rcards">' + LG_TER.map(k => '<button class="rcard' + (d.ter === k ? ' sel' : '') + '" data-act="terPick" data-v="' + k + '" aria-pressed="' + (d.ter === k) + '">' + terPic(k) + '<b>' + t('ter_' + k) + '</b><small>' + (d.ter === k ? '✓' : t('equip')) + '</small></button>').join('') + '</div>';
}

/* ---------- graphics: kept on this device ---------- */
const GFX_E = { auto: '✨', real: '📷', full: '🌟', light: '🍃' };
function gfxHtml() {
  return '<h2>🖥️ ' + t('gfxT') + '</h2><p class="muted small">' + t('gfxH') + '</p><div class="gfxl">' + R3D_LOOKS.map(k => '<button class="gfxb' + (r3dPref() === k ? ' sel' : '') + '" data-act="gfxPick" data-v="' + k + '"><i>' + GFX_E[k] + '</i><span><b>' + t('look_' + k) + '</b><small>' + t('gfx_' + k) + '</small></span>' + (r3dPref() === k ? '✓' : '') + '</button>').join('') + '</div>' +
    (r3dPref() === 'auto' && window.ROOM3D && ROOM3D.on ? '<p class="muted small">' + t('gfxNow', { x: t(ROOM3D.light ? 'look_light' : ROOM3D.real ? 'look_real' : 'look_full') }) + '</p>' : '') + '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>';
}

Object.assign(ACT, {
  street() { const p = S.cur; if (!p) return; if (!frontCan(p)) { toast(t('frNo3d'), '🪟'); return; } if (!frontOf(p).on) return; closeSheet(); S.fmenu = false; S.fdraw = false; S.street = { tab: 'win' }; sfx.whoosh(); if (S.view !== 'shop') ACT.toShop(); render(); },
  streetOff() { S.street = null; if (window.ROOM3D && ROOM3D.street) ROOM3D.street(false); sfx.whoosh(); render(); },
  river(d) { if (!rvCan()) return; S.lgDraw = false; S.river = { k: d.v === 'road' ? 'road' : 'river' }; sfx.whoosh(); render(); },
  riverOff() { S.river = null; if (window.ROOM3D && ROOM3D.lgView) ROOM3D.lgView(''); sfx.whoosh(); render(); },
  frTab(d) { if (!S.street) return; S.street.tab = d.v; sfx.tick(); streetDraw(); },
  async frGood(d) {
    const p = S.cur, F = frontOf(p); let L = (F.dsp || frontGoods(p).map(x => x.id)).filter(id => S.products.some(x => x.id === id && x.qty > 0 && displayed(x)));
    if (L.includes(d.id)) L = L.filter(id => id !== d.id); else { if (L.length >= FR_MAX) { sfx.err(); toast(t('frFull', { n: FR_MAX }), '🧸'); return; } L = L.concat(d.id); }
    F.dsp = L; sfx.pop(); await frSave();
  },
  async frAuto() { frontOf(S.cur).dsp = null; sfx.star(); await frSave(); },
  async frSign(d) { frontOf(S.cur).sg = d.v || ''; sfx.pop(); await frSave(); },
  async frAw(d) { const p = S.cur, F = frontOf(p); F.aw = d.v !== 'off'; if (F.aw) p.awn = d.v || ''; sfx.pop(); await saveP(); render(); },
  async frFrame(d) { frontOf(S.cur).fr = d.v; sfx.pop(); await frSave(); },
  async frGlass(d) { const p = S.cur, was = !!$('#ov'); frontOf(p).on = d.v === '1'; sfx.star(); await saveP(); render(); if (was) sheet(decorHtml()); else if (d.v !== '1') toast(t('frWallOn'), '🧱'); },
  async winPick(d) {
    const p = S.cur, w = winOf(p), v = d.v;
    if (d.k === 'on') w.on = v === '1'; else if (d.k === 'fr') w.fr = v; else if (d.k === 'c') w.c = v; else if (d.k === 'pat') w.pat = v; else if (d.k === 'open') w.open = v === '1';
    else if (d.k === 'k') { const q = CUR_K.find(x => x[0] === v); if (q && !w.own.includes(v)) { const c = lp(q[1]); if (p.cash < c) { sfx.err(); toast(t('notEnough'), '⚠️'); return; } pay(p, c, 'decor'); w.own.push(v); sfx.cha(); } w.k = v; }
    sfx.pop(); await saveP(); render(); sheet(lgDecorHtml(p));
  },
  async terPick(d) { const p = S.cur; if (!LG_TER.includes(d.v)) return; lgDec(p).ter = d.v; sfx.pop(); await saveP(); render(); sheet(lgDecorHtml(p)); },
  async curtOpen() { const w = winOf(S.cur); w.open = !w.open; sfx.whoosh(); await saveP(); render(); },
  gfxSheet() { sheet(gfxHtml()); },
  gfxPick(d) { S.arQuiet = true; try { ACT.lookPick(d); } finally { S.arQuiet = false; } sheet(gfxHtml()); }
});
const frSave = async () => { await saveP(); if (window.ROOM3D && ROOM3D.on && S.street) ROOM3D.street(true); streetDraw(); };
