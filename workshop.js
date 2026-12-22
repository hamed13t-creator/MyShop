'use strict';
/* MyShop v39: the Little one's workshop 🖍️ (ages 3-5), opened from the big picture buttons.
   ✏️ Trace: follow a letter (English or Arabic), a number or a shape with a finger; a sloppy line still counts.
   🎨 Draw: free drawing; a drawing can be hung in the frame on the shop or lounge wall.
   🧩 Play: little exercises: how many?, find the same one, the big one / the small one.
   Stars are for finishing, not for being right; about 5 workshop stars a day, so the shop jobs stay the main way to earn. */
const WS_DAY = 5;
const WS_SETS = {
  abc: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  ar: 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split(' '),
  num: '1234567890'.split(''),
  shape: ['circle', 'square', 'triangle', 'star', 'heart'],
};
const WS_SETTABS = [['abc', 'A'], ['ar', 'ب'], ['num', '1'], ['shape', '⭐']];
const WS_COLS = ['#EF4444', '#F97316', '#FACC15', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#7C4A1E', '#111827'];
const WS_THINGS = [['apple', '🍎'], ['fish', '🐟'], ['star', '⭐'], ['balloon', '🎈'], ['chick', '🐥'], ['car', '🚗']];
const WS_SHAPES = [['●', 'circle'], ['■', 'square'], ['▲', 'triangle'], ['★', 'star'], ['♥', 'heart'], ['◆', 'diamond']];
const WS_ART_MAX = 8;

function wsNorm(p) {
  const T = todNorm(p);
  if (!isObj(T.ws)) T.ws = {};
  const W = T.ws; if (!isObj(W.tr)) W.tr = {}; W.lv = Math.max(0, W.lv | 0);
  if (!Array.isArray(T.art)) T.art = [];
  const d = new Date().toDateString(); if (!isObj(W.day) || W.day.d !== d) W.day = { d, n: 0 };
  return W;
}
async function wsStar(p, k) {                       // a finished job: a star (up to 5 a day), always praise
  const W = wsNorm(p); todConfetti();
  if (W.day.n < WS_DAY) { W.day.n++; await todStar(p, 1, k); todSay('wsGood'); }
  else { todAdd(p, k); await saveP(); todSay('wsDayDone'); }
}
const wsSt = () => S.ws || (S.ws = { tab: 'trace', set: 'abc' });

/* ---------- the screen ---------- */
function wsHtml(p) {
  const W = wsNorm(p), st = wsSt(), tabs = [['trace', '✏️'], ['draw', '🎨'], ['play', '🧩']];
  let main = '';
  if (st.tab === 'trace') {
    const L = WS_SETS[st.set], i = (W.tr[st.set] | 0) % L.length;
    main = '<div class="wstop">' + WS_SETTABS.map(([k, e]) => '<button class="ttab wsset' + (k === st.set ? ' sel' : '') + '" data-act="wsSet" data-v="' + k + '">' + e + '</button>').join('') +
      '<span class="wsgap"></span><button class="ttab" data-act="wsStep" data-d="-1" aria-label="' + t('wsPrev') + '"><span class="flip">⬅️</span></button><button class="ttab" data-act="wsSay" aria-label="' + t('wsSayL') + '">🔊</button><button class="ttab" data-act="wsStep" data-d="1" aria-label="' + t('wsNext') + '"><span class="flip">➡️</span></button><button class="ttab" data-act="wsClear" aria-label="' + t('wsClearL') + '">🧽</button></div>' +
      '<div class="wsbox"><canvas id="wscv" class="wscv" data-k="' + esc(st.set + ':' + i) + '"></canvas></div>';
  } else if (st.tab === 'draw') {
    const c = st.col || WS_COLS[4];
    main = '<div class="wstop wsarts">' + (W.day && p.tod.art.length ? p.tod.art.slice().reverse().map(a => '<button class="wsart' + (p.tod.hang === a.id ? ' sel' : '') + '" data-act="wsHang" data-id="' + a.id + '" aria-label="' + t('wsHangL') + '"><img src="' + a.url + '" alt=""></button>').join('') : '<span class="wsnone">🖼️</span>') + '</div>' +
      '<div class="wsdraw"><div class="wsbox"><canvas id="wscv" class="wscv paper"></canvas></div><div class="wspal">' +
      WS_COLS.map(k => '<button class="wsdot' + (k === c && !st.er ? ' sel' : '') + '" style="--d:' + k + '" data-act="wsCol" data-v="' + k + '" aria-label="' + k + '"></button>').join('') +
      '<button class="wsdot er' + (st.er ? ' sel' : '') + '" data-act="wsCol" data-v="er" aria-label="' + t('wsEraser') + '">🩹</button>' +
      '<button class="wsdot' + (st.big ? ' sel' : '') + '" data-act="wsSize" aria-label="' + t('wsSizeL') + '">' + (st.big ? '⬤' : '•') + '</button>' +
      '<button class="wsdot" data-act="wsClear" aria-label="' + t('wsClearL') + '">🧽</button>' +
      '<button class="wsdot ok" data-act="wsSave" aria-label="' + t('wsSaveL') + '">🖼️</button></div></div>';
  } else main = '<div class="wsplay" id="wsplay">' + wsPlayHtml(p) + '</div>';
  return '<div class="todalb todws" data-k="todws"><div class="tsttabs">' + tabs.map(([k, e]) => '<button class="ttab' + (k === st.tab ? ' sel' : '') + '" data-act="wsTab" data-v="' + k + '" aria-label="' + t('ws_' + k) + '">' + e + '</button>').join('') +
    '<span class="wsday" aria-label="' + t('wsDayL') + '">' + Array.from({ length: WS_DAY }, (_, i) => '<i class="' + (i < W.day.n ? 'on' : '') + '">⭐</i>').join('') + '</span></div>' +
    '<div class="wsmain">' + main + '</div><button class="tbig tclose" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button></div>';
}
function wsOpen() { sheet(wsHtml(S.cur)); setTimeout(wsMount, 30); }

/* ---------- a canvas a finger draws on ---------- */
function wsCanvas(cv, onEnd) {
  const box = cv.parentElement, r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(200, Math.floor(r.width)), h = Math.max(160, Math.floor(r.height));
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr;
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.lineCap = 'round'; g.lineJoin = 'round';
  const D = { w, h, g, ink: null, last: null, n: 0 };
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const line = (a, b) => { const st = wsSt(); g.globalCompositeOperation = D.erase ? 'destination-out' : 'source-over'; g.strokeStyle = D.color; g.lineWidth = D.size; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + .01, b[1]); g.stroke(); g.globalCompositeOperation = 'source-over';
    if (D.ink) { const q = D.ink; q.lineWidth = D.size / 4; q.beginPath(); q.moveTo(a[0] / 4, a[1] / 4); q.lineTo(b[0] / 4 + .01, b[1] / 4); q.stroke(); } D.n++; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } D.last = pt(e); line(D.last, D.last); });
  cv.addEventListener('pointermove', e => { if (!D.last) return; const q = pt(e); line(D.last, q); D.last = q; });
  const up = () => { if (!D.last) return; D.last = null; if (onEnd) onEnd(D); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv._ws = D; return D;
}

