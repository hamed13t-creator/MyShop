'use strict';
/* v47: the little one's helpers, one in the shop (behind the second till) and one in the lounge. They are free and always there, and they wait
   for the child: the child points, the helper walks. Tap the toy a visitor asks for: the helper fetches it and gives it to them (at the second
   till the helper also says goodbye; at the child's own till the child taps the bag). Tap the sponge on the fish tank, a paw print or a dirty
   table: the helper goes and cleans it (a child who rubs is faster, and does it alone). Tap a dish: the waiter carries it to the table.
   Tap a helper: dress them up. When the child does not find the toy, the right one shines. room3d.js moves them (R3.mate, R3.lgMate). */
const todMateOn = p => isTod(p);
const TOD_FETCH = 15000, TOD_HINT = 14000;
const todTill2 = (p, w) => w.k % 2 === 1 && ((p.room.furn || {}).counter2 === true);

/* ---------- how they look (the child may dress them) ---------- */
const _tmLook = helperLook, _twLook = lgStaffLook;
helperLook = function (p, id) {
  if (id !== 'tm') return _tmLook.apply(this, arguments);
  const P = window.PEOPLE; if (!P || !P.normLook) return null; const H = (p.tod && p.tod.help) || {};
  return isObj(H.tm) ? P.normLook(H.tm) : P.asSex(Object.assign(P.randomLook(h32(p.id + '|tm'), true), { age: 'teen', hat: 'none', beard: 'none', brows: 'none', mouth: 'smile', pose: 'stand' }), 'm');
};
lgStaffLook = function (p, id) {
  const H = (p.tod && p.tod.help) || {}; if (id === 'w1' && isTod(p) && isObj(H.tw) && window.PEOPLE && PEOPLE.normLook) return PEOPLE.normLook(H.tw);
  return _twLook.apply(this, arguments);
};
const _tmDone = ACT.todDone;
Object.assign(ACT, {
  todMate(d) { const p = S.cur, id = d.id === 'tw' ? 'tw' : 'tm', look = id === 'tw' ? lgStaffLook(p, 'w1') : helperLook(p, 'tm'); if (!look) { todSay('todNo3d'); return; } S.todPal = false; todDressOpen({ id, look }); },
  async todDone() {
    const D = S.td, p = S.cur; if (!D || (D.cid !== 'tm' && D.cid !== 'tw')) return _tmDone.apply(ACT, arguments);
    const T = todNorm(p); T.help = Object.assign({}, T.help, { [D.cid]: D.look }); S.td = null; closeSheet(); todConfetti(); await todStar(p, 1, 'dressed'); todSay('todDoneSay'); render();
  },
});

