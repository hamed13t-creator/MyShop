'use strict';
/* MyShop v46: events. A few weeks of the year have a theme. Three small jobs a day give tokens (at most 10 a day); tokens open three prizes:
   a poster, a thing for the counter and a big thing for the floor. They are never sold, and they stay with the child.
   p.ev = { k: 'newyear2026', n: tokens, day, got: ['a'], pr: [prize ids], hi: 1 } */
const EVS = [
  { id: 'newyear', e: '🎆', c: ['#3B2F8F', '#7C4DFF'], from: '12-20', to: '01-06', pr: [['poster_fireworks', 'poster', '🎆'], ['counter_snowglobe', 'counter', '🔮'], ['plant_snowman', 'plant', '⛄']] },
  { id: 'friends', e: '💛', c: ['#C2417C', '#F58FB0'], from: '02-01', to: '02-20', pr: [['poster_heart', 'poster', '💛'], ['counter_letters', 'counter', '💌'], ['plant_teddy', 'plant', '🧸']] },
  { id: 'spring', e: '🪁', c: ['#1F8A5B', '#7ED492'], from: '03-20', to: '04-10', pr: [['poster_kite', 'poster', '🪁'], ['counter_nest', 'counter', '🐣'], ['plant_birdhouse', 'plant', '🐦']] },
  { id: 'summer', e: '⛱️', c: ['#0E7FB8', '#4FC7E8'], from: '07-01', to: '07-31', pr: [['poster_boat', 'poster', '⛵'], ['counter_melon', 'counter', '🍉'], ['plant_parasol', 'plant', '⛱️']] },
  { id: 'school', e: '🎒', c: ['#B4541A', '#F2A541'], from: '08-25', to: '09-20', pr: [['poster_abc', 'poster', '🔤'], ['counter_pencils', 'counter', '✏️'], ['plant_bigglobe', 'plant', '🌍']] },
  { id: 'harvest', e: '🎃', c: ['#A6420F', '#EE8A3A'], from: '10-10', to: '10-31', pr: [['poster_fox', 'poster', '🦊'], ['counter_pie', 'counter', '🥧'], ['plant_pumpkins', 'plant', '🎃']] },
  { id: 'space', e: '🪐', c: ['#1D2671', '#5B6BE0'], from: '11-05', to: '11-30', pr: [['poster_planet', 'poster', '🪐'], ['counter_ufo', 'counter', '🛸'], ['plant_rocket', 'plant', '🚀']] },
  { id: 'ramadan', e: '🌙', c: ['#123C5A', '#2A9D8F'], pr: [['poster_mosque', 'poster', '🕌'], ['counter_tea', 'counter', '🫖'], ['plant_fanous', 'plant', '🏮']] },
  { id: 'eid', e: '🎈', c: ['#0F766E', '#F4B942'], pr: [['poster_eid', 'poster', '✨'], ['counter_sweets', 'counter', '🍬'], ['plant_balloons', 'plant', '🎈']] }
];
const EV_COST = [10, 24, 40], EV_ADHA = ['2026-05-27', '2027-05-16', '2028-05-05', '2029-04-24', '2030-04-13'];       // about; the real day can move by one or two
EVS.forEach(ev => { Object.defineProperty(SEASONS, 'ev_' + ev.id, { value: { e: ev.e }, enumerable: false }); ev.pr.forEach(([id, slot, e], i) => DECOR.push({ id, slot, e, p: [8, 12, 20][i], season: 'ev_' + ev.id })); });      // never "in season": no shop sells them
const evDef = id => EVS.find(q => q.id === id);
/* the event of a day: { ev, k (this one's own key), a, b (first and last day) } or null */
function evNow(day) {
  const d = day || dkey(), Y = +d.slice(0, 4), hit = (id, a, b) => d >= a && d <= b ? { ev: evDef(id), k: id + a.slice(0, 4), a, b } : null; let r = null;
  for (const [a, z] of RAMADAN) { const eid = addDays(z, -2); r = r || hit('ramadan', a, addDays(eid, -1)) || hit('eid', eid, addDays(eid, 6)); }
  for (const a of EV_ADHA) r = r || hit('eid', addDays(a, -1), addDays(a, 5));
  for (const ev of EVS) if (ev.from && !r) for (const y of [Y - 1, Y]) r = r || hit(ev.id, y + '-' + ev.from, (ev.to < ev.from ? y + 1 : y) + '-' + ev.to);
  return r;
}
const evOn = p => { if (window.__noEvents || !p) return null; const n = window.__evDay ? evNow(window.__evDay) : evNow(); return n; };
function evOf(p, n) {                                   // the child's own page of this event (a new event starts at 0)
  if (!isObj(p.ev) || p.ev.k !== n.k) p.ev = { k: n.k, n: 0, day: '', got: [], pr: [] };
  const q = p.ev; q.n = Math.max(0, +q.n || 0); if (!Array.isArray(q.pr)) q.pr = []; if (!Array.isArray(q.got)) q.got = []; if (q.day !== dkey()) { q.day = dkey(); q.got = []; } return q;
}
/* today's three jobs, read from what the child already did today */
function evJobs(p) {
  const d = logDay(p), a = Object.values(d.a || {}).reduce((s, q) => s + (q[0] | 0), 0), j = d.j || {}, sum = (...k) => k.reduce((s, x) => s + (j[x] | 0), 0);
  if (isTod(p)) return [{ k: 'a', e: '🛍️', v: j.served | 0, g: 2, n: 4 }, { k: 'b', e: '🥣', v: sum('fed', 'washed', 'wiped', 'tank', 'table'), g: 2, n: 3 }, { k: 'c', e: '🖍️', v: sum('traced', 'drawn', 'solved'), g: 1, n: 3 }];
  const m = p.ms && p.ms.day === gameDay(p) ? p.ms.list.filter(x => x.claimed).length : 0, q = feat(p, 'sum') || feat(p, 'change');
  return [{ k: 'a', e: '🛍️', v: (d.s | 0) + (d.l | 0), g: 4, n: 4, x: t('evServe', { n: 4 }) }, { k: 'b', e: '🎯', v: m, g: 1, n: 3, x: t('evGoal') }, q ? { k: 'c', e: '🧮', v: a, g: 4, n: 3, x: t('evMath', { n: 4 }) } : { k: 'c', e: '⏱️', v: Math.floor((d.m || 0) / 60), g: 5, n: 3, x: t('evPlay', { n: 5 }) }];
}
let evBusy = false;
async function evTick() {                               // gives the tokens of the jobs that are done
  const p = S.cur, n = evOn(p); if (!n || evBusy || S.busy || S.ordering) return; const q = evOf(p, n), done = () => evJobs(p).filter(x => x.v >= x.g && !q.got.includes(x.k)); let won = done();
  if (!q.hi) { if (S.view !== 'shop' || celHold() || $('#ov')) { if (!won.length) return; } else { q.hi = 1; if (!isTod(p)) celebrate({ e: n.ev.e, title: t('ev_' + n.ev.id), sub: t('evStart') }); await saveP(); evBtnSync(); if (evBusy || S.cur !== p || p.ev !== q) return; won = done(); } }       // another look may have paid these jobs while this one was saving
  if (!won.length) return; evBusy = true;
  try {
    const had = EV_COST.filter(c => q.n >= c).length, add = won.reduce((s, x) => s + x.n, 0); won.forEach(x => q.got.push(x.k)); q.n += add; const now = EV_COST.filter(c => q.n >= c).length; await saveP();
    if (now > had) { sfx.star(); if (!isTod(p)) celebrate({ e: '🎁', title: t('evReady'), sub: t('ev_' + n.ev.id) }); }
    if (isTod(p)) todFly('+' + add + ' ' + n.ev.e); else if (now <= had) toast(t('evTok', { n: add }), n.ev.e);
    evBtnSync(); if ($('#ov .evsh')) sheet(evHtml(p)); else if (S.view === 'shop' && !S.full && !$('#ov')) render();
  } finally { evBusy = false; }
}
const todFly = s => { const el = document.createElement('div'); el.className = 'tfly'; el.textContent = s; document.body.appendChild(el); setTimeout(() => el.remove(), 1300); sfx.star(); };
setInterval(() => { evTick().catch(() => {}); }, 2500);
const evReady = (q, i) => q.n >= EV_COST[i], evWait = (p, n) => { const q = evOf(p, n); return n.ev.pr.filter((x, i) => evReady(q, i) && !q.pr.includes(x[0])).length; };