/* ---------- ✏️ trace ---------- */
function wsShape(g, k, w, h) {                  // the path of a shape in a w x h box
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * .36; g.beginPath();
  if (k === 'circle') g.arc(cx, cy, R, 0, Math.PI * 2);
  else if (k === 'square') g.rect(cx - R, cy - R, 2 * R, 2 * R);
  else if (k === 'triangle') { g.moveTo(cx, cy - R); g.lineTo(cx + R * 1.1, cy + R * .85); g.lineTo(cx - R * 1.1, cy + R * .85); g.closePath(); }
  else if (k === 'star') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .45 : R * 1.05; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); }
  else { g.moveTo(cx, cy + R); g.bezierCurveTo(cx - R * 1.6, cy - R * .2, cx - R * .6, cy - R * 1.3, cx, cy - R * .45); g.bezierCurveTo(cx + R * .6, cy - R * 1.3, cx + R * 1.6, cy - R * .2, cx, cy + R); g.closePath(); }
}
function wsGuide(g, set, k, w, h, col, mask) {   // the thing to follow: grey, with a dotted middle line (mask: the same, filled for the check)
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (set === 'shape') { wsShape(g, k, w, h); g.strokeStyle = col; g.lineWidth = Math.min(w, h) * .11; g.stroke(); if (!mask) { g.setLineDash([2, 14]); g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.stroke(); } }
  else {
    const fs = Math.min(h * .82, w * .7); g.font = '900 ' + Math.round(fs) + 'px system-ui, "Noto Naskh Arabic", "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = fs * .05; g.fillText(k, w / 2, h / 2 + fs * .04); g.strokeText(k, w / 2, h / 2 + fs * .04);
    if (!mask) { g.setLineDash([2, 12]); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.strokeText(k, w / 2, h / 2 + fs * .04); }
  }
  g.restore();
}
function wsTraceMount(cv) {
  const st = wsSt(), L = WS_SETS[st.set], W = wsNorm(S.cur), k = L[(W.tr[st.set] | 0) % L.length];
  const D = wsCanvas(cv, wsTraceCheck);
  const bg = document.createElement('canvas'); bg.width = D.w; bg.height = D.h; wsGuide(bg.getContext('2d'), st.set, k, D.w, D.h, '#D6DCE8');
  cv.style.backgroundImage = 'url(' + bg.toDataURL() + ')'; cv.style.backgroundSize = '100% 100%';
  const m = document.createElement('canvas'); m.width = Math.ceil(D.w / 4); m.height = Math.ceil(D.h / 4); const mg = m.getContext('2d'); mg.scale(.25, .25); wsGuide(mg, st.set, k, D.w, D.h, '#000', true);
  const ink = document.createElement('canvas'); ink.width = m.width; ink.height = m.height; D.ink = ink.getContext('2d'); D.ink.lineCap = 'round'; D.ink.strokeStyle = '#000';
  D.mask = mg.getImageData(0, 0, m.width, m.height).data; D.inkC = ink; D.k = k; D.set = st.set;
  D.color = WS_COLS[(W.tr[st.set] | 0) % 7]; D.size = Math.max(22, Math.min(D.w, D.h) * .085); D.done = false;
  setTimeout(() => wsSayItem(st.set, k, 'wsTraceSay'), 250);
}
function wsCover(D) {                            // how much of the guide is coloured, and how much colour is off it
  const ink = D.ink.getImageData(0, 0, D.inkC.width, D.inkC.height).data, M = D.mask; let m = 0, c = 0, o = 0;
  for (let i = 3; i < M.length; i += 4) { const a = M[i] > 40, b = ink[i] > 40; if (a) { m++; if (b) c++; } else if (b) o++; }
  return { cov: m ? c / m : 0, out: c ? o / c : 9 };
}
async function wsTraceCheck(D) {
  if (D.done) return; const r = wsCover(D);
  if (r.cov < .6) return;
  if (r.out > 2.2) { todSay('wsFollow'); return; }     // colouring the whole page is not tracing
  D.done = true; const p = S.cur, W = wsNorm(p); W.tr[D.set] = (W.tr[D.set] | 0) + 1;
  sfx.star(); wsSayItem(D.set, D.k, null); await wsStar(p, 'traced');
  setTimeout(() => { if ($('#wscv') && S.ws.tab === 'trace') { sheet(wsHtml(p)); setTimeout(wsMount, 30); } }, 1800);
}
function wsItemName(set, k) { return set === 'shape' ? t('wsSh_' + k) : k; }
function wsSayItem(set, k, pre) {
  const name = wsItemName(set, k), lang = set === 'ar' ? 'ar' : set === 'abc' ? 'en' : S.lang;
  if (pre) todBubble(t(pre) + ' ' + name); else todBubble(name);
  if (pre) todVoice(t(pre), S.lang); todVoice(name, lang, !!pre);
}

