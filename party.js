'use strict';
/* MyShop v44: the birthday party is alive. When its meal time comes the guests stand around the cake table, the lounge gets darker, everybody
   sings, the kid taps to blow out the candles, then cheering, confetti and clapping. The guests stay and dance until the party ends.
   The show can be watched again (tap the cake table or the 🎂 button). A Little one can have a party for fun at any time.
   PT holds the show (seconds since its start); party3d.js draws it and asks PT for the time. */
const PT_SONG = 'G4 .5 G4 .5 A4 1 G4 1 C5 1 B4 2 G4 .5 G4 .5 A4 1 G4 1 D5 1 C5 2 G4 .5 G4 .5 G5 1 E5 1 C5 1 B4 1 A4 1.6 F5 .5 F5 .5 E5 1 C5 1 D5 1 C5 2.4'.split(' ');
const PT = { t0: 0, blow: 0, bus: null, tm: [], u: .43, at: 1.3 };                 // u: seconds a beat; at: when the song starts
const PT_LINES = (() => { let at = 0, n = 0; const L = [0], cut = [6, 12, 19]; for (let i = 0; i < PT_SONG.length; i += 2) { if (cut.includes(n)) L.push(at); at += +PT_SONG[i + 1]; n++; } return { at: L, end: at }; })();
const ptEnd = () => PT.at + PT_LINES.end * PT.u;                                  // the song is over: time to blow
const PT_WAIT = 8, PT_CHEER = 6.5;                                                // it goes on by itself after 8 s; the cheering lasts 6.5 s
/* the party going on now (the family's party, or a Little one's own party) */
const ptNow = p => { p = p || S.cur; return !p ? null : isTod(p) ? S.todPt || null : lgPartyOn(p) ? lgParty(p) : null; };
const ptT = () => S.ptShow ? (performance.now() - PT.t0) / 1000 : -1;
const ptAfter = fn => ms => { const id = PT.id; PT.tm.push(setTimeout(() => { if (S.ptShow && PT.id === id) fn(); }, ms)); };

