'use strict';
/* MyShop v44: music made in code (no sound files): one soft voice (like a small piano or a music box), used by
   - the lounge's own tune: it plays quietly, over and over, while the jukebox stands in the lounge (tap the jukebox: on or off),
   - the birthday song at a party (party.js) and the piano lessons (piano.js).
   Each player has its own "bus" (a volume knob), so its music can fade out at once when it must stop. */
const MUS_N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const musFq = n => 440 * Math.pow(2, (MUS_N[n[0]] + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0) + 12 * +n.slice(-1) - 57) / 12);
let MUS_W = null;
function musBus(vol, echo) {
  const c = _ac(); if (!c) return null;
  try {
    const g = c.createGain(); g.gain.value = vol; g.connect(c.destination);
    if (echo) [[.09, .22], [.17, .13], [.29, .08]].forEach(([d, k]) => { const q = c.createDelay(.5), v = c.createGain(); q.delayTime.value = d; v.gain.value = k; g.connect(q); q.connect(v); v.connect(c.destination); });   // a small room around the sound
    return g;
  } catch (e) { return null; }
}
function musEnd(b, fade) { if (!b) return; try { const c = b.context, f = fade || .25; b.gain.cancelScheduledValues(c.currentTime); b.gain.setTargetAtTime(0, c.currentTime, f / 3); setTimeout(() => { try { b.disconnect(); } catch (e) { /* gone */ } }, f * 1000 + 700); } catch (e) { /* ignore audio errors */ } }
/* one note: at = seconds on the audio clock */
function musNote(b, f, at, d, v) {
  if (!b) return;
  try {
    const c = b.context, o = c.createOscillator(), g = c.createGain();
    if (!MUS_W || MUS_W.c !== c) MUS_W = { c, w: c.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, .42, .16, .07])) };
    o.setPeriodicWave(MUS_W.w); o.frequency.value = f; at = Math.max(at, c.currentTime);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(v, at + .012); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v * Math.exp(-d * 2.4)), at + d); g.gain.linearRampToValueAtTime(0, at + d + .09);
    o.connect(g); g.connect(b); o.start(at); o.stop(at + d + .12);
  } catch (e) { /* ignore audio errors */ }
}
/* many small claps; and a soft blow */
function musNoise(b, at, len, clap) {
  if (!b) return;
  try {
    const c = b.context, n = Math.floor(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0), sr = c.sampleRate;
    if (clap) for (let k = 0, N = Math.round(len * 58); k < N; k++) { const s = Math.floor(Math.random() * (n - sr * .02)), a = .12 + Math.random() * .22, fade = 1 - .7 * s / n; for (let i = 0, m = Math.floor(sr * .018); i < m; i++) d[s + i] += (Math.random() * 2 - 1) * a * fade * Math.exp(-i / (sr * .004)); }
    else { let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .18; d[i] = y * Math.sin(Math.PI * i / n) * 1.3; } }
    const s = c.createBufferSource(); s.buffer = buf; s.connect(b); s.start(Math.max(at, c.currentTime));
  } catch (e) { /* ignore audio errors */ }
}