/* ---------- the event page ---------- */
function evHtml(p) {
  const n = evOn(p); if (!n) return '<p>' + t('evNone') + '</p><button class="btn big" data-act="closeSheet">' + t('ok') + '</button>';
  const ev = n.ev, q = evOf(p, n), tod = isTod(p), top = EV_COST[2], left = Math.max(0, Math.round((new Date(n.b + 'T12:00:00') - new Date(dkey() + 'T12:00:00')) / 864e5)) + 1, nx = EV_COST.find(c => q.n < c);
  const prize = ([id, slot, e], i) => { const got = q.pr.includes(id), ok = evReady(q, i), D = DECOR.find(d => d.id === id), inn = got && (p.eq[slot] === id || (p.eq2 || {})[slot] === id);
    return '<div class="evp' + (got ? ' got' : ok ? ' ok' : '') + '"><i>' + D.e + '</i>' + (tod ? '' : '<b>' + t('d_' + id) + '</b>') + (got ? '<button class="btn sm ghost" data-act="evPut" data-id="' + id + '">' + (tod ? (inn ? '✔️' : '🏪') : t(inn ? 'evIn' : 'evPut')) + '</button>' : ok ? '<button class="btn sm" data-act="evGet" data-id="' + id + '">' + (tod ? '🎁' : '🎁 ' + t('evOpen')) + '</button>' : '<span class="evc">' + ev.e + ' ' + bdi(EV_COST[i]) + '</span>') + '</div>'; };
  const jobs = evJobs(p).map(x => { const ok = q.got.includes(x.k) || x.v >= x.g, v = Math.min(x.g, x.v); return '<div class="evj' + (ok ? ' ok' : '') + '"><i>' + x.e + '</i><div class="gr">' + (tod ? '<span class="evdots">' + Array.from({ length: x.g }, (_, i) => '<u class="' + (i < v ? 'on' : '') + '"></u>').join('') + '</span>' : '<b>' + x.x + '</b><div class="xp"><i style="width:' + Math.round(v / x.g * 100) + '%"></i></div>') + '</div><span class="evn">' + (ok ? '✓' : '+' + x.n + ' ' + ev.e) + '</span></div>'; }).join('');
  return '<div class="evsh' + (tod ? ' todalb evtod' : '') + '" style="--e1:' + ev.c[0] + ';--e2:' + ev.c[1] + '"><div class="evhd"><i>' + ev.e + '</i><div class="gr">' + (tod ? '' : '<h2>' + t('ev_' + ev.id) + '</h2><small>⏳ ' + t(left === 1 ? 'evLast' : 'evLeft', { n: left }) + '</small>') + '</div><b class="evt0">' + ev.e + ' ' + bdi(q.n) + '</b></div>' +
    '<div class="evbar" role="img" aria-label="' + q.n + ' / ' + top + '"><i style="width:' + Math.min(100, q.n / top * 100) + '%"></i>' + EV_COST.map(c => '<u class="' + (q.n >= c ? 'on' : '') + '" style="inset-inline-start:' + c / top * 100 + '%"></u>').join('') + '</div>' +
    '<div class="evps">' + ev.pr.map(prize).join('') + '</div>' + (tod ? '' : '<h3 class="sech">' + t('evToday') + '</h3>') + '<div class="evjs">' + jobs + '</div>' + (tod ? '<button class="tbig tclose" style="--c:#94A3B8" data-act="closeSheet" aria-label="' + t('done') + '">✖️</button>' : '<p class="muted small">' + t(nx ? 'evHint' : 'evAll', { n: nx ? nx - q.n : 0 }) + '</p><button class="btn big" data-act="closeSheet">' + t('done') + '</button>') + '</div>';
}
const evCard = p => { const n = evOn(p); if (!n) return ''; const q = evOf(p, n), w = evWait(p, n), nx = EV_COST.find(c => q.n < c), pc = Math.min(100, q.n / 40 * 100);
  return '<button class="card2 evcd' + (w ? ' ready' : '') + '" style="--e1:' + n.ev.c[0] + ';--e2:' + n.ev.c[1] + '" data-act="evShow"><i>' + n.ev.e + '</i><span class="gr"><b>' + t('ev_' + n.ev.id) + '</b><small>' + (w ? '🎁 ' + t('evReady') : nx ? t('evHint', { n: nx - q.n }) : t('evAll')) + '</small><span class="evbar sm"><i style="width:' + pc + '%"></i></span></span><b class="evt0">' + n.ev.e + ' ' + bdi(q.n) + '</b></button>'; };
