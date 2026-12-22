'use strict';
/* MyShop v46: how the game feels: a big moment for a new level or medal, a small buzz of the phone, a quiet shop tune, soft page changes.
   Each part has its own switch, kept on this device. */
const feelGet = k => { try { return localStorage.getItem('myshop.' + k) !== '0'; } catch (e) { return true; } };
const feelPut = (k, on) => { try { localStorage.setItem('myshop.' + k, on ? '1' : '0'); } catch (e) { /* private mode */ } };
const FEEL = { vib: feelGet('vib'), mus: feelGet('shmus') };
const calm = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);

/* ---------- a small buzz (phones that can) ---------- */
function buzz(ms) { if (!FEEL.vib || !navigator.vibrate) return; try { navigator.vibrate(ms); } catch (e) { /* not allowed */ } }
[['cha', 25], ['star', 15], ['coin', 10], ['up', [20, 40, 30]], ['err', [30, 40, 30]]].forEach(([k, ms]) => { const f = sfx[k]; sfx[k] = function () { buzz(ms); return f.apply(sfx, arguments); }; });

/* ---------- a big moment: shown on top of the game for two seconds; taps go through it ---------- */
const CEL = { q: [], el: null, t: 0 };
const celHold = () => !!($('#ans') || $('#turnph') || S.fmenu || ($('#pinpad') && $('#ov')) || $('#gdb') || S.piano || S.ptShow);           // never over a question, the tour, the piano or the party
function celebrate(o) {                                 // { e, title, sub }
  if (window.__noCeleb) return false;
  CEL.q.push(Object.assign({ ts: Date.now() }, o)); while (CEL.q.length > 4) CEL.q.shift();
  if (!CEL.t && !CEL.el) CEL.t = setTimeout(celNext, 60); return true;
}
function celNext() {
  CEL.t = 0; CEL.q = CEL.q.filter(x => Date.now() - x.ts < 60000); if (!CEL.q.length) return;
  if (celHold()) { CEL.t = setTimeout(celNext, 700); return; }
  const o = CEL.q.shift(), el = CEL.el = document.createElement('div'); el.className = 'cel'; el.setAttribute('role', 'status');
  const C = ['#FFC83D', '#FF5A79', '#3DDC84', '#4D9BFF', '#B779FF'];
  el.innerHTML = (calm() ? '' : Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283, r = 90 + (i * 53) % 90; return '<i class="cp" style="--x:' + Math.round(Math.cos(a) * r * 1.3) + 'px;--y:' + Math.round(Math.sin(a) * r - 40) + 'px;--r:' + (i * 97 % 540 - 270) + 'deg;--c:' + C[i % 5] + ';--d:' + (i % 5) * 30 + 'ms"></i>'; }).join('')) +
    '<div class="celb"><i>' + o.e + '</i><b>' + esc(o.title) + '</b>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</div>';
  document.body.appendChild(el); setTimeout(() => { el.remove(); CEL.el = null; if (CEL.q.length && !CEL.t) CEL.t = setTimeout(celNext, 150); }, 2500);
}
const _flToast = toast;
toast = function (msg, e) {                             // a new level and a new badge get the big moment; everything else stays a small message
  const s = String(msg), tod = typeof isTod === 'function' && isTod(); let o = null;
  if (S.cur && !tod && !window.__noCeleb) {
    const lv = '🚀 ' + t('levelUp'); if (s.startsWith(lv)) o = { e: '🚀', title: t('levelUp') + ' ' + level(S.cur), sub: '' };
    else { const b = BADGES.find(q => s === q.e + ' ' + t('newBadge', { n: t('b_' + q.id) })); if (b) o = { e: b.e, title: t('b_' + b.id), sub: t('celBadge') }; }
  }
  if (!o) return _flToast.apply(this, arguments);
  LOG.unshift({ ts: Date.now(), e: o.e, msg: s.replace(o.e, '').trim() }); LOG.length = Math.min(LOG.length, 20); celebrate(o);
};