function ptShow() {
  const p = S.cur, P = ptNow(p); if (!P || S.view !== 'lounge' || S.lgArr) return false;
  ptClear(); closeSheet(); S.lgDraw = false; S.ptShow = true; PT.id = (PT.id | 0) + 1; PT.t0 = performance.now(); PT.blow = 0; P.seen = 1;
  render(); ptDraw(); ptSing(); lmuSync();
  PT_LINES.at.forEach((b, i) => ptAfter(() => ptLine(i))((PT.at + b * PT.u) * 1000));
  ptAfter(ptAsk)(ptEnd() * 1000); ptAfter(ptBlow)((ptEnd() + PT_WAIT) * 1000);
  return true;
}
function ptClear() { PT.tm.forEach(clearTimeout); PT.tm = []; if (PT.bus) { musEnd(PT.bus, .3); PT.bus = null; } }
function ptSing() {
  const b = PT.bus = S.sound ? musBus(.34, true) : null; if (!b) return; let at = b.context.currentTime + PT.at;
  for (let i = 0; i < PT_SONG.length; i += 2) { const f = musFq(PT_SONG[i]), d = +PT_SONG[i + 1] * PT.u; musNote(b, f, at, d + .35, .5); musNote(b, f / 2, at, d + .2, .2); at += d; }
}
/* the words, the button, the title: over the 3D room (without 3D: a drawn cake too) */
const ptWords = () => { const P = ptNow() || {}; return [1, 1, 3, 1].map(k => t('ptSing' + k, { k: P.kid || '' })); };
function ptDraw() {
  let e = $('#ptov'); if (!e) { e = document.createElement('div'); e.id = 'ptov'; document.body.appendChild(e); }
  const P = ptNow() || {}, d3 = G3D && window.ROOM3D && ROOM3D.on, n = ptCandles(P);
  e.className = 'dark' + (d3 ? '' : ' flat'); e.innerHTML = (d3 ? '' : '<div class="ptcake"><span class="ptcs">' + '<i></i>'.repeat(n) + '</span><b></b><b></b></div><div class="ptppl">🧒👧🧑👦👩🧒</div>') +
    '<button class="ptx" data-act="ptStop" aria-label="' + t('done') + '">✖️</button><div class="ptw" id="ptw" hidden></div><button class="ptb" id="ptb" data-act="ptBlow" hidden>👆 ' + t('ptBlow') + '</button><div class="ptt" id="ptt" hidden>🎉 ' + esc(t('lgBanner', { k: P.kid || '' })) + ' 🎉</div>';
}
const ptCandles = P => Math.max(3, Math.min(10, P.age | 0 || 5));                   // as many candles as years
function ptLine(i) { const w = $('#ptw'); if (!w || PT.blow || ptT() > ptEnd()) return; w.hidden = false; w.innerHTML = '🎵 ' + esc(ptWords()[i]); w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop'); }
function ptAsk() { if (PT.blow) return; const w = $('#ptw'), b = $('#ptb'); if (w) w.hidden = true; if (b) b.hidden = false; if (isTod()) todSay('ptBlowSay'); }
function ptBlow() {
  if (!S.ptShow || PT.blow || ptT() < 1.2) return; PT.blow = ptT(); const e = $('#ptov'), b = $('#ptb'), w = $('#ptw'); if (b) b.hidden = true; if (w) w.hidden = true;
  if (ptT() < ptEnd() && PT.bus) { musEnd(PT.bus, .25); PT.bus = null; }
  const m = S.sound ? (PT.bus && ptT() >= ptEnd() ? PT.bus : (PT.bus = musBus(.34, true))) : null, t0 = m ? m.context.currentTime : 0;
  if (m) { musNoise(m, t0, .4, false); musNoise(m, t0 + .55, 3.6, true); ['C5', 'E5', 'G5', 'C6'].forEach((n, k) => musNote(m, musFq(n), t0 + .55 + k * .1, 1, .4)); ['G5', 'E5', 'G5', 'C6', 'G5', 'C6'].forEach((n, k) => musNote(m, musFq(n), t0 + 1.35 + k * .26, .7, .3)); }
  ptAfter(() => { if (e) e.classList.remove('dark'); const q = $('#ptt'); if (q) q.hidden = false; if (!(G3D && window.ROOM3D && ROOM3D.on)) todConfetti(); ptPrize(); })(550);
  ptAfter(ptStop)(PT_CHEER * 1000);
}
async function ptPrize() {
  const p = S.cur; if (!isTod(p) || !S.todPt || S.todPt.won) return; S.todPt.won = 1; const d = new Date().toDateString();
  if (p.tod.ptDay !== d) { p.tod.ptDay = d; await todStar(p, 1, 'party'); } else todAdd(p, 'party');
  todSay('ptHappySay');
}
function ptStop() { if (!S.ptShow) return; S.ptShow = false; ptClear(); const e = $('#ptov'); if (e) e.remove(); document.body.classList.remove('ptsh'); if (S.view === 'lounge') render(); else lmuSync(); }

/* it starts by itself when the kid is in the lounge; else a button waits */
function ptAuto() { const P = ptNow(); if (P && !P.seen && !S.ptShow && S.view === 'lounge' && !S.lgArr && !S.piano && !S.lgQuiet && !$('#ov') && !document.hidden) { P.seen = 1; setTimeout(() => { if (!ptShow()) P.seen = 0; }, 600); } }
function ptPill() {
  const P = ptNow(), on = !!P && S.view === 'lounge' && !S.lgArr && !S.ptShow && !S.piano; let b = $('#ptpill');
  if (!on) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'ptpill'; b.dataset.act = 'ptAgain'; document.body.appendChild(b); }
  b.className = isTod() ? 'tod' : ''; b.innerHTML = '🎂' + (isTod() ? '' : ' <span>' + t('ptAgain') + '</span>'); b.setAttribute('aria-label', t('ptAgain'));
}
const _ptRender = render; render = function () {
  if (S.view !== 'lounge') { if (S.ptShow) { S.ptShow = false; ptClear(); const e = $('#ptov'); if (e) e.remove(); } S.todPt = null; }
  const r = _ptRender.apply(this, arguments); document.body.classList.toggle('ptsh', !!S.ptShow); ptPill(); ptAuto(); return r;
};
const _ptBack = handleBack; handleBack = function () { if (S.ptShow) { ptStop(); return; } return _ptBack.apply(this, arguments); };
const _ptPaused = lgPaused; lgPaused = function () { return !!S.ptShow || !!S.piano || _ptPaused(); };        // the lounge clock waits for the show and for a piano lesson
const _ptLgTick = todLgTick; todLgTick = function () { if ((S.ptShow || S.piano) && S.view === 'lounge') return; if (S.todPt && !S.ptShow && Date.now() > S.todPt.end) { S.todPt = null; render(); } return _ptLgTick.apply(this, arguments); };
const _ptTable = ACT.lgTable;
Object.assign(ACT, {
  ptAgain() { sfx.pop(); ptShow(); },
  ptBlow() { ptBlow(); },
  ptStop() { ptStop(); },
  lgTable(d, el) { const p = S.cur; if (ptNow(p) && lgPartyTabs().includes(+d.t) && !p.lg.tables[+d.t]) return ACT.ptAgain(); return _ptTable.call(ACT, d, el); },
  /* a Little one's own party: the cake has the child's name; it lasts a few minutes */
  todParty() {
    const p = S.cur; if (!isTod(p) || S.view !== 'lounge') return; if (S.todPt) return ACT.ptAgain();
    const g = p.lg, off = lgOffs(p), T = todNorm(p), all = g.tables.map((x, i) => off[i] ? -1 : i).filter(i => i >= 0); if (!all.length) { todSay('todNoRoom'); return; }
    const free = all.filter(i => !g.tables[i] && !(T.dirty || {})[i]), tabs = free.concat(all.filter(i => !free.includes(i))).slice(0, 2);
    S.todPt = { kid: p.name, age: 5, pkg: 'mega', n: 8, tabs, end: Date.now() + 240000, seen: 1 }; tabs.forEach(i => { g.tables[i] = null; if (T.dirty) delete T.dirty[i]; });
    S.todPal = false; S.todMove = false; ptShow();
  }
});
document.addEventListener('pointerdown', e => { if (S.ptShow && !PT.blow && ptT() > ptEnd() && e.target.closest && e.target.closest('#ptov') && !e.target.closest('.ptx')) ptBlow(); });   // any tap blows the candles once the song is over
document.addEventListener('visibilitychange', () => { if (document.hidden && S.ptShow) ptStop(); });      // the app goes to the background: no singing there
