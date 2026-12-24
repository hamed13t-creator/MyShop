'use strict';
/* v45: for the parents: safe copies of the game (kept on this device by themselves), one child's save as a file for
   another phone, "I already have a save" on a new phone, and the page that shows what a child played and practised.
   Everything stays on this device; the files go only where the parent sends them. */
const APP_VER = 'v46.2';

/* ==================== 1. copies ==================== */
/* A copy is one meta record 'copy:<id>'; the list 'copies' says what there is: { k, ts, why, ver, names }.
   why: day = once a day (the last 3), upd = before a new version of the app (the last 2), pre = before a restore (the last 1),
   del = one child, kept when the profile is deleted (30 days, the last 4). The PIN is never in a copy. */
const COPY_KEEP = { day: 3, upd: 2, pre: 1, del: 4 }, COPY_DEL_DAYS = 30;
async function snapData(pid) {                    // everything, or only one child's things
  const d = { app: 'myshop', v: 5, ts: Date.now(), ver: APP_VER, meta: { rates: S.rates } };
  if (pid) { d.one = 1; d.meta = {}; const p = await DB.get('profiles', pid); d.profiles = p ? [p] : []; for (const s of STORES.slice(1)) d[s] = await DB.byPid(s, pid); } else for (const s of STORES) d[s] = await DB.all(s);
  return d;
}
async function copyMake(why, data) {
  data = data || await snapData(); if (!data.profiles.length) return null;
  const k = 'copy:' + uid(), e = { k, ts: Date.now(), why, ver: S.lastVer || APP_VER, names: data.profiles.map(p => [p.id, p.name, p.mascot]) };
  let L = (await getMeta('copies', [])).filter(x => isObj(x)), drop = [];
  L.unshift(e);
  for (const w of Object.keys(COPY_KEEP)) L.filter(x => x.why === w).forEach((x, i) => { if (i >= COPY_KEEP[w] || (w === 'del' && Date.now() - x.ts > COPY_DEL_DAYS * 864e5)) drop.push(x.k); });
  L = L.filter(x => !drop.includes(x.k));
  try { await DB.multi(['meta'], os => { os.meta.put({ k, v: data }); os.meta.put({ k: 'copies', v: L }); drop.forEach(q => os.meta.delete(q)); }); }
  catch (err) { console.warn('copy', err && err.name); return null; }      // a full phone: the game goes on without this copy
  S.copies = L; return e;
}
/* at the start of the app: the first look of the day, or of a new version, keeps a copy of how things were */
async function copyDaily() {
  try {
    S.copies = await getMeta('copies', []); S.lastVer = await getMeta('lastVer', '');
    if (S.profiles.length) {
      if (S.lastVer !== APP_VER) await copyMake('upd');
      else if (!S.copies.some(x => x.why !== 'del' && dkey(new Date(x.ts)) === dkey())) await copyMake('day');
    }
    if (S.lastVer !== APP_VER) { S.lastVer = APP_VER; await setMeta('lastVer', APP_VER); }
    if (S.view === 'parent') render();
  } catch (e) { console.warn('copy', e && e.name); }
}
/* one child's data comes in: a new child, instead of the one with the same id, or beside it as a second child */
async function childIn(d, id, both) {
  let R = { profiles: d.profiles.filter(p => p.id === id) }; if (!R.profiles.length) return false;
  STORES.slice(1).forEach(s => { R[s] = (d[s] || []).filter(x => x.pid === id); });
  if (both) {                                     // every id gets a new one, everywhere it is written
    const ids = new Map(); STORES.forEach(s => R[s].forEach(x => ids.set(x.id, uid())));
    R = JSON.parse(JSON.stringify(R), (k, v) => { if (typeof v === 'string' && ids.has(v)) return ids.get(v); if (isObj(v)) for (const q of Object.keys(v)) if (ids.has(q)) { v[ids.get(q)] = v[q]; delete v[q]; } return v; });
    R.profiles[0].created = Date.now(); R.profiles[0].name = (String(R.profiles[0].name).slice(0, 17) + ' 2');
  }
  const old = {}; if (!both) for (const s of STORES.slice(1)) old[s] = (await DB.byPid(s, id)).map(x => x.id);
  await DB.multi(STORES, os => { for (const s of STORES) { (old[s] || []).forEach(q => os[s].delete(q)); R[s].forEach(x => os[s].put(x)); } });
  S.profiles = (await DB.all('profiles')).map(normProfile).sort((a, b) => a.created - b.created);
  return true;
}
const copyDate = ts => new Date(ts).toLocaleString(LOC(), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const COPY_E = { day: '📅', upd: '✨', pre: '↩️', del: '🗑️' };
function copiesHtml() {
  const L = (S.copies || []).filter(x => x.why !== 'del'), D = (S.copies || []).filter(x => x.why === 'del' && !S.profiles.some(p => p.id === (x.names[0] || [])[0]));
  const row = x => '<button class="cprow" data-act="copyOpen" data-k="' + esc(x.k) + '"><i>' + COPY_E[x.why] + '</i><span class="gr"><b>' + (x.why === 'del' ? esc((x.names[0] || [])[1] || '') : copyDate(x.ts)) + '</b><small>' + (x.why === 'del' ? t('cpDel', { d: copyDate(x.ts) }) : t('cp_' + x.why, { v: esc(x.ver || '') })) + '</small></span><span class="cpgo">' + t('cpBack') + '</span></button>';
  return '<h3 class="sech">🛟 ' + t('cpT') + '</h3><p class="muted small">' + t('cpH') + '</p>' + (L.length ? L.map(row).join('') : '<p class="muted small">' + t('cpNone') + '</p>') + (D.length ? '<h3 class="sech">🗑️ ' + t('cpDelT') + '</h3>' + D.map(row).join('') : '');
}
const kidRow = (n, act, extra, label) => '<div class="prow">' + mas(n[2], 36) + '<b class="gr">' + esc(n[1]) + '</b><button class="btn sm" style="width:auto;margin:0" data-act="' + act + '" ' + extra + '>' + label + '</button></div>';

/* ---------- files: one child for another phone; a file coming in ---------- */
async function shareJson(data, name) {
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  try { const f = new File([blob], name, { type: 'application/json' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return true; } }
  catch (e) { if (e && e.name === 'AbortError') return false; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast(t('saved'), '💾'); return true;
}
function importData(d) {                          // a backup file was chosen (its shape is checked before anything changes)
  if (!isObj(d) || d.app !== 'myshop' || !Array.isArray(d.profiles) || !backupOk(d) || !d.profiles.length) throw new Error('bad');
  S.inData = d;
  if (d.one) { kidInAsk(d, d.profiles[0].id); return; }
  if (!S.profiles.length) { restoreData(d); return; }
  confirmBox('restoreQ', 'restore', async () => { await copyMake('pre'); return restoreData(d); }, t('restoreWarn') + '<br><small class="muted">' + t('cpPreH') + '</small>', true);
}
function kidInAsk(d, id) {                        // the child is new here: added; already here: which one stays?
  const p = d.profiles.find(x => x.id === id), here = S.profiles.find(x => x.id === id); if (!p) return;
  if (!here) { kidInDo(id, false); return; }
  const line = x => t('level', { n: level(x) }) + ' · ' + t('sold') + ': ' + ((x.st && x.st.sold) || 0);
  sheet('<h2>' + t('kidInQ', { n: esc(p.name) }) + '</h2><div class="kidcmp"><div><small>' + t('kidHere') + '</small>' + mas(here.mascot, 46) + '<b>' + esc(here.name) + '</b><small>' + line(here) + '</small></div><i class="flip">➜</i><div><small>' + t('kidFile') + '</small>' + mas(p.mascot, 46) + '<b>' + esc(p.name) + '</b><small>' + line(normProfile(JSON.parse(JSON.stringify(p)))) + '</small></div></div>' +
    '<div class="stack"><button class="btn red" data-act="kidIn" data-id="' + esc(id) + '" data-v="one">' + t('kidRep') + '</button><button class="btn" data-act="kidIn" data-id="' + esc(id) + '" data-v="both">' + t('kidBoth') + '</button><button class="btn ghost" data-act="closeSheet">' + t('cancel') + '</button></div>');
}
async function kidInDo(id, both) {
  const d = S.inData, here = S.profiles.some(x => x.id === id); closeSheet(); if (!d) return;
  if ((both || !here) && S.profiles.length >= MAX_PROFILES) { toast(t('maxProfiles'), '✋'); return; }
  try {
    if (!backupOk(d)) throw new Error('bad'); if (here && !both) await copyMake('pre');
    if (!(await childIn(d, id, both))) throw new Error('bad');
  } catch (e) { console.error(e); toast(t('restoreFail'), '⚠️'); sfx.err(); return; }
  S.inData = null; sfx.star(); toast(t('kidInOk'), '✅'); if (S.view !== 'setup') setView(S.view === 'parent' ? 'parent' : 'picker'); else { toast(t('kidPin'), '🔒'); render(); }
}
Object.assign(ACT, {
  async copyOpen(d) {
    const e = (S.copies || []).find(x => x.k === d.k), v = e && await getMeta(e.k, null); if (!v) { toast(t('restoreFail'), '⚠️'); return; }
    S.inData = v; if (e.why === 'del') { kidInAsk(v, v.profiles[0].id); return; }
    sheet('<h2>' + COPY_E[e.why] + ' ' + copyDate(e.ts) + '</h2><p class="muted small">' + t('cpOneH') + '</p>' + e.names.map(n => kidRow(n, 'copyKid', 'data-id="' + esc(n[0]) + '"', t('cpBack'))).join('') +
      '<button class="btn red big" data-act="copyAll">' + t('cpAll') + '</button><button class="btn ghost big" data-act="closeSheet">' + t('cancel') + '</button>');
  },
  copyKid(d) { const x = S.inData && S.inData.profiles.find(p => p.id === d.id); if (!x) return; if (!S.profiles.some(p => p.id === d.id)) return kidInDo(d.id, false); kidInAsk(S.inData, d.id); },
  copyAll() { const d = S.inData; if (d) confirmBox('restoreQ', 'restore', async () => { await copyMake('pre'); await restoreData(d); await copyDaily(); }, t('cpAllH'), true); },
  kidIn(d) { return kidInDo(d.id, d.v === 'both'); },
  async kidOut(d) { const p = S.profiles.find(x => x.id === d.id); if (p) await shareJson(await snapData(d.id), 'myshop-' + (String(p.name).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'child') + '-' + dkey() + '.json'); },
  inHelp() { sheet('<h2>📲 ' + t('mvT') + '</h2><ol class="mvl"><li>' + t('mv1') + '</li><li>' + t('mv2') + '</li><li>' + t('mv3') + '</li></ol><button class="btn big" data-act="closeSheet">' + t('ok') + '</button>'); }
});
const _faDel = ACT.delProfile;
ACT.delProfile = function (d) {                    // a deleted child can come back for 30 days
  const p = S.profiles.find(x => x.id === d.id); _faDel.call(ACT, d); const go = S.cb; if (!go || !p) return;
  S.cb = async () => { await copyMake('del', await snapData(p.id)); await go(); render(); };
  const q = $('#ov .sheet p'); if (q) q.insertAdjacentHTML('afterend', '<p class="muted small">🛟 ' + t('cpDelH', { n: COPY_DEL_DAYS }) + '</p>');
};
const _faSetup = ACT.setupDone;                     // the PIN is chosen after a child came in from a file: on to the profiles
ACT.setupDone = async function () { await _faSetup.apply(ACT, arguments); if (S.pin && S.profiles.length && S.view === 'pform') { S.draft = null; setView('picker'); } };

/* ==================== 2. what the child did, day by day ==================== */
/* p.log['2026-12-22'] = { m: seconds played, a: { sum: [right, asked] }, s: customers served, l: lounge tables, e: money earned, v: saved, j: { fed: 2 } } ; 35 days */
const LOG_DAYS = 35, PLAY_IDLE = 120000, PLAY_TICK = 15000;
function logDay(p) {
  if (!isObj(p.log)) p.log = {};
  const k = dkey(); if (!isObj(p.log[k])) { p.log[k] = { m: 0 }; Object.keys(p.log).sort().slice(0, -LOG_DAYS).forEach(q => delete p.log[q]); }
  return p.log[k];
}
let playAt = Date.now(), playN = 0;
['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, () => { playAt = Date.now(); }, true));
function playTick() {                              // only while the game is on the screen and somebody touched it in the last 2 minutes
  const p = S.cur; if (!p || document.hidden || Date.now() - playAt > PLAY_IDLE) return;
  logDay(p).m += PLAY_TICK / 1000; if (++playN % 4 === 0 && !S.busy && !S.ordering) saveP().catch(() => {});
}
setInterval(playTick, PLAY_TICK);
const _faQrec = qrec; qrec = function (p, type, ok) { const r = _faQrec.apply(this, arguments), d = logDay(p), a = d.a = d.a || {}, q = a[type] = a[type] || [0, 0]; q[1]++; if (ok) q[0]++; return r; };
const _faTod = todAdd; todAdd = function (p, k, n) { const r = _faTod.apply(this, arguments), d = logDay(p), j = d.j = d.j || {}; j[k] = (j[k] | 0) + (n || 1); return r; };
const _faEarn = earn; earn = function (p, amt, kind) {
  const s0 = (p.jars && p.jars.save) || 0, r = _faEarn.apply(this, arguments); if (!(r > 0) || (kind !== 'sale' && kind !== 'lgsale' && kind !== 'tip' && kind !== 'lgtip')) return r;
  const d = logDay(p); if (kind === 'sale') d.s = (d.s | 0) + 1; else if (kind === 'lgsale') d.l = (d.l | 0) + 1; d.e = rnd((d.e || 0) + r); d.v = rnd((d.v || 0) + Math.max(0, p.jars.save - s0)); return r;
};

/* ---------- a week of one child ---------- */
const weekDays = off => Array.from({ length: 7 }, (_, i) => addDays(dkey(), i - 6 - (off || 0) * 7));
function weekSum(p, off) {
  const L = isObj(p.log) ? p.log : {}, W = { m: 0, days: 0, s: 0, l: 0, e: 0, v: 0, a: {}, j: {}, ok: 0, n: 0, bars: [] };
  for (const k of weekDays(off)) {
    const d = isObj(L[k]) ? L[k] : {}; W.bars.push({ k, m: Math.round((d.m || 0) / 60) }); W.m += d.m || 0; if (d.m >= 30 || d.s || d.n) W.days++;
    W.s += d.s | 0; W.l += d.l | 0; W.e += d.e || 0; W.v += d.v || 0;
    Object.keys(d.a || {}).forEach(q => { const x = W.a[q] = W.a[q] || [0, 0]; x[0] += d.a[q][0]; x[1] += d.a[q][1]; W.ok += d.a[q][0]; W.n += d.a[q][1]; });
    Object.keys(d.j || {}).forEach(q => { W.j[q] = (W.j[q] | 0) + d.j[q]; });
  }
  return W;
}
const minTxt = m => m >= 60 ? t('faHM', { h: Math.floor(m / 60), m: m % 60 }) : t('faMin', { n: m });
const SK_ALL = ['sum', 'change', 'pct', 'profit', 'invoice', 'exch', 'plan'], SK_E = { sum: '➕', change: '🪙', pct: '％', profit: '📈', invoice: '🧾', exch: '💱', plan: '📦' };
const skGrade = pc => pc >= 80 ? ['good', '✓', 'faGood'] : pc >= 55 ? ['mid', '↗', 'faMid'] : ['low', '!', 'faLow'];
function weekChart(W) {                            // one bar a day; the number stands on the longest day and on the day that was tapped
  const top = Math.max(10, ...W.bars.map(b => b.m)), step = top <= 10 ? 5 : top <= 30 ? 10 : top <= 60 ? 20 : top <= 120 ? 30 : 60, max = Math.ceil(top / step) * step, hi = W.bars.reduce((a, b, i) => b.m > W.bars[a].m ? i : a, 0);
  const lines = []; for (let v = 0; v <= max; v += step) lines.push('<i class="wkl" style="bottom:' + v / max * 100 + '%"><em>' + bdi(String(v)) + '</em></i>');
  return '<figure class="wkc" aria-label="' + t('faChart') + '"><figcaption>' + t('faChart') + '</figcaption><div class="wkp">' + lines.join('') + '<div class="wkb">' +
    W.bars.map((b, i) => '<button data-act="wkBar" data-i="' + i + '" class="' + (i === hi && b.m ? 'on' : '') + '" aria-label="' + dlabel(b.k) + ': ' + minTxt(b.m) + '"><span class="wkt">' + minTxt(b.m) + '</span><i style="height:' + (b.m ? Math.max(2, b.m / max * 100) : 0) + '%"></i></button>').join('') + '</div></div>' +
    '<div class="wkx">' + W.bars.map((b, i) => '<span class="' + (i === 6 ? 'now' : '') + '">' + dlabel(b.k, { weekday: 'short' }) + '</span>').join('') + '</div></figure>';
}
function faTips(p, W, tod) {                       // one or two plain sentences the parent can use
  const out = [], a = Object.keys(W.a).filter(k => W.a[k][1] >= 3).map(k => [k, W.a[k][0] / W.a[k][1]]).sort((x, y) => x[1] - y[1]);
  if (tod) { const jobs = Object.keys(W.j); if (!jobs.some(k => ['traced', 'drawn', 'solved'].includes(k))) out.push('✏️ ' + t('faTipWs')); else out.push('👏 ' + t('faTipTod')); return out; }
  if (a.length && a[0][1] < .7) out.push('🌱 ' + t('faTipLow', { s: t('sk_' + a[0][0]) }) + ' ' + t('faHow_' + a[0][0]));
  if (a.length && a[a.length - 1][1] >= .8) out.push('🌟 ' + t('faTipHigh', { s: t('sk_' + a[a.length - 1][0]) }));
  const h = lvlHint(p); if (h) out.push('🎓 ' + t('hint_' + h));
  if (!W.n && W.m > 600) out.push('🧮 ' + t('faTipNoQ'));
  return out;
}
function weekHtml(p) {
  const tod = isTod(p), W = weekSum(p), V = weekSum(p, 1), m = Math.round(W.m / 60), m0 = Math.round(V.m / 60);
  const tile = (e, v, l, s) => '<div class="fat"><small>' + e + ' ' + l + '</small><b>' + v + '</b><em>' + (s || '') + '</em></div>';
  const diff = m0 ? (m === m0 ? t('faSame') : t(m > m0 ? 'faMore' : 'faLess', { t: minTxt(Math.abs(m - m0)) })) : '';
  const jobsN = Object.values(W.j).reduce((a, b) => a + b, 0), served = tod ? W.j.served | 0 : W.s + W.l;
  const tiles = '<div class="fatiles">' + tile('⏱️', minTxt(m), t('faTime'), diff) + tile('📅', bdi(W.days + ' / 7'), t('faDays'), '') +
    (tod ? tile('⭐', bdi(String(jobsN)), t('faJobs'), '') : tile('🧮', W.n ? bdi(Math.round(W.ok / W.n * 100) + '%') : '–', t('faRight'), W.n ? t('faOf', { n: W.n }) : '')) + tile('🛍️', bdi(String(served)), t('faServed'), '') + '</div>';
  const rows = SK_ALL.filter(k => W.a[k] && W.a[k][1]).map(k => { const [ok, n] = W.a[k], pc = Math.round(ok / n * 100), g = skGrade(pc), o = V.a[k], pc0 = o && o[1] >= 3 ? Math.round(o[0] / o[1] * 100) : null, up = pc0 == null || n < 3 ? '' : pc - pc0 >= 5 ? '▲' : pc0 - pc >= 5 ? '▼' : '=';
    return '<div class="fask"><span class="fasn"><i>' + SK_E[k] + '</i>' + t('sk_' + k) + '</span><div class="fabar" role="img" aria-label="' + pc + '%"><i style="width:' + pc + '%"></i></div><b>' + bdi(pc + '%') + '</b><small>' + t('faOf', { n }) + (up ? ' · ' + (up === '=' ? t('faSame') : up + ' ' + bdi(Math.abs(pc - pc0) + '%')) : '') + '</small><span class="fag ' + g[0] + '"><i>' + g[1] + '</i>' + t(g[2]) + '</span></div>'; }).join('');
  const jobs = tod ? '<div class="fajobs">' + (TOD_JOBS.filter(([k]) => W.j[k]).map(([k, e]) => '<span><i>' + e + '</i><b>' + bdi(String(W.j[k])) + '</b><small>' + t('faJ_' + k) + '</small></span>').join('') || '<p class="muted small">' + t('faNothing') + '</p>') + '</div>' : '';
  const tips = faTips(p, W, tod);
  return '<h2>📊 ' + esc(p.name) + ' · ' + t('skillsT') + '</h2><p class="muted small">' + t('faWeek', { a: dlabel(weekDays()[0], { day: 'numeric', month: 'short' }), b: dlabel(dkey(), { day: 'numeric', month: 'short' }) }) + '</p>' + tiles + weekChart(W) +
    '<h3 class="sech">' + t(tod ? 'faDid' : 'faPract') + '</h3>' + (tod ? jobs : rows || '<p class="muted small">' + t('faNothing') + '</p>') + tips.map(x => '<div class="hintbox">' + x + '</div>').join('') +
    (tod || !(W.e > 0) ? '' : '<h3 class="sech">' + t('faMoney') + '</h3><div class="tot"><span>🪙 ' + t('faEarned') + '</span><b>' + money(W.e, p.currency) + '</b></div><div class="tot"><span>🏦 ' + t('faSaved') + '</span><b>' + money(W.v, p.currency) + '</b></div>');
}
const _faSkills = skillsHtml;
skillsHtml = function (p) {
  const old = _faSkills(p), i = old.indexOf('</h2>') + 5, end = old.lastIndexOf('<button class="btn big" data-act="closeSheet">');
  return '<div class="fapage">' + weekHtml(p) + (isTod(p) ? '' : '<details class="faall"><summary>' + t('faAll') + '</summary>' + old.slice(i, end) + '</details>') +
    '<div class="row two" style="margin-top:14px"><button class="btn ghost" data-act="kidOut" data-id="' + p.id + '">📤 ' + t('kidOut') + '</button><button class="btn ghost" data-act="gdAgain" data-id="' + p.id + '">🧭 ' + t('gdAgainP') + '</button></div>' + old.slice(end) + '</div>';
};
ACT.wkBar = d => { document.querySelectorAll('.wkb button').forEach((b, i) => b.classList.toggle('on', i === +d.i)); };

/* ==================== 3. the parents' page and the first screens ==================== */
const _faParent = VIEWS.parent;
VIEWS.parent = function () {
  let h = _faParent.apply(this, arguments);
  const at = h.indexOf('<button class="btn ghost big" data-act="changePin">');
  if (at > 0) h = h.slice(0, at) + '<button class="btn ghost big" data-act="inHelp">📲 ' + t('mvT') + '</button>' + copiesHtml() + h.slice(at);
  return h;
};
const inLabel = cls => '<label class="' + cls + '"><input type="file" id="fimp" accept="application/json,.json" hidden>📲 ' + t('haveSave') + '</label>';
const _faSetupV = VIEWS.setup;
VIEWS.setup = function () { const n = S.profiles.length; return _faSetupV.apply(this, arguments) + (n ? '<div class="hintbox">✅ ' + t('kidPin') + '</div>' : '<div class="insave">' + inLabel('btn ghost') + '<small>' + t('haveSaveH') + '</small></div>'); };