/* ---------- 🎨 draw ---------- */
function wsDrawMount(cv) {
  const st = wsSt(), D = wsCanvas(cv, null);
  D.g.fillStyle = '#FFFFFF'; D.g.fillRect(0, 0, D.w, D.h);
  D.color = st.col || WS_COLS[4]; D.erase = false; if (st.er) { D.color = '#FFFFFF'; }
  D.size = st.big ? 26 : 9;
  if (st.keep) { const img = new Image(); img.onload = () => D.g.drawImage(img, 0, 0, D.w, D.h); img.src = st.keep; st.keep = null; }
}
function wsInk(D) {                              // how much of the paper has colour on it
  const s = document.createElement('canvas'); s.width = 64; s.height = 40; const g = s.getContext('2d'); g.drawImage(D.g.canvas, 0, 0, 64, 40);
  const d = g.getImageData(0, 0, 64, 40).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 235 || d[i + 1] < 235 || d[i + 2] < 235) n++; return n / (64 * 40);
}
function wsArtUrl(D) { const s = document.createElement('canvas'), w = 360, h = Math.round(360 * D.h / D.w); s.width = w; s.height = h; const g = s.getContext('2d'); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.drawImage(D.g.canvas, 0, 0, w, h); return s.toDataURL('image/jpeg', .72); }