Object.assign(ACT, {
  evShow() { if (!evOn(S.cur)) return; S.fmenu = false; const m = $('#fmenu'); if (m) m.remove(); sfx.pop(); sheet(evHtml(S.cur)); },
  async evGet(d) {
    const p = S.cur, n = evOn(p); if (!n) return; const q = evOf(p, n), i = n.ev.pr.findIndex(x => x[0] === d.id); if (i < 0 || !evReady(q, i) || q.pr.includes(d.id)) return;
    const again = p.owned.includes(d.id), D = DECOR.find(x => x.id === d.id); q.pr.push(d.id); p.st.evp = (p.st.evp | 0) + 1;
    if (!again) { p.owned.push(d.id); if (isTod(p)) todNorm(p).own['d:' + d.id] = 1; } else if (isTod(p)) todNorm(p).stars += 3; else earn(p, lp(8), 'mission');       // the same event next year: something else instead
    checkBadges(); await saveP(); sfx.up(); if (isTod(p)) todConfetti(); else celebrate({ e: D.e, title: t('d_' + d.id), sub: again ? '+' + money(lp(8)) : t('evYours') }); sheet(evHtml(p)); evBtnSync();
  },
  async evPut(d) {
    const p = S.cur, x = DECOR.find(q => q.id === d.id); if (!x || !p.owned.includes(x.id)) return;
    if (isTod(p)) { if (!await todPut(p, { k: 'd', id: x.id })) { sfx.err(); todSay('todFull'); return; } }
    else if (p.eq[x.slot] === x.id || (p.eq2 || {})[x.slot] === x.id) decorOff(p, x);
    else { let r = placeDecor(p, x); if (r === 'two') { decorOff(p, DECOR.find(q => q.id === p.eq2[x.slot])); r = placeDecor(p, x); }           // two are out already: this one takes the place of the second
      if (r !== true) { toast(t(r === 'space' ? 'spaceFull' : 'wallFull'), r === 'space' ? '📐' : '✋'); sfx.err(); return; } }
    sfx.pop(); await saveP(); render(); sheet(evHtml(p));
  }
});