/* ---------- the shop's own tune: a few soft notes with long rests, quieter than the lounge ---------- */
const SHM_BARS = [['F3', 'A4 C5', 'F5'], ['C3', 'G4 C5', 'E5'], ['D3', 'F4 A4', 'D5'], ['A#2', 'F4 A#4', ''], ['F3', 'A4 C5', 'C5'], ['C3', 'G4 A#4', 'G5'], ['A#2', 'F4 D5', 'F5'], ['C3', 'E4 G4', ''], ['D3', 'F4 A4', 'A5'], ['A2', 'E4 A4', 'E5'], ['A#2', 'D4 F4', 'D5'], ['C3', 'E4 A#4', '']];
const SHM = { bus: null, bar: 0, next: 0, t: 0, vol: .06, len: 3.2 };
function shmBar(b, i, t0) {
  const [bass, ch, top] = SHM_BARS[i % SHM_BARS.length]; musNote(b, musFq(bass), t0, 2.7, .3);
  ch.split(' ').forEach((n, k) => { musNote(b, musFq(n), t0 + .8 + k * .4, 1.8, .16); }); if (top) musNote(b, musFq(top), t0 + 1.6 + (i % 3) * .2, 1.5, .15);
}
const shmWants = () => !!(FEEL.mus && S.sound && !document.hidden && S.cur && (S.view === 'shop' || S.view === 'arrange') && !S.street && SFX.ctx);     // it starts after the first sound the child makes
function shmSync() {
  if (!shmWants()) { if (SHM.t) { clearInterval(SHM.t); SHM.t = 0; } if (SHM.bus) { musEnd(SHM.bus, .8); SHM.bus = null; } return; }
  if (!SHM.bus) { SHM.bus = musBus(SHM.vol, true); if (!SHM.bus) return; SHM.next = SHM.bus.context.currentTime + .4; }
  const c = SHM.bus.context; if (SHM.next < c.currentTime) SHM.next = c.currentTime + .1;
  while (SHM.next < c.currentTime + 2.5) { shmBar(SHM.bus, SHM.bar, SHM.next); SHM.bar = (SHM.bar + 1) % SHM_BARS.length; SHM.next += SHM.len; }
  if (!SHM.t) SHM.t = setInterval(shmSync, 900);
}
document.addEventListener('visibilitychange', shmSync);

/* ---------- the switches ---------- */
const feelRow = () => { const row = (e, k, on) => '<div class="muted small" style="margin-top:10px">' + e + ' ' + t('fl_' + k) + '</div><div class="chips wrap">' + [1, 0].map(v => '<button class="chip' + (!!v === on ? ' sel' : '') + '" data-act="feelSet" data-k="' + k + '" data-v="' + v + '">' + t(v ? 'on' : 'off') + '</button>').join('') + '</div>';
  return '<div class="feelset">' + row('🎵', 'mus', FEEL.mus) + (navigator.vibrate ? row('📳', 'vib', FEEL.vib) : '') + '</div>'; };
Object.assign(ACT, {
  feelSet(d) {
    const on = d.v === '1'; FEEL[d.k] = on; feelPut(d.k === 'mus' ? 'shmus' : 'vib', on); if (d.k === 'vib' && on) buzz(40); if (d.k === 'mus' && on && !S.sound) toast(t('lmMute'), '🔇');
    sfx.tick(); shmSync(); document.querySelectorAll('.feelset').forEach(x => { x.outerHTML = feelRow(); });
  },
  shMusic() { ACT.feelSet({ k: 'mus', v: FEEL.mus ? '0' : '1' }); toast(t('fl_mus') + ': ' + t(FEEL.mus ? 'on' : 'off'), '🎵'); }
});
const _flRoom = roomDecorHtml; roomDecorHtml = function (p) { return _flRoom(p).replace('<div class="muted small" style="margin-top:10px">🐾 ', () => feelRow() + '<div class="muted small" style="margin-top:10px">🐾 '); };
const _flMenu = fmenuHtml; fmenuHtml = function () { return _flMenu.apply(this, arguments).replace('<button class="fmi" data-act="fmGo" data-v="holdSheet">', () => '<button class="fmi" data-act="shMusic"><i>' + (FEEL.mus ? '🎵' : '🔕') + '</i><span>' + t('fl_mus') + '</span></button><button class="fmi" data-act="fmGo" data-v="holdSheet">'); };
const _flParent = VIEWS.parent; VIEWS.parent = function () { const h = _flParent.apply(this, arguments), i = h.indexOf('<button class="btn ghost big" data-act="changePin">'); return i > 0 ? h.slice(0, i) + '<h2>🎵 ' + t('flT') + '</h2>' + feelRow() + h.slice(i) : h; };

/* ---------- pages come in softly ---------- */
let flView = '';
const _flRender = render;
render = function () {
  const r = _flRender.apply(this, arguments), a = $('#app');
  if (S.view !== flView) { flView = S.view; if (a) { a.classList.remove('vin'); if (S.view !== 'shop' && S.view !== 'lounge' && S.view !== 'arrange' && !calm()) { void a.offsetWidth; a.classList.add('vin'); } } }
  shmSync(); return r;
};
Object.assign(I18N.en, { celBadge: 'New badge!', fl_mus: 'Shop music', fl_vib: 'Phone buzz', flT: 'Music and buzz' });
Object.assign(I18N.ar, { celBadge: 'شارة جديدة!', fl_mus: 'موسيقى المتجر', fl_vib: 'اهتزاز الهاتف', flT: 'الموسيقى والاهتزاز' });