/* the drawing in the frame on the wall (the shop's frame and the lounge's frame) */
function wsArtLoad(p) {
  const T = p && p.tod, a = T && Array.isArray(T.art) && T.art.find(x => x.id === T.hang);
  if (!a || !isTod(p)) { if (window.TOD_ART) { window.TOD_ART = null; if (['shop', 'lounge'].includes(S.view)) render(); } return; }
  if (window.TOD_ART && TOD_ART.id === a.id) return;
  const img = new Image(); img.onload = () => { window.TOD_ART = { id: a.id, img }; if (['shop', 'lounge'].includes(S.view)) render(); }; img.src = a.url;
}
async function wsHangIt(p, id) {
  const T = todNorm(p); T.hang = id;
  const x = todList(p).find(q => q.id === 'frame' && (q.k === 'i' || q.k === 'l'));   // a frame on this room's wall (free: it holds the child's own drawing)
  let ok = true; if (x) { T.own[x.k + ':' + x.id] = 1; if (!todIn(p, x)) ok = await todPut(p, x); }
  await saveP(); wsArtLoad(p);
  if (!ok) { sfx.err(); todSay('todFull'); return false; }
  sfx.whoosh(); todSay('wsHung'); return true;
}

/* ---------- 🧩 play: three little questions make a round ---------- */
function wsQ(p) {                                // the next question (a bit harder as the child plays more rounds)
  const W = wsNorm(p), lv = W.lv, kinds = ['count', 'same', 'size'], kind = kinds[(S.wsQn | 0) % 3], R = n => Math.floor(Math.random() * n);
  if (kind === 'count') {
    const max = Math.min(10, 3 + lv), n = 1 + R(max), th = WS_THINGS[R(WS_THINGS.length)], opts = new Set([n]);
    while (opts.size < 3) { const o = Math.max(1, Math.min(max + 1, n + R(5) - 2)); opts.add(o); if (opts.size < 3 && max <= 3) opts.add(opts.size + n); }
    return { kind, n, th, opts: [...opts].sort(() => Math.random() - .5) };
  }
  if (kind === 'same') {
    const cols = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B', '#A855F7'], s = WS_SHAPES[R(lv > 2 ? 6 : 4)], c = cols[R(5)];
    const opts = [{ s: s[0], c, ok: 1 }];
    while (opts.length < 3) { const o = lv > 4 && Math.random() < .5 ? { s: s[0], c: cols.filter(q => q !== c)[R(4)] } : { s: WS_SHAPES.filter(q => q[0] !== s[0])[R(5)][0], c }; if (!opts.some(q => q.s === o.s && q.c === o.c)) opts.push(o); }
    return { kind, s: s[0], c, name: s[1], opts: opts.sort(() => Math.random() - .5) };
  }
  const th = WS_THINGS[R(WS_THINGS.length)], big = Math.random() < .5, a = R(2);
  return { kind, th, big, a, gap: lv > 3 ? 1.5 : 2.2 };
}
function wsPlayHtml(p) {
  const q = S.wsQ || (S.wsQ = wsQ(p)), dots = '<div class="wsdots">' + [0, 1, 2].map(i => '<i class="' + (i < (S.wsQn | 0) % 3 || (S.wsDone && i < 3) ? 'on' : '') + '">⭐</i>').join('') + '</div>';
  if (q.kind === 'count') return dots + '<div class="wsq"><div class="wsthings">' + Array.from({ length: q.n }, () => '<span>' + q.th[1] + '</span>').join('') + '</div></div>' +
    '<div class="wsans">' + q.opts.map(n => '<button class="wsa num" data-act="wsAns" data-v="' + n + '">' + bdi(String(n)) + '</button>').join('') + '</div>';
  if (q.kind === 'same') return dots + '<div class="wsq"><span class="wsbig" style="color:' + q.c + '">' + q.s + '</span></div>' +
    '<div class="wsans">' + q.opts.map((o, i) => '<button class="wsa" data-act="wsAns" data-v="' + i + '"><span style="color:' + o.c + '">' + o.s + '</span></button>').join('') + '</div>';
  const sz = i => (i === q.a) === q.big ? 1 : 1 / q.gap;
  return dots + '<div class="wsq"></div><div class="wsans wsz">' + [0, 1].map(i => '<button class="wsa sz" data-act="wsAns" data-v="' + i + '"><span style="font-size:' + Math.round(96 * sz(i)) + 'px">' + q.th[1] + '</span></button>').join('') + '</div>';
}
function wsAsk(p) {
  const q = S.wsQ; if (!q) return;
  if (q.kind === 'count') todSay('wsCount', { x: t('wsT_' + q.th[0]) });
  else if (q.kind === 'same') todSay('wsSame');
  else todSay(q.big ? 'wsBig' : 'wsSmall');
}
function wsPlayPaint(p) { const b = $('#wsplay'); if (b) b.innerHTML = wsPlayHtml(p); }

