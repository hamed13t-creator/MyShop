'use strict';
/* MyShop navigation: the phone back button (one guard history entry). */
/* ---------- navigation: the phone's back button ----------
   The app keeps a few guard history entries (state {g: n}) above the root entry (R). Each back press uses one:
   we handle it (close a sheet, go up one screen, ask in the shop). Guards are only added during a tap, because
   Android Chrome skips entries that a page adds without a user gesture (two backs in a row would leave the app).
   On the profiles screen a second back within a short time really leaves the app. */
const GUARDS = 5;
const gdepth = () => (history.state && history.state.g) || 0;
let lastPickerBack = 0;
function rearm() {                       // called on every tap (a user gesture): top the guards up again
  if (S.exiting) return;
  for (let k = gdepth() + 1; k <= GUARDS; k++) history.pushState({ g: k }, '');
}
function byeScreen() {
  if ($('#bye')) return;
  const d = document.createElement('div');
  d.id = 'bye'; d.className = 'ov center';
  d.innerHTML = '<div class="sheet"><div style="font-size:54px">👋</div><h2>' + t('byeTitle') + '</h2><p class="muted">' + t('byeHint') + '</p><button class="btn big" data-act="stayBye">' + t('stay') + '</button></div>';
  document.body.appendChild(d);
}
function exitApp() {
  S.exiting = true;
  try { history.go(-(gdepth() + 1)); } catch (e) { /* ignore */ }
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
  const v = S.view;
  if (v === 'shop') { leaveShopBox(); return; }
  if (v === 'picker' || v === 'setup') { toast(t('pressAgain'), '👋'); return; }
  if (v === 'store') { ACT.leaveStore(); return; }
  const m = { item: 'cancelItem', pform: 'cancelForm', cform: 'cancelCust', custs: 'toShop', orders: 'toShop', goals: 'toShop', parent: 'parentDone' }[v];
  if (m) ACT[m]();
}
window.addEventListener('popstate', () => {
  if (S.exiting) return;
  const v = S.view;
  if (!$('#ov') && !$('#bye') && (v === 'picker' || v === 'setup')) {
    if (Date.now() - lastPickerBack < 2400 || gdepth() === 0) { exitApp(); return; }   // second press: leave the app
    lastPickerBack = Date.now();
    toast(t('pressAgain'), '👋');
    return;
  }
  handleBack();
});
