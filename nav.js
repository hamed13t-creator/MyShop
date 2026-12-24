'use strict';
/* MyShop navigation: the phone back button.
   History holds two entries: the root R and ONE guard G above it, pushed during a tap (Android Chrome ignores
   entries a page adds without a tap). Every back press goes G -> R: we handle it (close a sheet, go up one screen,
   ask in the shop, or warn on the profiles screen) and then step FORWARD to G again. Stepping forward re-uses the
   same entry, so no new entry is created and the browser can never skip it: one press = one step, every time.
   To leave, we stay on R and go back once more. */
const onGuard = () => !!(history.state && history.state.g);
let lastPickerBack = 0, fwdT = 0;
function rearm() {                       // on every tap: make sure the guard entry exists
  if (S.exiting || onGuard()) return;
  history.pushState({ g: 1 }, '');
}
function bounce() {                      // back on the guard after a handled back press
  if (window.ROOM3D && ROOM3D.hold) ROOM3D.hold(450);    // v16: the 3D room waits a moment, so the step forward is handled at once on slow phones
  history.forward();
  clearTimeout(fwdT);
  fwdT = setTimeout(() => { if (!onGuard() && !S.exiting) history.pushState({ g: 1 }, ''); }, 400);   // no forward entry (rare): add a new guard
}
function byeScreen() {
  if ($('#bye')) return;
  const d = document.createElement('div');
  d.id = 'bye'; d.className = 'ov center';
  const ios = typeof isIOS === 'function' && isIOS();     // v38.1: an iPhone/iPad app cannot close itself and has no back button: an ✕ and how to close it
  d.innerHTML = '<div class="sheet byes">' + (ios ? '<button class="byex" data-act="byeOut" aria-label="' + t('byeX') + '">✕</button>' : '') + '<div style="font-size:54px">👋</div><h2>' + t('byeTitle') + '</h2><p class="muted">' + t(ios ? 'byeIos' : 'byeHint') + '</p><button class="btn big" data-act="stayBye">' + t('stay') + '</button></div>';
  document.body.appendChild(d);
}
function exitApp() {
  if (typeof isIOS === 'function' && isIOS()) { byeScreen(); return; }       // v38.1: nothing to go back to on iOS
  S.exiting = true; clearTimeout(fwdT);
  try { history.go(onGuard() ? -2 : -1); } catch (e) { /* ignore */ }
  setTimeout(() => { try { window.close(); } catch (e) { /* ignore */ } setTimeout(byeScreen, 350); }, 250);
}
function leaveShopBox() {
  sheet('<h2>' + t('leaveShopQ') + '</h2><div class="stack"><button class="btn ghost" data-act="closeSheet">' + ic('shop') + ' ' + t('stay') + '</button>' +
    '<button class="btn" data-act="goProfiles">' + ic('users') + ' ' + t('toProfiles') + '</button>' +
    '<button class="btn red" data-act="exitNow">' + ic('x') + ' ' + t('exitApp') + '</button></div>');
}
function handleBack() {
  if ($('#bye')) { ACT.stayBye(); return; }
  if ($('#ov')) { closeSheet(); return; }           // 1. close an open sheet first
  if (S.fmenu) { S.fmenu = false; fullBar(); return; }   // v21: close the full view's menu first
  if (S.fbell) { ACT.fbell(); return; }               // v31: close the notifications, then the drawers
  if (S.full && S.fdraw) { ACT.fdraw(); return; }
  if (S.view === 'lounge' && S.lgArr) { lgArrCancel(); return; }                     // v33: back leaves the Arrange screen without saving
  if (S.view === 'wh' && S.whFull && S.whDraw) { ACT.whDraw(); return; }   // v34
  if (S.view === 'lounge' && S.lgFull && S.lgDraw && S.cur && S.cur.lg && S.cur.lg.own) { ACT.lgDraw(); return; }
  if (S.full && !sideOn()) { fullOff(true); return; }  // v40: the upright full view is one more layer  // 2. leave the full view (sideways the shop always fills the screen: back goes on to leaving the shop)
  const v = S.view;
  if (v === 'shop') { leaveShopBox(); return; }
  if (v === 'picker' || v === 'setup') { toast(t('pressAgain'), '👋'); return; }
  if (v === 'store') { ACT.leaveStore(); return; }
  const m = { arrange: 'edDone', item: 'cancelItem', lib: 'libBack', pform: 'cancelForm', cform: 'cancelCust', custs: 'toShop', orders: 'toShop', wh: 'toShop', lounge: 'toShop', goals: 'toShop', parent: 'parentDone' }[v];
  if (m) ACT[m]();
}
window.addEventListener('popstate', () => {
  if (S.exiting) return;
  if (onGuard()) { clearTimeout(fwdT); return; }           // our own step forward landed on the guard
  if (S.fsBackT) { clearTimeout(S.fsBackT); S.fsBackT = 0; }   // v40: this back press also left the full screen: handle it once
  const v = S.view;
  if (!$('#ov') && !$('#bye') && (v === 'picker' || v === 'setup')) {
    if (Date.now() - lastPickerBack < 2400) { exitApp(); return; }   // second press on the profiles screen: leave
    lastPickerBack = Date.now();
    toast(t('pressAgain'), '👋');
  } else handleBack();
  bounce();
});
