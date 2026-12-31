'use strict';
/* MyShop app: global event listeners, backup and restore, and boot. Loaded last. */
document.addEventListener('click', e => {
  rearm();
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled || S.busy) return;
  const f = ACT[el.dataset.act];
  if (!f) return;
  if (S.fbell && el.closest('#fbell .fbl')) { S.fbell = false; const w = $('#fbell'); if (w) w.classList.remove('on'); }    // v31: a button in a notification closes the list
  sfx.tick();
  const r = f(el.dataset, el, e);
  if (r && typeof r.then === 'function') {        // async actions lock the screen until done, so a double tap cannot repeat them
    S.busy = true;
    const free = () => { S.busy = false; };
    r.then(free, free); setTimeout(free, 8000);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'plans') ACT.planCheck();
  if (e.key === 'Enter' && e.target.id === 'dplan') ACT.dplanSet();
  if (e.key === 'Enter' && e.target.id === 'pinin') ACT.pinok();
  if (e.key === 'Enter' && e.target.id === 'ans') ACT.ansCheck();
  if (e.key === 'Enter' && e.target.id === 'xans') ACT.exAnswer();
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { S.q = e.target.value; const g = $('#grid'); if (g) g.innerHTML = storeGrid(); }
  if ((e.target.id === 'i_price' || e.target.id === 'i_qty') && S.view === 'item') updItemLive();
  if (e.target.id === 'loanr') loanLive(e.target.value);                  // v25: the bank's slider
});
document.addEventListener('change', async e => {
  const f = e.target, file = f.files && f.files[0];
  if (f.id === 'i_cur' && S.view === 'item') { updItemLive(); return; }
  if (f.id === 'fcam' || f.id === 'fup') {
    if (!file) return;
    syncItem();
    try { S.idraft.img = await shrink(file); S.idraft.lib = ''; } catch (_) { toast(t('imgErr'), '⚠️'); }
    render();
  } else if (f.id === 'fimp') {
    if (!file) return;
    try {
      importData(JSON.parse(await file.text()));          // v45: a whole backup, or one child's save (family.js)
    } catch (_) { toast(t('badBackup'), '⚠️'); sfx.err(); }
    f.value = '';
  }
});
document.addEventListener('visibilitychange', async () => {   // the app stayed open past midnight: customers get fresh budgets
  if (document.visibilityState !== 'visible' || !S.cur) return;
  if (S.customers.some(c => (c.day || '') < today())) { await refill(); await saveP(); if (S.view === 'custs' || S.view === 'shop') render(); }
  if (!$('#ov')) await cpuRun(true);
});
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredInstall = e;
  if (S.view === 'picker' || S.view === 'parent') render();
});

const STORES = ['profiles', 'products', 'customers', 'orders', 'ledger'];   // backups older than v8 have no ledger: it is restored empty
function backupOk(d) {            // every record of every store is checked BEFORE anything is erased
  const isRec = r => !!r && typeof r === 'object' && !Array.isArray(r) && typeof r.id === 'string' && r.id.length > 0;
  for (const s of STORES) {
    const a = d[s] == null && s !== 'profiles' ? [] : d[s];
    if (!Array.isArray(a)) return false;
    for (const r of a) if (!isRec(r) || (s !== 'profiles' && typeof r.pid !== 'string')) return false;
  }
  if (d.meta != null && (typeof d.meta !== 'object' || Array.isArray(d.meta))) return false;
  return true;
}
async function backedUp() { S.lastBackup = Date.now(); await setMeta('lastBackup', S.lastBackup); }
async function restoreData(d) {
  if (!backupOk(d)) { toast(t('badBackup'), '⚠️'); sfx.err(); return; }
  const m = d.meta || {};
  try {                           // one transaction: the old data is replaced completely, or not touched at all
    await DB.multi(STORES.concat(['meta']), os => {
      for (const s of STORES) { os[s].clear(); (d[s] || []).forEach(r => os[s].put(r)); }
      if (m.pin) os.meta.put({ k: 'pin', v: m.pin });
      if (m.rates && typeof m.rates === 'object') os.meta.put({ k: 'rates', v: m.rates });
      if (m.lang === 'en' || m.lang === 'ar') os.meta.put({ k: 'lang', v: m.lang });
      if (isTheme(m.theme)) os.meta.put({ k: 'theme', v: m.theme });
    });
  } catch (e) { console.error(e); toast(t('restoreFail'), '⚠️'); sfx.err(); return; }
  await loadAll(); applyLang(); applyTheme(S.theme, ACCENTS[0]); setView(S.pin ? 'picker' : 'setup'); toast(t('restored'), '✅');
}