/* ---------- mounting the canvas after the screen is drawn ---------- */
function wsMount() {
  const cv = $('#wscv'), st = wsSt(); if (!$('.todws')) return;
  if (st.tab === 'trace' && cv) wsTraceMount(cv);
  else if (st.tab === 'draw' && cv) { wsDrawMount(cv); }
  else if (st.tab === 'play') { if (!S.wsQ) S.wsQ = wsQ(S.cur); wsPlayPaint(S.cur); setTimeout(() => wsAsk(S.cur), 250); }
}

Object.assign(ACT, {
  todWs() { S.todPal = false; S.todMove = false; S.todSel = null; if (typeof todRef === 'function') todRef(); S.wsQ = null; S.wsQn = 0; S.wsDone = false; wsOpen(); if (wsSt().tab !== 'trace' && wsSt().tab !== 'play') todSay('wsDrawSay'); },
  wsTab(d) { const st = wsSt(); if (st.tab === 'draw') wsKeep(); st.tab = d.v; sfx.tick(); if (d.v === 'play') { S.wsQ = null; S.wsQn = 0; S.wsDone = false; } wsOpen(); if (d.v === 'draw') todSay('wsDrawSay'); },
  wsSet(d) { wsSt().set = d.v; sfx.tick(); wsOpen(); },
  wsStep(d) { const p = S.cur, W = wsNorm(p), st = wsSt(), n = WS_SETS[st.set].length; W.tr[st.set] = (((W.tr[st.set] | 0) + (+d.d)) % n + n) % n; sfx.tick(); saveP(); wsOpen(); },
  wsSay() { const cv = $('#wscv'), D = cv && cv._ws; if (D && D.k) wsSayItem(D.set, D.k, null); },
  wsClear() { const st = wsSt(); st.keep = null; sfx.whoosh(); wsOpen(); },
  wsCol(d) { const st = wsSt(), cv = $('#wscv'), D = cv && cv._ws; if (d.v === 'er') st.er = true; else { st.er = false; st.col = d.v; } sfx.tick();
    if (D) { D.color = st.er ? '#FFFFFF' : st.col; } document.querySelectorAll('.wspal .wsdot[data-act=wsCol]').forEach(b => b.classList.toggle('sel', st.er ? b.dataset.v === 'er' : b.dataset.v === st.col)); },
  wsSize(d, el) { const st = wsSt(), cv = $('#wscv'), D = cv && cv._ws; st.big = !st.big; if (D) D.size = st.big ? 26 : 9; sfx.tick(); if (el) { el.textContent = st.big ? '⬤' : '•'; el.classList.toggle('sel', st.big); } },
  async wsSave() {                              // keep the drawing and hang it on the wall (a star for a finished drawing)
    const p = S.cur, cv = $('#wscv'), D = cv && cv._ws; if (!D) return;
    if (wsInk(D) < .02) { sfx.tick(); todSay('wsMore'); return; }
    const T = todNorm(p); wsNorm(p); const a = { id: uid(), url: wsArtUrl(D), ts: Date.now() };
    T.art.push(a); while (T.art.length > WS_ART_MAX) { const i = T.art.findIndex(x => x.id !== T.hang && x.id !== a.id); T.art.splice(i < 0 ? 0 : i, 1); }
    await wsHangIt(p, a.id); await wsStar(p, 'drawn'); wsSt().keep = null; sheet(wsHtml(p)); setTimeout(wsMount, 30);
  },
  async wsHang(d) { const p = S.cur; wsKeep(); await wsHangIt(p, d.id); sheet(wsHtml(p)); setTimeout(wsMount, 30); },
  async wsAns(d, el) {
    const p = S.cur, q = S.wsQ; if (!q || S.wsLock || (q.kind === 'same' && !q.opts[+d.v]) || (q.kind === 'count' && !q.opts.includes(+d.v))) return;   // a button from the last question
    const ok = q.kind === 'count' ? +d.v === q.n : q.kind === 'same' ? !!q.opts[+d.v].ok : ((+d.v === q.a) === q.big);
    if (q.kind === 'count') todVoice(String(+d.v), S.lang);
    if (!ok) { sfx.tick(); if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } setTimeout(() => todSay('wsTry'), 500); return; }
    sfx.pop(); if (el) el.classList.add('right'); S.wsLock = true; S.wsQn = (S.wsQn | 0) + 1;
    setTimeout(async () => {
      S.wsLock = false; if (!$('#wsplay')) return;
      if (S.wsQn % 3 === 0) { const W = wsNorm(p); W.lv = Math.min(8, W.lv + 1); S.wsDone = true; wsPlayPaint(p); await wsStar(p, 'solved'); S.wsDone = false; }
      S.wsQ = wsQ(p); setTimeout(() => { wsPlayPaint(p); wsAsk(p); }, S.wsQn % 3 === 0 ? 1500 : 200);
    }, 700);
  },
});
function wsKeep() { const cv = $('#wscv'), D = cv && cv._ws; if (D && wsSt().tab === 'draw' && D.n) wsSt().keep = D.g.canvas.toDataURL('image/png'); }   // a drawing in progress survives switching tabs