/* ---------- where the child finds it: the shop page, the ☰ menu, the goals, and a little one's star chip ---------- */
const _evMenu = fmenuHtml; fmenuHtml = function (p) { const n = evOn(p), h = _evMenu.apply(this, arguments); if (!n) return h; const w = evWait(p, n); return h.replace('<div class="fmg">', () => '<div class="fmg"><button class="fmi fmev" style="--e1:' + n.ev.c[0] + ';--e2:' + n.ev.c[1] + '" data-act="evShow"><i>' + n.ev.e + '</i><span>' + t('ev_' + n.ev.id) + '</span>' + (w ? '<b class="nb">' + w + '</b>' : '') + '</button>'); };
const _evTodBar = todBarHtml; todBarHtml = function (p) { const n = evOn(p), h = _evTodBar.apply(this, arguments); if (!n) return h; const w = evWait(p, n); return h.replace('<button class="tbookb"', () => '<button class="tbookb tevb' + (w ? ' ready' : '') + '" id="evbtn" data-act="evShow" aria-label="' + t('ev_' + n.ev.id) + '">' + n.ev.e + '</button><button class="tbookb"'); };
function evBtnSync() {                                  // the small round button in the sideways shop
  const p = S.cur, n = evOn(p), tb = $('#evbtn.tevb'); if (tb && n) tb.classList.toggle('ready', !!evWait(p, n));
  let b = $('#evpill'); const on = !!n && !isTod(p) && S.view === 'shop' && S.full && !S.street;
  if (!on) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'evpill'; b.dataset.act = 'evShow'; document.body.appendChild(b); }
  const q = evOf(p, n), w = evWait(p, n); b.className = w ? 'ready' : ''; b.style.setProperty('--e1', n.ev.c[0]); b.style.setProperty('--e2', n.ev.c[1]); b.setAttribute('aria-label', t('ev_' + n.ev.id)); const h = '<i>' + n.ev.e + '</i><b>' + bdi(q.n) + '</b>'; if (b.innerHTML !== h) b.innerHTML = h;
}
const _evRender = render; render = function () { const r = _evRender.apply(this, arguments); evBtnSync(); return r; };