/* ---------- boot ---------- */
async function loadAll() {
  S.lang = await getMeta('lang', (navigator.language || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en');
  S.theme = await getMeta('theme', 'dark'); if (!isTheme(S.theme)) S.theme = 'dark';
  S.sound = await getMeta('sound', true); SFX.on = S.sound;
  S.pin = await getMeta('pin', null);
  S.pinFails = await getMeta('pinFails', 0); S.pinLock = await getMeta('pinLock', 0);
  S.lastBackup = await getMeta('lastBackup', 0);
  S.rates = Object.assign({}, RATES0, await getMeta('rates', {}));
  S.profiles = (await DB.all('profiles')).map(normProfile).sort((a, b) => a.created - b.created);
  S.view = S.pin ? 'picker' : 'setup';
}
async function boot() {
  try { await DB.open(); } catch (e) { $('#app').innerHTML = '<p style="padding:20px">Storage is not available in this browser mode.</p>'; return; }
  await loadAll();
  applyLang(); applyTheme(S.theme, ACCENTS[0]); render();
  history.replaceState({ root: 1 }, '');   // root entry; the guard entry is pushed on the first tap
  if (navigator.storage && navigator.storage.persist) {      // the answer is shown in the Parents panel
    navigator.storage.persist().then(ok => { S.persist = !!ok; if (S.view === 'parent') render(); }).catch(() => { S.persist = null; });
  }
  swInit();
  copyDaily();                                               // v45: a safe copy, once a day and before a new version (family.js)
}
/* v36: app updates. The service worker installs a new version by itself (all files at once); the page then shows a bar
   "A new version is ready" with an Update button that reloads. v53: an Update button with the version number on the first screen and in the shop's menu; the Parents panel has it too. */
let swReg = null, swGo = false;
function swInit() {
  if (!('serviceWorker' in navigator)) return;
  let had = !!navigator.serviceWorker.controller;                 // false on the very first visit: nothing to update then
  navigator.serviceWorker.register('sw.js').then(r => {
    swReg = r;
    r.addEventListener('updatefound', () => { const w = r.installing; if (w && had) w.addEventListener('statechange', () => { if (w.state === 'activated' && navigator.serviceWorker.controller) updReady(); }); });
    setInterval(() => { if (!document.hidden) r.update().catch(() => {}); }, 30 * 60 * 1000);   // a look every 30 minutes while the app is open
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (swGo) { location.reload(); return; } if (had) updReady(); had = true; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && swReg) swReg.update().catch(() => {}); });
}
async function appVer() { try { const k = (await caches.keys()).filter(x => /^myshop-v[\d.]+$/.test(x)).sort((a, b) => parseFloat(b.slice(8)) - parseFloat(a.slice(8)))[0]; return k ? k.slice(7) : ''; } catch (e) { return ''; } }
function updPaint() { const e = $('#updblk'); if (e) e.outerHTML = updBlock(); document.querySelectorAll('.updb').forEach(b => { b.classList.toggle('on', S.upd === 'ready'); }); }
function updReady() {
  S.upd = 'ready'; updPaint();
  let b = $('#updbar'); if (!b) { b = document.createElement('div'); b.id = 'updbar'; document.body.appendChild(b); }
  b.innerHTML = '<span>✨ ' + t('updReady') + '</span><button class="btn sm gold" data-act="appUpdate">🔄 ' + t('updNow') + '</button><button class="fx" data-act="updLater" aria-label="' + t('updLater') + '">✕</button>';
  b.classList.add('on');
}
Object.assign(ACT, {
  async appUpdate() {
    if (S.upd === 'ready') { swGo = true; location.reload(); return; }
    if (!('serviceWorker' in navigator) || !swReg) { toast(t('updNoSw'), 'ℹ️'); return; }
    S.upd = 'checking'; updPaint(); sfx.tick();
    try { await swReg.update(); } catch (e) { S.upd = 'err'; updPaint(); toast(t('updErr'), '📡'); return; }
    if (swReg.installing || swReg.waiting) { swGo = true; toast(t('updGetting'), '⬇️'); setTimeout(() => { if (S.upd === 'checking') location.reload(); }, 20000); return; }
    S.upd = 'none'; updPaint(); toast(t('updNone', { v: await appVer() }), '✅');
  },
  updSheet() { sheet(updBlock() + '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button>'); if (S.upd !== 'ready') ACT.appUpdate(); },      // looks for a new version at once
  updLater() { const b = $('#updbar'); if (b) b.classList.remove('on'); },
});
async function updBlockPaint() { const v = await appVer(); document.querySelectorAll('.appver').forEach(e => { e.textContent = v; }); }
function updBtn() { setTimeout(updBlockPaint, 0); return '<button class="ibtn updb' + (S.upd === 'ready' ? ' on' : '') + '" data-act="updSheet" aria-label="' + t('updT') + '">🔄 <span>' + t('updBtn') + '</span> <small class="appver" dir="ltr"></small></button>'; }
function updBlock() {
  setTimeout(updBlockPaint, 0);
  return '<div id="updblk"><h2>' + t('updT') + '</h2><p class="muted small">' + t('updH') + ' <b class="appver" dir="ltr"></b></p>' +
    '<button class="btn big' + (S.upd === 'ready' ? ' gold' : ' blue') + '" data-act="appUpdate"' + (S.upd === 'checking' ? ' disabled' : '') + '>🔄 ' + t(S.upd === 'ready' ? 'updNow' : S.upd === 'checking' ? 'updChecking' : 'updCheck') + '</button></div>';
}
boot();
