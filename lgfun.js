'use strict';
/* MyShop v36: fun in the lounge. Four things to buy and place (they move on the Arrange screen like the plants):
   the aquarium (diners wait longer), the piano (better tips; the kid can play it; its finish can change and it dresses for the season),
   the jukebox (a little more diners; a tune for each meal time) and the kids corner (more families).
   Table covers: each table can have its own (plain, checked, striped, lace, flowers, party).
   Birthday parties: now and then a family asks for one. The kid picks a package (what it costs is shown), sets one price for the party
   and books it; on that lounge day two tables are kept for it during the meal time, the room is dressed, and the family pays at the end.
   Saved in p.lg.dec (fun things in d.fl as 'fun_*', d.pfin, d.pown, d.cov, d.covOwn) and p.lg.party. */

/* ---------- catalogue (prices in USD) ---------- */
// id, picture, price, level, footprint in the thing's own space [x0, z0, x1, z1] (its back is at -z)
const LG_FUN = [['fun_aqua', '🐠', 45, 50, [-.95, -.3, .95, .3]], ['fun_piano', '🎹', 55, 50, [-.8, -.35, .8, 1.15]], ['fun_juke', '📻', 30, 50, [-.48, -.3, .48, .3]], ['fun_kids', '🧸', 35, 58, [-.8, -.7, .8, .7]]];
const LG_FUNFX = { aqua: 1.25, piano: 5, juke: .88, kids: 2 };                     // patience x, tip + % points, time between diners x, families x
const LG_PFIN = [['black', '#16161D', 0], ['white', '#F5F5F4', 8], ['red', '#9B111E', 10], ['wood', '#7A4A2A', 8], ['blue', '#9CC9E8', 10], ['pink', '#F4B6C8', 10]];
const LG_COV = [['', 0], ['check', 4], ['stripe', 4], ['lace', 7], ['flower', 6], ['party', 5]];
const LG_PKG = [['simple', '🎈', 14], ['super', '🥳', 22], ['mega', '🎹', 30]];  // what the kid pays for the package (USD); mega needs the piano
const LG_PARTY = { guests: [6, 10], bud: [5.5, 8.5], every: 3, lv: 50 };            // guests, what they can pay a guest (USD, x market), a request about every 3 lounge days
const lgFunDef = id => LG_FUN.find(f => f[0] === id);
const isFun = id => typeof id === 'string' && id.startsWith('fun_');
const lgHasFun = (p, k) => !!(p && p.lg && p.lg.own && lgDec(p).fl.some(o => o.id === 'fun_' + k));
/* a fun thing turns its back to the nearest wall (the back wall or the left wall) */
/* v36.2: the kid can turn it (o.r = quarter turns); until then it faces the room */
const lgFunRot = o => o.r != null ? (o.r % 4) * Math.PI / 2 : o.x < -2.9 && o.z > -2.0 ? Math.PI / 2 : 0;
const lgQ = o => Math.round(lgFunRot(o) / (Math.PI / 2)) % 4;                        // the quarter turns it shows now
function lgFunBox(o, m) {
  const f = lgFunDef(o.id).slice(-1)[0], q = lgQ(o), mm = m || 0;
  // the 3D room turns a thing by +90° about the vertical: local (x, z) goes to world (z, -x)
  const b = q === 0 ? f : q === 1 ? [f[1], -f[2], f[3], -f[0]] : q === 2 ? [-f[2], -f[3], -f[0], -f[1]] : [-f[3], f[0], -f[1], f[2]];
  return [o.x + b[0] - mm, o.z + b[1] - mm, o.x + b[2] + mm, o.z + b[3] + mm];
}
/* ---------- the effects ---------- */
const lgPatX = p => lgHasFun(p, 'aqua') ? LG_FUNFX.aqua : 1;
const lgTipX = p => lgHasFun(p, 'piano') ? LG_FUNFX.piano : 0;
const lgRushX = p => lgHasFun(p, 'juke') ? LG_FUNFX.juke : 1;
const lgFamX = p => lgHasFun(p, 'kids') ? LG_FUNFX.kids : 1;
/* ---------- the piano and the jukebox play ---------- */
const NOTE = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
function lgNote(n, at, d, kind) {                        // a soft piano-like note (or a jukebox one)
  const f = NOTE[n] || n; if (typeof _tone !== 'function') return;
  if (kind === 'juke') { _tone(f, at, d, 'square', .035); _tone(f / 2, at, d * .9, 'triangle', .05); return; }
  _tone(f, at, d, 'triangle', .14); _tone(f * 2, at, d * .6, 'sine', .03);
}
const LG_SONGS = {
  // v36.3: old folk tunes everyone knows (public domain) for the jukebox
  twinkle: 'C4 C4 G4 G4 A4 A4 G4 . F4 F4 E4 E4 D4 D4 C4 . G4 G4 F4 F4 E4 E4 D4 . G4 G4 F4 F4 E4 E4 D4 . C4 C4 G4 G4 A4 A4 G4 . F4 F4 E4 E4 D4 D4 C4',
  jacques: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4 . E4 F4 G4 . G4 A4 G4 F4 E4 C4 G4 A4 G4 F4 E4 C4 C4 G4 C4 . C4 G4 C4',
  ode: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4 . E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4',
  bday: 'G4 G4 A4 G4 C5 B4 . G4 G4 A4 G4 D5 C5 . G4 G4 G5 E5 C5 B4 A4 . F5 F5 E5 C5 D5 C5',
  bk: 'C5 E5 G5 E5 C5 D5 E5 C5', lunch: 'G4 A4 B4 D5 B4 G4 A4 B4 G4', cafe: 'E4 G4 A4 G4 E4 D4 E4 C4', dinner: 'A4 C5 E5 D5 C5 A4 G4 A4'
};
function lgPlay(song, kind) { let at = 0; LG_SONGS[song].split(' ').forEach(n => { if (n !== '.') lgNote(n, at, kind === 'juke' ? .22 : .38, kind); at += n === '.' ? .18 : kind === 'juke' ? .2 : .32; }); return at; }
/* v36.3: the jukebox plays one song after the other while the lounge shows; the kid changes the song */
const LG_JUKE = ['bk', 'lunch', 'cafe', 'dinner', 'twinkle', 'jacques', 'ode'];
const JK = { on: false, i: 0, t: 0 };
function lgJukeGo(i) {
  clearTimeout(JK.t); JK.on = true; JK.i = (i + LG_JUKE.length) % LG_JUKE.length;
  const len = lgPlay(LG_JUKE[JK.i], 'juke');
  JK.t = setTimeout(() => { if (JK.on && S.view === 'lounge' && !document.hidden) lgJukeGo(JK.i + 1); else { JK.on = false; lmuSync(); } if ($('#ov [data-k=juke]')) sheet(lgJukeHtml()); }, (len + 1.2) * 1000);
  if ($('#ov [data-k=juke]')) sheet(lgJukeHtml());
}
function lgJukeStop() { clearTimeout(JK.t); JK.on = false; }
const lgSongName = k => LG_MEALS.some(m => m[0] === k) ? t('lgm_' + k) : t('lgsg_' + k);
const lgSongE = k => (LG_MEALS.find(m => m[0] === k) || [0, { twinkle: '⭐', jacques: '🔔', ode: '🎻' }[k]])[1];
function lgJukeHtml() {
  const cur = LG_JUKE[JK.i];
  return '<div class="lgsh" data-k="juke"><h2>📻 ' + t('lgf_juke') + '</h2>' +
    '<div class="jknow"><span class="jke' + (JK.on ? ' on' : '') + '">' + lgSongE(cur) + '</span><div class="gr"><small class="muted">' + t(JK.on ? 'lgJukeNow' : 'lgJukeOff') + '</small><b>' + lgSongName(cur) + '</b></div></div>' +
    '<div class="jkbtns"><button class="btn" data-act="lgJuke" data-v="prev" aria-label="' + t('lgJukePrev') + '">⏮</button><button class="btn ' + (JK.on ? '' : 'gold') + '" data-act="lgJuke" data-v="' + (JK.on ? 'stop' : 'play') + '" aria-label="' + t(JK.on ? 'lgJukeStopB' : 'lgJukePlayB') + '">' + (JK.on ? '⏹' : '▶️') + '</button><button class="btn" data-act="lgJuke" data-v="next" aria-label="' + t('lgJukeNext') + '">⏭</button></div>' +
    '<p class="muted small">' + t('lgJukeH') + '</p><div class="rcards">' + LG_JUKE.map((k, i) => '<button class="rcard' + (i === JK.i && JK.on ? ' sel' : '') + '" data-act="lgJuke" data-v="' + i + '"><span style="font-size:26px">' + lgSongE(k) + '</span><b>' + lgSongName(k) + '</b><small>' + (i === JK.i && JK.on ? '🎵' : '▶️') + '</small></button>').join('') + '</div>' +
    '<button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button></div>';
}
/* the tap areas on the 3D piano and jukebox */
function lgFunBtns(p) { return ['piano', 'juke'].filter(k => lgDec(p).fl.some(o => o.id === 'fun_' + k)).map(k => '<button class="lgfunb" data-act="lgFunTap" data-v="' + k + '" aria-label="' + t('lgf_' + k) + '"></button>').join(''); }
/* ---------- parties ---------- */
const LG_FAMS = ['Haddad', 'Benali', 'Martin', 'Kaci', 'Lopez', 'Amrani', 'Rossi', 'Saidi'];
const LG_KIDS = ['Sami', 'Lina', 'Yanis', 'Nour', 'Adam', 'Maya', 'Rayan', 'Ines'];
const lgParty = p => p.lg && p.lg.party && p.lg.party.st ? p.lg.party : null;
const lgPartyOn = p => { if (isTod(p)) return !!S.todPt; const P = lgParty(p); if (!P || P.st !== 'booked' || p.lg.day !== P.day) return false; const m = lgMeal(Math.min(p.lg.t, LG_DAY - 1)); return !!m && m.id === P.meal && !p.lg.done; };
const lgPartyTabs = () => { if (S.todPt && isTod()) return S.todPt.tabs; const L = S.cur && S.cur.lg ? lgDec(S.cur).tabs.map((q, i) => lgOff(q) ? -1 : i).filter(i => i >= 0) : []; return L.length > 1 ? L.slice(0, 2) : [0, 1]; };                                                    // the party uses the first two tables
const lgPkgCost = id => lp((LG_PKG.find(k => k[0] === id) || LG_PKG[0])[2]);
function lgPartyFair(P) { return lp(P.n * P.bud); }                                   // hidden: what the family can pay for the whole party
/* a new lounge day: sometimes a family asks for a party (on the lounge day after next, at lunch or dinner) */
function lgPartyAsk(p) {
  const g = p.lg, P = lgParty(p);
  if (P && (P.st === 'ask' || P.st === 'booked')) { if (P.st === 'ask' && g.day > P.day - 1) g.party = null; else return null; }   // a request not answered in time goes away
  if (g.day < 2 || level(p) < LG_PARTY.lv && !feat(p, 'lgearly')) return null;
  const r = lgRand((h32(p.id + '|party|' + g.day)) >>> 0);
  if (r() > 1 / LG_PARTY.every) return null;
  const n = LG_PARTY.guests[0] + Math.floor(r() * (LG_PARTY.guests[1] - LG_PARTY.guests[0] + 1)), bud = rnd(LG_PARTY.bud[0] + r() * (LG_PARTY.bud[1] - LG_PARTY.bud[0]));
  g.party = { id: g.day + '-p', fam: LG_FAMS[Math.floor(r() * LG_FAMS.length)], kid: LG_KIDS[Math.floor(r() * LG_KIDS.length)], age: 5 + Math.floor(r() * 7), day: g.day + 1, meal: r() < .5 ? 'lunch' : 'dinner', n, bud, st: 'ask', pkg: 'super', price: 0, tries: 0 };
  return g.party;
}
/* the party's tables stay free from a little before its meal time */
const lgPartyHold = p => { const P = lgParty(p), g = p.lg; if (!P || P.st !== 'booked' || g.day !== P.day) return false; const m = lgMeal(Math.min(g.t + 20, LG_DAY - 1)); return !!P.on || (!!m && m.id === P.meal); };
/* the button on the lounge panel: a request to answer, or the party booked */
function lgPartyBtn(p) {
  const P = lgParty(p); if (!P || (P.st !== 'ask' && P.st !== 'booked')) return '';
  return '<button class="btn ' + (P.st === 'ask' ? 'gold' : 'ghost') + ' lgpbtn" data-act="' + (P.on ? 'ptAgain' : 'lgParty') + '">🎂 ' + esc(t(P.st === 'ask' ? 'lgPartyAskT' : (P.on ? 'lgPartyNowB' : 'lgPartyBooked'), { f: P.fam, k: P.kid })) + (P.on ? ' · 🎵 ' + t('ptAgain') : '') + '</button>';
}
/* a card with the shop's notes: a family asks for a party, or the party is booked for today */
function lgPartyNote(p) {
  const P = lgParty(p); if (!P || !p.lg.own || !(P.st === 'ask' || (P.st === 'booked' && P.day === p.lg.day))) return '';
  return '<div class="card2 nparty"><span class="te2">🎂</span><span class="gr"><b>' + esc(t(P.st === 'ask' ? 'lgPartyNoteA' : 'lgPartyNoteB', { f: P.fam, k: P.kid, m: t('lgm_' + P.meal) })) + '</b></span><button class="btn sm" style="width:auto;margin:0" data-act="lgPartyGo">' + t('nOpen') + '</button></div>';
}
/* each lounge second: the party starts and ends with its meal time; the family pays at the end */
function lgPartyStep(p) {
  const P = lgParty(p), g = p.lg; if (!P || P.st !== 'booked') return false;
  if (g.day > P.day) { P.st = 'missed'; return true; }                              // (a day skipped: the party did not happen; the package was not used)
  if (g.day !== P.day) return false;
  const m = lgMeal(Math.min(g.t, LG_DAY - 1)), mi = LG_MEALS.findIndex(x => x[0] === P.meal);
  if (!P.on && m && m.id === P.meal) { P.on = 1; if (S.view === 'lounge' && !S.lgQuiet) { toast(t('lgPartyNow', { k: P.kid }), '🎂'); sfx.star(); } return true; }
  if (P.on && (g.t >= LG_DAY || (m && m.i > mi))) {
    const fair = lgPartyFair(P), happy = P.price <= fair * .85, tip = happy ? rnd(P.price * .1) : 0;
    earn(p, P.price, 'lgsale'); g.td.sales = rnd(g.td.sales + P.price); g.td.n += 2;
    if (tip) { earn(p, tip, 'lgtip'); g.td.tips = rnd(g.td.tips + tip); }
    P.st = 'done'; P.on = 0; P.tip = tip; p.st.lgParty = (p.st.lgParty | 0) + 1; p.st.lg = (p.st.lg | 0) + 2;
    if (S.view === 'lounge' && !S.lgQuiet) { toast(t('lgPartyDone', { m: money(P.price) }) + (tip ? ' · 💛 +' + money(tip) : ''), '🎉'); sfx.cha(); }
    return 'save';
  }
  return false;
}
function lgPartyHtml(p) {
  const P = lgParty(p); if (!P) return '';
  const row = (a, b) => '<div class="tot"><span>' + a + '</span><b>' + b + '</b></div>', cost = lgPkgCost(P.pkg), pr = P.price || '';
  if (P.st !== 'ask') return '<div class="lgsh" data-k="party"><h2>🎂 ' + t('lgPartyT') + '</h2>' + row('👦 ' + t('lgPartyFor'), esc(P.kid) + ' (' + bdi(String(P.age)) + ')') + row('📅 ' + t('lgPartyWhen'), t('lgDay', { n: bdi(String(P.day)) }) + ' · ' + t('lgm_' + P.meal)) +
    row('💲 ' + t('lgPartyPrice'), money(P.price)) + '<p class="muted small">' + t(P.st === 'done' ? 'lgPartyWas' : 'lgPartyBooked') + '</p><button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button></div>';
  const piano = lgHasFun(p, 'piano'), math = feat(p, 'sum');
  return '<div class="lgsh" data-k="party" data-lgp="1"><div class="center"><div style="font-size:48px">🎂</div><h2 style="margin:4px 0">' + t('lgPartyAskT') + '</h2><p class="muted" style="margin:0">' + t('lgPartyAskH', { f: esc(P.fam), k: '<b>' + esc(P.kid) + ' (' + bdi(String(P.age)) + ')</b>' }) + '</p></div>' +
    row('📅 ' + t('lgPartyWhen'), t('lgDay', { n: bdi(String(P.day)) }) + ' · ' + LG_MEALS.find(m => m[0] === P.meal)[1] + ' ' + t('lgm_' + P.meal)) + row('👨‍👩‍👧‍👦 ' + t('lgPartyGuests'), t('lgPartyGuestsN', { n: bdi(String(P.n)) })) +
    row('💰 ' + t('lgPartyCan'), t('lgPartyAbout', { n: money(nice(lgPartyFair(P))) })) +
    '<div class="muted small" style="margin-top:10px">🎁 ' + t('lgPartyPkg') + '</div><div class="rcards">' + LG_PKG.map(([id, e, usd]) => { const lock = id === 'mega' && !piano;
      return '<button class="rcard' + (P.pkg === id ? ' sel' : '') + '" data-act="lgPkg" data-v="' + id + '"' + (lock ? ' disabled' : '') + '><span style="font-size:26px">' + e + '</span><b>' + t('lgPkg_' + id) + '</b><small>' + t('lgPkgH_' + id) + ' · ' + (lock ? '🔒 🎹' : t('lgPkgCost', { n: money(lp(usd)) })) + '</small></button>'; }).join('') + '</div>' +
    '<label style="margin-top:10px">💲 ' + t('lgPartyYour') + '<input id="lgpp" class="inp" inputmode="decimal" autocomplete="off" value="' + esc(String(pr)) + '"></label>' +
    '<div id="lgpprof">' + lgProfHtml(P, parseNum(pr), cost, math) + '</div>' +
    '<div class="row"><button class="btn ghost" data-act="lgPartyNo">' + t('lgPartyNoB') + '</button><button class="btn gold" data-act="lgPartyBook">🎉 ' + t('lgPartyBookB') + '</button></div></div>';
}
function lgProfHtml(P, pr, cost, math) {
  if (!(pr > 0)) return '<p class="muted small">' + t('lgPartyHint', { n: money(cost) }) + '</p>';
  const prof = rnd(pr - cost), fair = lgPartyFair(P), k = pr > fair * 1.15 ? 'pricey' : pr < cost ? 'loss' : pr <= fair * .85 ? 'cheap' : 'fair';
  return '<div class="note ' + (prof > 0 ? 'ok' : '') + '" style="margin-top:6px">' + (math ? t('lgProfit') + ': ' + bdi(money(pr) + ' − ' + money(cost) + ' = ') + '<b>' + money(prof) + '</b>' : t('lgProfit') + ': <b>' + money(prof) + '</b>') + ' · ' + t('lgPF_' + k) + '</div>';
}
/* ---------- the "Lounge fun" part of the decor sheet ---------- */
function lgFunHtml(p) {
  const d = lgDec(p), lv = level(p), S0 = (S.lgCovT == null ? 0 : S.lgCovT), nT = lgTabsOf(p).length;
  const card = ([id, e, usd, need]) => { const k = id.slice(4), n = lgPlaced(d, id), st = lgStored(d, id), own = (d.own[id] | 0) > 0, lock = lv < need;
    return '<div class="dcard lgthing' + (n ? ' eq' : '') + '"><i>' + e + '</i><b>' + t('lgf_' + k) + '</b><small class="muted">' + t('lgfH_' + k) + '</small>' +
      (own ? (st ? '<button class="btn sm" data-act="lgThingPlace" data-id="' + id + '">' + t('lgPlace') + '</button>' : '<span class="pill">✓ ' + t('lgfIn') + '</span>') + (k === 'piano' || k === 'juke' ? '<button class="btn sm ghost" data-act="lgPlayOpen" data-v="' + k + '">▶️ ' + t('lgPlayB') + '</button>' : '')
        : '<button class="btn sm blue" data-act="lgThingBuy" data-id="' + id + '"' + (lock ? ' disabled' : '') + '>' + (lock ? '🔒 ' + t('level', { n: need }) : money(lp(usd))) + '</button>') + '</div>'; };
  const fin = (d.own.fun_piano | 0) ? '<div class="muted small" style="margin-top:10px">🎹 ' + t('lgPfinT') + '</div><div class="swr">' + LG_PFIN.map(([id, c, usd]) => { const own = !usd || d.pown.includes(id);
    return '<button class="' + (d.pfin === id ? 'sel' : '') + '" style="background:' + c + '" data-act="lgPfin" data-v="' + id + '" aria-label="' + t('lgpf_' + id) + (own ? '' : ' · ' + money(lp(usd))) + '">' + (own ? '' : '<small class="pfp">' + money(lp(usd)) + '</small>') + '</button>'; }).join('') + '</div><p class="muted small">' + t('lgPfinH') + '</p>' : '';
  const covs = '<div class="muted small" id="lgcovs" style="margin-top:10px">🍽️ <b>' + t('lgCovT') + '</b> · ' + t('lgCovH') + '</div><div class="chips wrap" style="margin:6px 0">' +
    Array.from({ length: nT }, (_, i) => '<button class="chip' + (S0 === i ? ' sel' : '') + '" data-act="lgCovTab" data-v="' + i + '">' + (i >= LGG.nIn ? '⛱️ ' : '🪑 ') + bdi(String(i + 1)) + '</button>').join('') + '<button class="chip' + (S0 === 'all' ? ' sel' : '') + '" data-act="lgCovTab" data-v="all">' + t('lgCovAll') + '</button></div>' +
    '<div class="rcards">' + LG_COV.map(([id, usd]) => { const own = !usd || d.covOwn.includes(id), cur = S0 === 'all' ? d.cov.slice(0, nT).every(c => (c || '') === id) : (d.cov[S0] || '') === id;
      return '<button class="rcard' + (cur ? ' sel' : '') + '" data-act="lgCov" data-v="' + id + '">' + covSw(id) + '<b>' + t('lgcv_' + (id || 'plain')) + '</b><small>' + (cur ? '✓' : own ? t('equip') : money(lp(usd))) + '</small></button>'; }).join('') + '</div>';
  return covs + '<h3 class="sech" id="lgfun">✨ ' + t('lgFunT') + '</h3><div class="dgrid">' + LG_FUN.map(card).join('') + '</div>' + fin;
}
function covSw(id) {
  const P = { check: '<rect width="8" height="8" fill="#fff"/><rect width="4" height="4" fill="#E63946"/><rect x="4" y="4" width="4" height="4" fill="#E63946"/>', stripe: '<rect width="8" height="8" fill="#FFF3C4"/><rect width="4" height="8" fill="#2A9D8F"/>',
    lace: '<rect width="8" height="8" fill="#fff"/><circle cx="4" cy="4" r="2.2" fill="none" stroke="#BBB"/>', flower: '<rect width="8" height="8" fill="#E0F2F1"/><circle cx="4" cy="4" r="2" fill="#F472B6"/>',
    party: '<rect width="8" height="8" fill="#fff"/><rect x="1" y="2" width="3" height="1.5" fill="#FF4D6D"/><rect x="5" y="5" width="2" height="1.5" fill="#4D9BFF"/><rect x="3" y="6" width="2" height="1" fill="#FFD23F"/>' }[id];
  return '<svg viewBox="0 0 40 28" class="rsw csw">' + (P ? '<defs><pattern id="cv' + id + '" width="8" height="8" patternUnits="userSpaceOnUse">' + P + '</pattern></defs><rect width="40" height="28" rx="6" fill="url(#cv' + id + ')"/>' : '<rect width="40" height="28" rx="6" fill="#FFFFFF"/>') + '</svg>';
}
function lgPlayHtml(k) {
  const keys = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'], nm = ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'do'];
  if (k === 'juke') return lgJukeHtml();
  return '<div class="lgsh" data-k="play"><h2>🎹 ' + t('lgf_piano') + '</h2><p class="muted small">' + t('lgPianoH') + '</p><div class="pkeys">' + keys.map((n, i) => '<button class="pkey" data-act="lgKey" data-v="' + n + '"><small>' + nm[i] + '</small></button>').join('') + '</div>' +
    '<button class="btn" data-act="lgSong" data-v="bday">🎂 ' + t('lgSongBday') + '</button><button class="btn ghost big" data-act="closeSheet">' + t('done') + '</button></div>';
}
/* ---------- taps ---------- */
Object.assign(ACT, {
  lgCovTab(dt) { S.lgCovT = dt.v === 'all' ? 'all' : +dt.v; sheet(lgDecorHtml(S.cur)); },
  async lgCov(dt) {
    const p = S.cur, d = lgDec(p), id = dt.v, it = LG_COV.find(c => c[0] === id); if (!it) return;
    if (it[1] && !d.covOwn.includes(id)) { const price = lp(it[1]); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; } pay(p, price, 'decor'); d.covOwn.push(id); p.st.decor++; sfx.cha(); checkBadges(); } else sfx.pop();
    const n = lgTabsOf(p).length, T = S.lgCovT == null ? 0 : S.lgCovT;
    if (T === 'all') for (let i = 0; i < n; i++) d.cov[i] = id; else d.cov[T] = id;
    await lgSave(); sheet(lgDecorHtml(p)); render();
  },
  async lgPfin(dt) {
    const p = S.cur, d = lgDec(p), it = LG_PFIN.find(f => f[0] === dt.v); if (!it) return;
    if (it[2] && !d.pown.includes(it[0])) { const price = lp(it[2]); if (p.cash < price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; } pay(p, price, 'decor'); d.pown.push(it[0]); p.st.decor++; sfx.cha(); } else sfx.pop();
    d.pfin = it[0]; await lgSave(); sheet(lgDecorHtml(p)); render();
  },
  lgPartyGo() { S.fmenu = false; S.fbell = false; S.full = false; ACT.lounge(); setTimeout(() => { if (S.view === 'lounge' && lgParty(S.cur)) sheet(lgPartyHtml(S.cur)); }, 250); },
  lgJump(dt) { const e = document.getElementById(dt.v); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  lgPlayOpen(dt) { if (dt.v === 'juke' && !JK.on) lgJukeGo(JK.i); sheet(lgPlayHtml(dt.v)); },
  lgFunTap(dt) { if (S.lgArr) return; ACT.lgPlayOpen(dt); },                    // v36.3: tap the piano: play it; tap the jukebox: the music starts
  lgJuke(dt) { const v = dt.v; if (v === 'stop') { lgJukeStop(); sheet(lgJukeHtml()); } else if (v === 'play') lgJukeGo(JK.i); else if (v === 'next') lgJukeGo(JK.i + 1); else if (v === 'prev') lgJukeGo(JK.i - 1); else lgJukeGo(+v); },
  lgKey(dt) { lgNote(dt.v, 0, .6); },
  lgSong(dt) { lgPlay(dt.v, dt.v === 'bday' ? 'piano' : 'juke'); },
  lgParty() { const p = S.cur; if (!lgParty(p)) return; sheet(lgPartyHtml(p)); },
  lgPkg(dt) { const p = S.cur, P = lgParty(p); if (!P || P.st !== 'ask') return; const i = $('#lgpp'); if (i) P.price = parseNum(i.value) || 0; if (dt.v === 'mega' && !lgHasFun(p, 'piano')) return; P.pkg = dt.v; sfx.tick(); sheet(lgPartyHtml(p)); },
  async lgPartyNo() { const p = S.cur, P = lgParty(p); if (!P) return; p.lg.party = null; await lgSave(); closeSheet(); render(); toast(t('lgPartyNoT'), '👋'); },
  async lgPartyBook() {
    const p = S.cur, P = lgParty(p); if (!P || P.st !== 'ask') return;
    const pr = parseNum(($('#lgpp') || {}).value), cost = lgPkgCost(P.pkg);
    if (!(pr > 0)) { toast(t('lgPartyNeedP'), '💲'); sfx.err(); return; }
    P.price = rnd(pr); P.tries++;
    if (pr > lgPartyFair(P) * 1.15) { sfx.err(); toast(t(P.tries >= 3 ? 'lgPartyGone' : 'lgPartyDear'), '😬'); if (P.tries >= 3) { p.lg.party = null; closeSheet(); } await lgSave(); render(); return; }
    if (p.cash < cost) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    pay(p, cost, 'lgbuy'); P.st = 'booked'; P.cost = cost; sfx.star();
    await lgSave(); closeSheet(); render(); toast(t('lgPartyYes', { k: P.kid, d: P.day }), '🎉');
  },
});
document.addEventListener('input', e => {        // the party price: the profit line follows the typing (the keyboard stays open)
  if (e.target && e.target.id === 'lgpp') { const p = S.cur, P = lgParty(p), el = $('#lgpprof'); if (P && el) el.innerHTML = lgProfHtml(P, parseNum(e.target.value), lgPkgCost(P.pkg), feat(p, 'sum')); }
});