/* ---------- the lounge's own tune: soft chords, a bass and a few high notes; 16 bars of 3 seconds, then again ---------- */
const LGM_BARS = (() => {
  const a = [['C3', 'E4 G4 B4'], ['A2', 'C4 E4 G4'], ['D3', 'F4 A4 C5'], ['G2', 'F4 B4 D5']], b = [['F2', 'A3 C4 E4'], ['E2', 'G3 B3 D4'], ['D3', 'F4 A4 C5'], ['G2', 'F4 G4 B4']], e = [['C3', 'E4 G4 B4'], ['A2', 'C4 E4 G4'], ['D3', 'F4 A4 C5'], ['C3', 'E4 G4 C5']];
  const mel = [['G5', 0], ['E5', 1.5], null, ['A5', .75], ['D5', 1.5], null, ['E5', 0], ['G5', 1.5], ['F5', .75], null, ['E5', 0], ['D5', 1.5], null, ['B4', .75], ['C5', 1.5], ['E5', .75]];
  return a.concat(a, b, e).map(([bass, ch], i) => ({ bass, ch: ch.split(' '), m: mel[i] }));
})();
const LGM_BAR = 3, LGM_VOL = .16;
const LMU = { bus: null, bar: 0, next: 0, t: 0, pref: (() => { try { return localStorage.getItem('myshop.lgmus') !== '0'; } catch (e) { return true; } })() };
function lmuBar(b, i, t0) {
  const q = LGM_BARS[i % LGM_BARS.length];
  musNote(b, musFq(q.bass), t0, 2.6, .34); musNote(b, musFq(q.bass) * 1.5, t0 + 1.5, 1.4, .14);
  q.ch.forEach((n, k) => { musNote(b, musFq(n), t0 + .375 + k * .06, 2.2, .16); musNote(b, musFq(n), t0 + 1.875 + k * .05, 1.1, .11); });
  if (q.m) { musNote(b, musFq(q.m[0]), t0 + q.m[1], 1.6, .2); musNote(b, musFq(q.ch[2]), t0 + q.m[1] + .75, .7, .1); }
}
const lmuWants = () => !!(LMU.pref && S.sound && !document.hidden && S.view === 'lounge' && S.cur && S.cur.lg && S.cur.lg.own && lgHasFun(S.cur, 'juke') && !JK.on && !S.piano && !S.ptShow);
/* called after each render and each second: starts, goes on or fades out */
function lmuSync() {
  if (!lmuWants()) { if (LMU.t) { clearInterval(LMU.t); LMU.t = 0; } if (LMU.bus) { musEnd(LMU.bus, .8); LMU.bus = null; } return; }
  if (!LMU.bus) { LMU.bus = musBus(LGM_VOL, true); if (!LMU.bus) return; LMU.next = LMU.bus.context.currentTime + .15; }
  const c = LMU.bus.context; if (LMU.next < c.currentTime) LMU.next = c.currentTime + .1;
  while (LMU.next < c.currentTime + 2.5) { lmuBar(LMU.bus, LMU.bar, LMU.next); LMU.bar = (LMU.bar + 1) % LGM_BARS.length; LMU.next += LGM_BAR; }
  if (!LMU.t) LMU.t = setInterval(lmuSync, 900);
}
document.addEventListener('visibilitychange', () => setTimeout(lmuSync, 0));
const _muRender = render; render = function () { const r = _muRender.apply(this, arguments); lmuSync(); return r; };

/* the jukebox: a tap turns the tune on or off; "Songs" opens the list of songs (a song from the list plays first, then the tune comes back) */
function lmuPill() {
  let e = $('#lgmus'); if (!e) { e = document.createElement('div'); e.id = 'lgmus'; document.body.appendChild(e); }
  e.className = isTod() ? 'tod' : ''; e.innerHTML = '<span class="lmn' + (LMU.pref ? ' on' : '') + '">' + (LMU.pref ? '🎵' : '🔇') + '</span>' + (isTod() ? '' : '<b>' + t(LMU.pref ? 'lmOn' : 'lmOff') + '</b><button data-act="lmSongs">📻 ' + t('lmSongs') + '</button>');
  clearTimeout(LMU.pt); LMU.pt = setTimeout(() => e.remove(), 4500);
}
function lmuSet(on) { LMU.pref = on; try { localStorage.setItem('myshop.lgmus', on ? '1' : '0'); } catch (e) { /* private mode */ } lmuSync(); }
const lmuRow = () => '<div class="muted small" style="margin-top:10px">📻 ' + t('lmT') + '</div><div class="chips wrap"><button class="chip ' + (LMU.pref ? 'sel' : '') + '" data-act="lmPref" data-v="1">' + t('on') + '</button><button class="chip ' + (LMU.pref ? '' : 'sel') + '" data-act="lmPref" data-v="0">' + t('off') + '</button></div>';
const _muJuke = lgJukeHtml; lgJukeHtml = function () { return _muJuke().replace('<div class="jkbtns">', '<div id="lmrow">' + lmuRow() + '</div><div class="jkbtns">'); };
const _muTap = ACT.lgFunTap, _muJk = ACT.lgJuke, _muOpen = ACT.lgPlayOpen;
Object.assign(ACT, {
  lgFunTap(d) {
    if (S.lgArr) return; if (d.v !== 'juke') return _muTap.call(ACT, d);
    if (JK.on) { lgJukeStop(); lmuSet(true); } else lmuSet(!LMU.pref);           // a song from the list plays: the tap brings the tune back
    if (!S.sound && LMU.pref) toast(t('lmMute'), '🔇'); sfx.tick(); lmuPill();
  },
  lmSongs() { const e = $('#lgmus'); if (e) e.remove(); sheet(lgJukeHtml()); },
  lmPref(d) { lmuSet(d.v === '1'); sfx.tick(); const r = $('#lmrow') || $('#lmset'); if (r) r.innerHTML = lmuRow(); },
  lgJuke(d) { _muJk.call(ACT, d); lmuSync(); },
  lgPlayOpen(d) { if (d.v === 'juke') sheet(lgJukeHtml()); else _muOpen.call(ACT, d); }   // v44: the songs wait for a tap (the tune is already playing)
});