(() => {
  const N = {
    poster_fireworks: ['Fireworks poster', 'ملصق الألعاب النارية'], counter_snowglobe: ['Snow globe', 'كرة ثلجية'], plant_snowman: ['Snowman', 'رجل الثلج'],
    poster_heart: ['Heart poster', 'ملصق القلب'], counter_letters: ['Letters to friends', 'رسائل للأصدقاء'], plant_teddy: ['Giant teddy', 'دبدوب عملاق'],
    poster_kite: ['Kite poster', 'ملصق الطائرة الورقية'], counter_nest: ['Little nest', 'عش صغير'], plant_birdhouse: ['Bird house', 'بيت الطيور'],
    poster_boat: ['Boat poster', 'ملصق القارب'], counter_melon: ['Watermelon', 'بطيخ'], plant_parasol: ['Beach parasol', 'مظلة الشاطئ'],
    poster_abc: ['Letters poster', 'ملصق الحروف'], counter_pencils: ['Pencil pot', 'مقلمة'], plant_bigglobe: ['Big globe', 'كرة أرضية كبيرة'],
    poster_fox: ['Fox poster', 'ملصق الثعلب'], counter_pie: ['Pumpkin pie', 'فطيرة اليقطين'], plant_pumpkins: ['Pumpkins', 'يقطين'],
    poster_planet: ['Planet poster', 'ملصق الكوكب'], counter_ufo: ['Little spaceship', 'مركبة فضائية صغيرة'], plant_rocket: ['Rocket', 'صاروخ'],
    poster_mosque: ['Mosque poster', 'ملصق المسجد'], counter_tea: ['Tea pot', 'إبريق الشاي'], plant_fanous: ['Big lantern', 'فانوس كبير'],
    poster_eid: ['Eid poster', 'ملصق العيد'], counter_sweets: ['Eid sweets', 'حلويات العيد'], plant_balloons: ['Balloons', 'بالونات']
  };
  Object.keys(N).forEach(k => { I18N.en['d_' + k] = N[k][0]; I18N.ar['d_' + k] = N[k][1]; });
  Object.assign(I18N.en, {
    ev_newyear: 'New Year party', ev_friends: 'Friends weeks', ev_spring: 'Hello spring', ev_summer: 'Beach weeks', ev_school: 'Back to school', ev_harvest: 'Harvest fair', ev_space: 'Space weeks', ev_ramadan: 'Ramadan nights', ev_eid: 'Eid festival',
    evStart: 'A new event! Play each day and win prizes.', evReady: 'A prize is ready!', evTok: '+{n} for the event', evServe: 'Serve {n} customers', evGoal: 'Finish a daily goal', evMath: 'Give {n} right answers', evPlay: 'Play for {n} minutes',
    evToday: 'Today', evLeft: '{n} days left', evLast: 'Last day', evHint: '{n} more for the next prize', evAll: 'You have every prize. Well done!', evOpen: 'Open', evPut: 'Put it in the shop', evIn: 'In the shop ✓', evYours: 'It is yours!', evNone: 'There is no event now.'
  });
  Object.assign(I18N.ar, {
    ev_newyear: 'حفلة رأس السنة', ev_friends: 'أسابيع الأصدقاء', ev_spring: 'أهلًا بالربيع', ev_summer: 'أسابيع الشاطئ', ev_school: 'العودة إلى المدرسة', ev_harvest: 'مهرجان الحصاد', ev_space: 'أسابيع الفضاء', ev_ramadan: 'ليالي رمضان', ev_eid: 'مهرجان العيد',
    evStart: 'فعالية جديدة! العب كل يوم واربح الجوائز.', evReady: 'جائزة جاهزة!', evTok: '+{n} للفعالية', evServe: 'اخدم {n} زبائن', evGoal: 'أنجز مهمة يومية', evMath: 'أجب {n} إجابات صحيحة', evPlay: 'العب {n} دقائق',
    evToday: 'اليوم', evLeft: 'الأيام المتبقية: {n}', evLast: 'اليوم الأخير', evHint: 'بقي {n} للجائزة التالية', evAll: 'لديك كل الجوائز. أحسنت!', evOpen: 'افتح', evPut: 'ضعها في المتجر', evIn: 'في المتجر ✓', evYours: 'إنها لك!', evNone: 'لا توجد فعالية الآن.'
  });
})();