/* ---------- a job for a helper: 1 = the helper goes, 2 = already on it, false = nobody can go now (no 3D, less movement...) ---------- */
const TOD_JOB = new Map();                       // key -> when it was given (a job is given once)
function todMateBub(e) { const b = document.querySelector('.thelp .thb'); if (!b) return; b.textContent = e; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
function todSend(key, lg, J, done) {
  const t0 = TOD_JOB.get(key); if (t0 && Date.now() - t0 < TOD_FETCH) return 2;
  const R = window.ROOM3D, go = R && R.on && (lg ? R.lgMate : R.mate); if (!go) return false;
  const cb = () => { if (TOD_JOB.get(key) !== at) return; TOD_JOB.delete(key); done(); }, at = Date.now();
  TOD_JOB.set(key, at); if (!go(Object.assign({ key, cb }, J))) { TOD_JOB.delete(key); return false; }
  todMateBub('👍'); return 1;
}
function todSelf(key, lg) { TOD_JOB.delete(key); const R = window.ROOM3D; if (R && (lg ? R.lgMateStop : R.mateStop)) (lg ? R.lgMateStop : R.mateStop)(key); }      // the child did it

/* ---------- the shop: bring the toy ---------- */
function todFetch(p, w, x) {
  const T = w.tod; T.st = 'fetch'; T.ft = performance.now();
  document.querySelectorAll('.thint').forEach(e => e.classList.remove('thint'));
  if (todSend('w:' + w.c.id, false, { kind: 'give', pid: x.id, cid: w.c.id, fig: T.f, n: T.n }, () => todGiven(w))) { todWish(w, '😊'); todSay('todMateGo'); return; }
  T.st = 'got'; todSay('todToCash');
}
function todWish(w, e) { w.want = e; const el = todWalkerEl(w), q = el && el.querySelector('.bub'); if (q) q.innerHTML = e; }      // the big picture goes away, so the helper can be seen
function todGiven(w) {                            // the visitor has the toy
  const p = S.cur, T = w.tod; if (!T || T.st !== 'fetch' || !isTod(p)) return; TOD_JOB.delete('w:' + w.c.id); w.bag = 1; sfx.pop();
  if (!todTill2(p, w)) { T.st = 'got'; todWish(w, '🛍️'); todSay('todToCash'); return; }
  T.st = 'paid'; sfx.beep(); todWish(w, '💖');
  todStar(p, 1, 'served'); todSay('todThanks');
}
function todHelpTick(p, now) {                    // from todTick: a lost job, the hint, the helper cannot be tapped while walking
  for (const w of ROOM.walkers) {
    const T = w.tod; if (!T) continue;
    if (T.st === 'fetch' && now - T.ft > TOD_FETCH) todGiven(w);
    if (T.st === 'shelf') { T.sh = T.sh || now; if (now - (T.ht || T.sh) > TOD_HINT && !$('#ov') && !S.todMove && !S.todPal && !(typeof gdOn === 'function' && gdOn(p))) { T.ht = now; T.hn = (T.hn || 0) + 1; todHint(todShown().filter(x => x.fig % LIB_TOD.length === T.f).map(x => document.querySelector('.rprod[data-id="' + x.id + '"]')).filter(Boolean)[0]); if (T.hn < 3) todSay2('todWant', T); } }
  }
  const b = document.querySelector('.thelp'); if (b && window.ROOM3D && ROOM3D.mateBusy) b.classList.toggle('busy', ROOM3D.mateBusy());
}
function todHint(el) { if (!el) return; el.classList.remove('thint'); void el.offsetWidth; el.classList.add('thint'); setTimeout(() => el.classList.remove('thint'), 3600); }

/* ---------- cleaning in the shop ---------- */
async function todTankDone(p) { if (!isTod(p) || !todAquaDirty(p)) return; todNorm(p).aq = Date.now(); await todStar(p, 2, 'tank'); todSay('todClean'); if (S.cur === p) render(); }
async function todSpotDone(p, at) { const T = todNorm(p), i = T.spots.findIndex(q => q.join() === at); if (i < 0) return; T.spots.splice(i, 1); await todStar(p, 1, 'wiped'); if (S.cur === p) render(); }
function todTankSend(p) { if (todSend('aqua', false, { kind: 'aqua', fx: () => todRubFx(document.querySelector('.aqbox'), '🫧') }, () => todTankDone(p)) === 1) todSay('todMateClean'); }
function todSpotSend(p, s) { const k = s.join(); if (todSend('spot:' + k, false, { kind: 'spot', x: s[0], z: s[1], fx: () => todRubFx([...document.querySelectorAll('.tspot')].find(e => (T => T && T.join() === k)((S.cur.tod.spots || [])[+e.dataset.i])), '✨') }, () => todSpotDone(p, k)) === 1) todSay('todMateClean'); }

/* ---------- the lounge: carry the dish, wipe the table ---------- */
function todTrayOn(p) { const tr = $('#ttray'); if (tr) tr.classList.toggle('on', p.lg.tables.some(y => y && y.tod && y.st === 'wait' && !y.brg)); }
async function todEat(p, x) { if (!x || x.st !== 'wait' || !p.lg.tables.includes(x)) return; x.st = 'eat'; x.ts = Date.now(); delete x.brg; TOD_JOB.delete('d:' + x.id); await todStar(p, 1, 'diner'); todSay('todYum'); lgRefresh(); todTrayOn(p); }
function todBring(p, i, x, dish) { x.brg = Date.now(); if (todSend('d:' + x.id, true, { i, dish }, () => todEat(p, x))) { todSay('todMateGo'); return; } todEat(p, x); }
async function todTableDone(p, i) { const T = todNorm(p); if (!T.dirty[i]) return; delete T.dirty[i]; await todStar(p, 1, 'table'); lgRefresh(); }
function todTableSend(p, i) { if (todSend('table:' + i, true, { i, wipe: 1 }, () => todTableDone(p, i)) === 1) todSay('todMateClean'); }
function todLgHelpTick(p, now) {                  // from todLgTick, once a second
  p.lg.tables.forEach(x => { if (!x || !x.tod || x.st !== 'wait') return;
    if (x.brg) { if (now - x.brg > TOD_FETCH) todEat(p, x); return; }
    if (now - Math.max(x.ts, x.ht || 0) > TOD_HINT + 6000 && !S.todPal && !S.todPt) { x.ht = now; const j = x.want.findIndex((f, k) => !x.made[k]); if (j >= 0) todHint(document.querySelector('#ttray [data-v="' + x.want[j] + '"]')); } });
  const b = document.querySelector('.thelp'); if (b && window.ROOM3D && ROOM3D.lgMateState) b.classList.toggle('busy', ROOM3D.lgMateState().i >= 0);
}

/* ---------- the helper can be tapped (room3d.js places the button on them) ---------- */
function todHelpBtn(roomEl, id, put) {
  roomEl.querySelectorAll('.thelp').forEach(e => e.remove()); if (!todMateOn(S.cur) || S.todMove) return;
  const b = document.createElement('button'); b.className = 'thelp'; b.dataset.act = 'todMate'; b.dataset.id = id; b.setAttribute('aria-label', t('todMateL')); b.innerHTML = '<span class="thb"></span>'; roomEl.appendChild(b); put(b);
}
const _tmBind = window.todBind;
window.todBind = (roomEl, A, H) => { _tmBind(roomEl, A); if (isTod() && S.view === 'shop' && !ROOM.edit && H) todHelpBtn(roomEl, 'tm', H); };
window.todLgBind = (roomEl, H) => { if (isTod() && S.view === 'lounge' && !S.lgArr) todHelpBtn(roomEl, 'tw', H); else roomEl.querySelectorAll('.thelp').forEach(e => e.remove()); };
