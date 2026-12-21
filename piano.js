'use strict';
/* MyShop v44: piano lessons in the lounge. Tap the piano: the camera comes closer and a big keyboard opens. Pick a song: coloured notes fall on the keys.
   Slow: the shining key waits for the child. Normal: the notes fall in time. Play it for me: the piano plays, the child watches.
   Without a song the keys just play. The best stars of each song are kept in p.lg.pno. The lounge clock waits meanwhile.
   All songs are old tunes in the public domain, written so that they fit on eight white keys (one black key in the birthday song). */
const PN_KEYS = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
const PN_NM = { en: ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si', 'Do'], ar: ['دو', 'ري', 'مي', 'فا', 'صول', 'لا', 'سي', 'دو'] };
const PN_COL = ['#FF4D6D', '#FF9F1C', '#F5B700', '#3DBE6B', '#2EC4B6', '#4D9BFF', '#7C5CFF', '#FF7AB8'];
const PN_BLK = [['C#4', 0], ['D#4', 1], ['F#4', 3], ['G#4', 4], ['A#4', 5]];            // the black keys: between white key i and i + 1
/* id: picture, notes a minute (Normal), 'note beats note beats ...' */
const PN_SONGS = {
  bday: ['🎂', 104, 'C4 .5 C4 .5 D4 1 C4 1 F4 1 E4 2 C4 .5 C4 .5 D4 1 C4 1 G4 1 F4 2 C4 .5 C4 .5 C5 1 A4 1 F4 1 E4 1 D4 2 A#4 .5 A#4 .5 A4 1 F4 1 G4 1 F4 2'],
  twinkle: ['⭐', 100, 'C4 1 C4 1 G4 1 G4 1 A4 1 A4 1 G4 2 F4 1 F4 1 E4 1 E4 1 D4 1 D4 1 C4 2 G4 1 G4 1 F4 1 F4 1 E4 1 E4 1 D4 2 G4 1 G4 1 F4 1 F4 1 E4 1 E4 1 D4 2 C4 1 C4 1 G4 1 G4 1 A4 1 A4 1 G4 2 F4 1 F4 1 E4 1 E4 1 D4 1 D4 1 C4 2'],
  jingle: ['🔔', 116, 'E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 3 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 1 E4 1 D4 1 D4 1 E4 1 D4 2 G4 2 E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 3 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 1 G4 1 G4 1 F4 1 D4 1 C4 3'],
  mary: ['🐑', 104, 'E4 1 D4 1 C4 1 D4 1 E4 1 E4 1 E4 2 D4 1 D4 1 D4 2 E4 1 G4 1 G4 2 E4 1 D4 1 C4 1 D4 1 E4 1 E4 1 E4 1 E4 1 D4 1 D4 1 E4 1 D4 1 C4 3'],
  row: ['🚣', 100, 'C4 1.5 C4 1.5 C4 1 D4 .5 E4 1.5 E4 1 D4 .5 E4 1 F4 .5 G4 3 C5 .5 C5 .5 C5 .5 G4 .5 G4 .5 G4 .5 E4 .5 E4 .5 E4 .5 C4 .5 C4 .5 C4 .5 G4 1 F4 .5 E4 1 D4 .5 C4 3'],
  mac: ['🐄', 112, 'F4 1 F4 1 F4 1 C4 1 D4 1 D4 1 C4 2 A4 1 A4 1 G4 1 G4 1 F4 3 C4 .5 C4 .5 F4 1 F4 1 F4 1 C4 .5 C4 .5 F4 1 F4 1 F4 2 F4 1 F4 1 F4 1 C4 1 D4 1 D4 1 C4 2 A4 1 A4 1 G4 1 G4 1 F4 3'],
  bridge: ['🌉', 112, 'G4 1.5 A4 .5 G4 1 F4 1 E4 1 F4 1 G4 2 D4 1 E4 1 F4 2 E4 1 F4 1 G4 2 G4 1.5 A4 .5 G4 1 F4 1 E4 1 F4 1 G4 2 D4 2 G4 2 E4 1 C4 3']
};
const pnNotes = id => { const a = PN_SONGS[id][2].split(' '), L = []; let b = 0; for (let i = 0; i < a.length; i += 2) { L.push({ n: a[i], d: +a[i + 1], b }); b += +a[i + 1]; } return L; };
const pnX = n => { const w = PN_KEYS.indexOf(n); if (w >= 0) return (w + .5) / 8 * 100; const q = PN_BLK.find(k => k[0] === n); return (q[1] + 1) / 8 * 100; };
const pnCol = n => { const w = PN_KEYS.indexOf(n); return w >= 0 ? PN_COL[w] : '#1B1F3B'; };
const pnName = n => { const N = PN_NM[S.lang] || PN_NM.en, w = PN_KEYS.indexOf(n); return w >= 0 ? N[w] : N[PN_BLK.find(k => k[0] === n)[1]] + '♯'; };
const PN = { bus: null, raf: 0, last: 0 };
const pnBest = p => (p.lg && (p.lg.pno = p.lg.pno || {})) || {};

function pnOpen() { if (S.piano || S.ptShow || !S.cur) return; closeSheet(); S.lgDraw = false; S.piano = { song: '', mode: 'slow' }; lgJukeStop(); PN.bus = S.sound ? musBus(.42, true) : null; render(); pnDraw(); }
function pnOff() { if (!S.piano) return; S.piano = null; cancelAnimationFrame(PN.raf); PN.raf = 0; musEnd(PN.bus, .4); PN.bus = null; const e = $('#pnov'); if (e) e.remove(); if (S.view === 'lounge') render(); else lmuSync(); }
/* one key sounds; the key moves down for a moment */
function pnTone(n, d, soft) {
  if (!PN.bus && S.sound) PN.bus = musBus(.42, true);
  if (PN.bus) musNote(PN.bus, musFq(n), PN.bus.context.currentTime, Math.max(.45, d || .6), soft ? .3 : .55);
  const k = document.querySelector('#pnov [data-pk="' + n + '"]'); if (k) { k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 170); }
}
function pnStart(song, mode) {
  const Q = S.piano; if (!Q) return; Object.assign(Q, { song, mode: mode || Q.mode, i: 0, hits: 0, wrong: 0, done: false, end: 0 }); Q.L = song ? pnNotes(song) : []; Q.pos = -(Q.mode === 'slow' ? 1.2 : 3); Q.played = -1;
  pnDraw(); cancelAnimationFrame(PN.raf); PN.raf = 0; PN.last = 0; if (song) PN.raf = requestAnimationFrame(pnFrame);
}
function pnDraw() {
  const Q = S.piano, p = S.cur, tod = isTod(p), best = pnBest(p); if (!Q) return; let e = $('#pnov'); if (!e) { e = document.createElement('div'); e.id = 'pnov'; document.body.appendChild(e); }
  const s0 = e.querySelector('.pnsongs'), sl = s0 ? [s0.scrollLeft, s0.scrollTop] : null, N = PN_NM[S.lang] || PN_NM.en, md = [['slow', '🐢'], ['normal', '🐇'], ['demo', '▶️']];
  e.className = (tod ? 'tod' : '') + (Q.song ? ' play' : '');
  e.innerHTML = '<div class="pntop"><div class="pnt"><i>' + (Q.song ? PN_SONGS[Q.song][0] : '🎹') + '</i><b>' + t(Q.song ? 'pns_' + Q.song : 'pnFree') + (tod ? '' : '<small id="pnhint">' + t(Q.song ? 'pnH_' + Q.mode : 'pnFreeH') + '</small>') + '</b></div>' +
    '<div class="pnmode">' + (Q.song ? md.map(([m, i]) => '<button class="' + (Q.mode === m ? 'on' : '') + '" data-act="pnMode" data-v="' + m + '" aria-label="' + t('pnM_' + m) + '">' + i + (tod ? '' : ' <span>' + t('pnM_' + m) + '</span>') + '</button>').join('') : '') + '<button class="pnx" data-act="pnOff" aria-label="' + t('done') + '">✖️</button></div></div>' +
    '<div class="pnsongs">' + [''].concat(Object.keys(PN_SONGS)).map(id => '<button class="' + (Q.song === id ? 'on' : '') + '" data-act="pnSong" data-v="' + id + '" aria-label="' + t(id ? 'pns_' + id : 'pnFree') + '"><i>' + (id ? PN_SONGS[id][0] : '🎹') + '</i>' + (tod ? '' : '<span>' + t(id ? 'pns_' + id : 'pnFree') + '</span>') + (best[id] ? '<em>' + '⭐'.repeat(best[id]) + '</em>' : '') + '</button>').join('') + '</div>' +
    (Q.song ? '<div class="pnprog"><span id="pncnt"></span><span class="pnbar"><i id="pnbar"></i></span></div>' : '') +
    '<div class="pnb">' + (Q.song ? '<div class="pnfall" id="pnfall">' + [1, 2, 3, 4, 5, 6, 7].map(i => '<u style="left:' + i * 12.5 + '%"></u>').join('') + Q.L.map((q, i) => '<span class="pnn' + (q.n.includes('#') ? ' bk' : '') + '" data-i="' + i + '" style="left:' + pnX(q.n) + '%;background:' + pnCol(q.n) + '" hidden>' + pnName(q.n) + '</span>').join('') + '</div>' : '') +
    '<div class="pkeys pnk">' + PN_KEYS.map((n, i) => '<button class="pkey" data-pk="' + n + '" style="--c:' + PN_COL[i] + '"><small>' + N[i] + '</small></button>').join('') + PN_BLK.map(([n, i]) => '<button class="pkb" data-pk="' + n + '" style="left:' + (i + 1) * 12.5 + '%;--c:#FFD23F" aria-label="' + pnName(n) + '"></button>').join('') + '</div></div><div class="pndone" id="pndone" hidden></div>';
  const s1 = e.querySelector('.pnsongs'); if (sl) { s1.scrollLeft = sl[0]; s1.scrollTop = sl[1]; } else { const o = s1.querySelector('.on'); if (o && Q.song) o.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  if (Q.song) { pnCount(); pnPlace(); }
}
function pnCount() { const Q = S.piano, c = $('#pncnt'), b = $('#pnbar'); if (c) c.textContent = Q.i + ' / ' + Q.L.length; if (b) b.style.width = (Q.i / Q.L.length * 100).toFixed(1) + '%'; }
/* the falling notes and the shining key */
function pnPlace() {
  const Q = S.piano, F = $('#pnfall'); if (!Q || !F) return; const H = F.clientHeight || 120, R = 17, px = Math.max(46, H / 3.2), y0 = H - R - 4;
  F.querySelectorAll('.pnn').forEach(el => { const i = +el.dataset.i, q = Q.L[i], y = y0 - (q.b - Q.pos) * px, on = i >= Q.i && y > -R * 2 && !(Q.mode !== 'slow' && y > H + R); if (el.hidden === on) el.hidden = !on; if (on) { el.style.transform = 'translate(-50%,' + (y - R).toFixed(1) + 'px)'; el.classList.toggle('now', i === Q.i); } });
  const q = Q.L[Q.i], lit = q && !Q.done && (Q.mode === 'slow' || Math.abs(q.b - Q.pos) < .7) && Q.mode !== 'demo' ? q.n : Q.mode === 'demo' && Q.lit && Q.pos < Q.lit.b + Math.min(Q.lit.d * .8, 1) ? Q.lit.n : '';
  if (lit !== Q.litK) { Q.litK = lit; document.querySelectorAll('#pnov [data-pk]').forEach(k => { const o = k.dataset.pk === lit; k.classList.toggle('lit', o); k.classList.toggle('hand', o && Q.mode === 'slow'); }); }
}
function pnFrame(now) {
  PN.raf = 0; const Q = S.piano; if (!Q || !Q.song || Q.done) return; const dt = PN.last ? Math.min(.1, (now - PN.last) / 1000) : 0; PN.last = now;
  pnStep(dt); if (S.piano === Q && !Q.done) PN.raf = requestAnimationFrame(pnFrame);
}
function pnStep(dt) {                               // the song moves on dt seconds
  const Q = S.piano, L = Q.L, sp = PN_SONGS[Q.song][1] / 60;
  if (Q.mode === 'slow') { Q.pos = Math.min(Q.pos + dt * sp * 1.7, Q.i < L.length ? L[Q.i].b : Q.pos); if (Q.i >= L.length) return pnFinish(); }
  else {
    Q.pos += dt * sp;
    if (Q.mode === 'demo') { while (Q.i < L.length && L[Q.i].b <= Q.pos) { const q = L[Q.i]; Q.lit = q; Q.litK = null; pnTone(q.n, q.d / sp * .95); Q.i++; pnCount(); } }
    else while (Q.i < L.length && L[Q.i].b < Q.pos - .55) { const el = document.querySelector('#pnfall [data-i="' + Q.i + '"]'); if (el) el.classList.add('miss'); Q.i++; pnCount(); }
    if (Q.i >= L.length && Q.pos > L[L.length - 1].b + 1.2) return pnFinish();
  }
  pnPlace();
}
/* a key is pressed */
function pnPress(n) {
  const Q = S.piano; if (!Q) return; const q = Q.song && !Q.done && Q.mode !== 'demo' ? Q.L[Q.i] : null; let ok = !q;
  if (q && Q.mode === 'slow') { ok = q.n === n; if (ok) { Q.hits++; Q.i++; } else Q.wrong++; }
  else if (q) {
    const at = Q.pos, hit = k => k && k.n === n && Math.abs(k.b - at) <= .6; let j = Q.i; if (!hit(q) && hit(Q.L[j + 1])) j++;
    ok = hit(Q.L[j]); if (ok) { Q.hits++; Q.i = j + 1; } else if (at > -.6) Q.wrong++;
  }
  pnTone(n, q ? q.d * .6 : .8, !ok);
  if (q) { const k = document.querySelector('#pnov [data-pk="' + n + '"]'); if (k) { const c = ok ? 'good' : 'bad'; k.classList.add(c); setTimeout(() => k.classList.remove(c), 260); if (ok) pnSpark(k, pnCol(n)); } pnCount(); pnPlace(); if (Q.mode === 'slow' && Q.i >= Q.L.length) setTimeout(() => { if (S.piano === Q && !Q.done && Q.i >= Q.L.length) pnFinish(); }, 500); }
}
function pnSpark(k, c) { const s = document.createElement('i'); s.className = 'pnsp'; s.style.setProperty('--c', c); s.textContent = '♪'; k.appendChild(s); setTimeout(() => s.remove(), 700); }
const pnStars = Q => { const n = Q.L.length; if (Q.mode === 'slow') return Q.wrong <= Math.max(2, n * .08) ? 3 : Q.wrong <= n * .3 ? 2 : 1; const r = Q.hits / n; return r >= .88 ? 3 : r >= .6 ? 2 : 1; };
async function pnFinish() {
  const Q = S.piano, p = S.cur; if (!Q || Q.done) return; Q.done = true; cancelAnimationFrame(PN.raf); PN.raf = 0; const d = $('#pndone'), tod = isTod(p); if (!d) return;
  const demo = Q.mode === 'demo', st = demo ? 0 : pnStars(Q), ids = Object.keys(PN_SONGS), nx = ids[(ids.indexOf(Q.song) + 1) % ids.length]; Q.st = st;
  document.querySelectorAll('#pnov .lit').forEach(k => k.classList.remove('lit', 'hand'));
  d.innerHTML = '<div class="pnstars">' + (demo ? '🎹' : [1, 2, 3].map(i => '<i class="' + (i <= st ? 'on' : '') + '" style="animation-delay:' + i * .18 + 's">⭐</i>').join('')) + '</div>' + (tod ? '' : '<b>' + t(demo ? 'pnYou' : 'pnEnd' + st) + '</b>') +
    '<div class="row"><button class="btn ' + (demo ? 'gold' : 'ghost') + '" data-act="pnAgain" data-v="' + (demo ? 'slow' : Q.mode) + '">' + (demo ? '🐢' : '🔁') + (tod ? '' : ' ' + t(demo ? 'pnTry' : 'pnAgain')) + '</button><button class="btn ' + (demo ? 'ghost' : 'gold') + '" data-act="pnSong" data-v="' + nx + '">' + PN_SONGS[nx][0] + (tod ? '' : ' ' + t('pnNext')) + '</button></div>';
  d.hidden = false; if (demo) return;
  if (PN.bus) { const c = PN.bus.context.currentTime; musNoise(PN.bus, c + .1, 2.2, true); ['C5', 'E5', 'G5', 'C5'].slice(0, st + 1).forEach((n, k) => musNote(PN.bus, musFq(n) * (k === 3 ? 2 : 1), c + .15 + k * .13, .9, .35)); }
  if (st === 3) todConfetti();
  const B = pnBest(p); if (st > (B[Q.song] | 0)) B[Q.song] = st;
  if (tod) { const T = p.tod, day = new Date().toDateString(); if (!T.pno || T.pno.d !== day) T.pno = { d: day, s: [] }; if (!T.pno.s.includes(Q.song)) { T.pno.s.push(Q.song); await todStar(p, 1, 'piano'); } else todAdd(p, 'piano'); }
  await saveP(); const em = document.querySelector('#pnov .pnsongs button[data-v="' + Q.song + '"]'); if (em) { let q = em.querySelector('em'); if (!q) { q = document.createElement('em'); em.appendChild(q); } q.textContent = '⭐'.repeat(B[Q.song]); }
}

document.addEventListener('pointerdown', e => { if (!S.piano || !e.target.closest) return; const k = e.target.closest('#pnov [data-pk]'); if (k) { e.preventDefault(); pnPress(k.dataset.pk); } });
document.addEventListener('click', e => { if (S.piano && e.detail === 0 && e.target.closest) { const k = e.target.closest('#pnov [data-pk]'); if (k) pnPress(k.dataset.pk); } });   // the Enter key or a screen reader
document.addEventListener('keydown', e => { if (!S.piano || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const i = '12345678'.indexOf(e.key); if (i >= 0 && e.key.length === 1) pnPress(PN_KEYS[i]); });     // a computer: 1 to 8
document.addEventListener('visibilitychange', () => { PN.last = 0; });

const _pnTap = ACT.lgFunTap, _pnOpen = ACT.lgPlayOpen;
Object.assign(ACT, {
  lgFunTap(d) { if (S.lgArr) return; if (d.v === 'piano') { sfx.tick(); pnOpen(); return; } return _pnTap.call(ACT, d); },
  lgPlayOpen(d) { if (d.v === 'piano') { pnOpen(); return; } return _pnOpen.call(ACT, d); },
  lgKey(d) { if (S.piano) pnPress(d.v); else lgNote(d.v, 0, .6); },
  pnSong(d) { pnStart(d.v || ''); },
  pnMode(d) { if (S.piano && S.piano.song) pnStart(S.piano.song, d.v); },
  pnAgain(d) { if (S.piano && S.piano.song) pnStart(S.piano.song, d.v); },
  pnOff() { sfx.tick(); pnOff(); }
});
const _pnBack = handleBack; handleBack = function () { if (S.piano && !$('#ov')) { pnOff(); return; } return _pnBack.apply(this, arguments); };
const _pnRender = render; render = function () {
  if (S.piano && (S.view !== 'lounge' || !S.cur)) { S.piano = null; cancelAnimationFrame(PN.raf); PN.raf = 0; musEnd(PN.bus, .3); PN.bus = null; const e = $('#pnov'); if (e) e.remove(); }
  const r = _pnRender.apply(this, arguments); document.body.classList.toggle('pnon', !!S.piano); return r;
};
