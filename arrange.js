'use strict';
/* MyShop v42: arranging is a game, in the shop and in the lounge.
   One box strip (📦) under both rooms: every thing that is put away has a 3D picture there; tap it or drag it into the room, drag a thing onto the strip to put it away.
   Grown-ups: buy things right there, a style meter, sets that make customers tip more, a customer's wish with a reward, the dice.
   Little ones: picture tabs, things for stars, picture missions, a surprise gift every day and the magic themes.
   The rules for where things may stand stay in layout.js and lgdecor.js; room3d.js moves the 3D things and calls arChanged(). */
const arLg = () => S.view === 'lounge';
const arOn = () => !!S.cur && (S.view === 'arrange' || (S.view === 'lounge' && !!S.lgArr));
const arDay = () => new Date().toDateString();
function arNorm(p) { if (!isObj(p.arr)) p.arr = {}; const A = p.arr; ['best', 'wish', 'cnt'].forEach(k => { if (!isObj(A[k])) A[k] = {}; }); return A; }

/* ---------- the lounge's layout while it is arranged ---------- */
function lgNowLay(p) { const L = window.ROOM3D && ROOM3D.lgArrLay && S.lgArr ? ROOM3D.lgArrLay() : null; return L || lgLayOf(lgDec(p)); }
function lgArrSave(L) {                            // keep a layout that fits (the room's own numbers: terrace tables count from where the terrace begins)
  const p = S.cur, d = lgDec(p); if (!L || !lgFit(L, LGG.terr).ok) return false;
  d.tabs = L.tabs.map(q => q.slice()); if (L.tt) L.tt.forEach(([x, z, o], i) => { d.tt[i] = o ? [+(x - LGG.x1).toFixed(2), z, 1] : [+(x - LGG.x1).toFixed(2), z]; });
  d.fl = L.fl.filter(o => !o.away).map(o => o.r != null ? { id: o.id, x: o.x, z: o.z, r: o.r } : { id: o.id, x: o.x, z: o.z }); d.wl = L.wl.filter(o => !o.away).map(o => ({ id: o.id, w: o.w, u: o.u }));
  if (p.tod && isObj(p.tod.dirty)) lgOffs(p).forEach((o, i) => { if (o) delete p.tod.dirty[i]; });
  return true;
}
/* what is in the box: [{ k, id, n, cat, e, name, snap }] */
const arCatD = s => ['pet', 'cage', 'aqua'].includes(s) ? 'pets' : s === 'plant' ? 'plants' : 'wall';
function arBox(p) {
  if (!arLg()) return trayList(p).map(x => { const d = x.k === 'decor' ? DECOR.find(q => q.id === x.id) : null;
    return Object.assign(x, { n: 1, cat: d ? arCatD(d.slot) : x.k === 'home' ? 'pets' : x.k === 'item' ? 'wall' : x.k === 'furn' && FURN_PET.includes(x.id) ? 'pets' : 'furn', snap: d ? d.slot : x.k }); });
  const L = lgNowLay(p), d = lgDec(p), out = [], tn = (a, k, e) => a.forEach((q, i) => { if (lgOff(q)) out.push({ k, id: String(i), n: 1, cat: 'furn', e, name: t('lgTable', { n: i + 1 + (k === 'lgu' ? LGG.nIn : 0) }), snap: 'table' }); });
  tn(L.tabs, 'lgt', '🪑'); if (LGG.terr) tn(L.tt || [], 'lgu', '⛱️');
  Object.keys(d.own).forEach(id => { const th = lgThing(id); if (!th) return; const n = (d.own[id] | 0) - L.fl.concat(L.wl).filter(o => o.id === id && !o.away).length; if (n > 0) out.push({ k: 'lg', id, n, cat: th.fun ? 'fun' : th.kind === 'f' ? 'plants' : 'wall', e: th.e, name: lgThingName(id), snap: th.fun ? 'fun' : th.kind === 'f' ? 'plant' : 'wall' }); });
  return out;
}
/* what can be bought without leaving the room (money for grown-ups, stars for little ones) */
function arShop(p) {
  if (isTod(p)) return todList(p).filter(x => !todOwn(p, x) && x.tab !== 'things').map(x => { const d = x.k === 'd' ? DECOR.find(q => q.id === x.id) : null; return { k: x.k, id: x.id, cat: x.tab === 'fun' ? 'fun' : x.tab, e: x.e, name: x.id, stars: x.price, snap: d ? d.slot : x.k === 'l' ? (isFun(x.id) ? 'fun' : lgThing(x.id).kind === 'f' ? 'plant' : 'wall') : x.k === 'f' ? 'furn' : 'item' }; });
  const lv = level(p);
  if (arLg()) { const d = lgDec(p), all = k => Object.keys(d.own).filter(id => lgThing(id) && lgThing(id).kind === k && !isFun(id)).reduce((a, id) => a + (d.own[id] | 0), 0), nf = all('f') < LG_MAXP, nw = all('w') < LG_MAXW;
    return lgPlants(p).filter(() => nf).map(x => lgThing(x.id)).concat(LG_FUN.filter(f => !(d.own[f[0]] | 0)).map(f => lgThing(f[0])), nw ? lgWallThings().map(x => lgThing(x[0])) : []).filter(x => x && lv >= x.lv)
      .map(x => ({ k: 'lg', id: x.id, e: x.e, name: lgThingName(x.id), price: lp(x.usd), snap: x.fun ? 'fun' : x.kind === 'f' ? 'plant' : 'wall' })).sort((a, b) => a.price - b.price); }
  const r = p.room, own = r.own || [];
  return FURN.filter(f => (r.furn || {})[f[0]] == null && lv >= f[3]).map(f => ({ k: 'furn', id: f[0], e: f[1], name: t('fu_' + f[0]), price: lp(f[2]), snap: 'furn' }))
    .concat(DECOR.filter(d => ['plant', 'pet', 'aqua', 'cage', 'poster'].includes(d.slot) && !(p.owned || []).includes(d.id) && (!d.season || seasonOn(d.season))).map(d => ({ k: 'decor', id: d.id, e: d.e, name: t('d_' + d.id), price: lp(d.p), snap: d.slot })),
      ROOM_ITEMS.filter(x => !own.includes('i_' + x[0]) && lv >= x[3]).map(x => ({ k: 'item', id: x[0], e: x[1], name: t('ri_' + x[0]), price: lp(x[2]), snap: 'item' })),
      !own.includes('rug') && !own.includes('f_carpet') && lv >= RUG[1] ? [{ k: 'rug', id: 'rug', e: '🧶', name: t('rugT'), price: lp(RUG[0]), snap: 'rug' }] : []).sort((a, b) => a.price - b.price);
}

/* ---------- the box strip ---------- */
const AR_CATS = () => arLg() ? [['all', '📦', '#8B5CF6'], ['furn', '🪑', '#F97316'], ['fun', '🎠', '#F59E0B'], ['plants', '🪴', '#22C55E'], ['wall', '🖼️', '#4D9BFF'], ['wand', '🪄', '#EC4899']] : [['all', '📦', '#8B5CF6'], ['furn', '🪑', '#F97316'], ['pets', '🐾', '#F59E0B'], ['plants', '🪴', '#22C55E'], ['wall', '🖼️', '#4D9BFF'], ['wand', '🪄', '#EC4899']];
const AR_TH = [['', '🏪'], ['jungle', '🌴'], ['sea', '🐠'], ['space', '🚀'], ['candy', '🍭']];
const arThOf = p => (arLg() ? lgDec(p).th : p.room.th) || '';
const arPic = x => '<i data-snap="' + x.snap + '" data-sid="' + (x.k === 'lgu' ? 'u' : x.k === 'lgt' ? 't' : x.id) + '">' + x.e + '</i>';
function arCards(p) {
  const tod = isTod(p), cat = tod ? (S.arCat || 'all') : 'all', has = x => cat === 'all' || x.cat === cat;
  if (tod && cat === 'wand') return AR_TH.map(([id, e]) => '<button class="tcard arth' + (arThOf(p) === id ? ' sel' : '') + '" data-act="arTheme" data-v="' + id + '" aria-label="' + t('arTh_' + (id || 'none')) + '"><i class="ath ath-' + (id || 'none') + '">' + e + '</i></button>').join('');
  const box = arBox(p).filter(has).map(x => '<button class="tcard' + (S.arNew === x.k + ':' + x.id ? ' new' : '') + '" data-act="' + (arLg() ? 'lgBoxPut' : 'trayPut') + '" data-k="' + x.k + '" data-id="' + x.id + '" data-dr="1" aria-label="' + esc(x.name) + '">' + arPic(x) + '<span>' + esc(x.name) + '</span>' + (tod ? '' : '<small class="inb">' + t('arInBox') + '</small>') + (x.n > 1 ? '<b class="arn">' + bdi('×' + x.n) + '</b>' : '') + '</button>');
  const T = tod ? todNorm(p) : null, w = tod ? todWishOf(p) : null;
  const shop = tod && cat === 'all' ? [] : arShop(p).filter(has).map(x => tod
    ? '<button class="tcard buy' + (T.stars >= x.stars ? '' : ' dear') + (w && w.k === x.k && w.id === x.id ? ' wish' : '') + '" data-act="arBuy" data-k="' + x.k + '" data-id="' + x.id + '" aria-label="' + esc(x.name) + '">' + arPic(x) + '<b class="tpr">⭐ ' + x.stars + '</b>' + (S.todBuy === x.k + ':' + x.id ? '<em class="tok2">✔️</em>' : '') + '</button>'
    : '<button class="tcard buy' + (p.cash >= x.price ? '' : ' dear') + '" data-act="arBuy" data-k="' + x.k + '" data-id="' + x.id + '" data-dr="2">' + arPic(x) + '<span>' + esc(x.name) + '</span><small>' + money(x.price) + '</small></button>');
  if (!box.length && !shop.length) return '<span class="arempty">' + (tod ? '<i class="arhow">🗄️</i> <span class="flip">➜</span> 📦' : t('arBoxEmpty')) + '</span>';
  return (box.length ? '' : tod ? '' : '<span class="arempty sm">' + t('arBoxEmpty') + '</span>') + box.join('') + (shop.length && box.length ? '<i class="arsep"></i>' : '') + (shop.length && !tod ? '<i class="arlab">🛍️</i>' : '') + shop.join('');
}
function arStrip(p) {                              // the strip and, for little ones, the picture tabs beside it
  const tod = isTod(p), cat = S.arCat || 'all';
  return (tod ? '<div class="tsay" id="todsay"></div><div class="arcats">' + AR_CATS().map(([k, e, c]) => '<button class="' + (cat === k ? 'sel' : '') + '" style="--c:' + c + '" data-act="arCat" data-v="' + k + '" aria-label="' + t('arCat_' + k) + '">' + e + '</button>').join('') + '</div>' : '') +
    '<div class="edtray arbox' + (arLg() ? ' lgabox' : '') + '"><b class="arlab">📦</b><h3>' + t('arBoxT') + '</h3><div class="trow">' + arCards(p) + '</div></div>';
}
/* the 3D pictures are drawn a few at a time, so the screen opens at once */
function arFill() {
  if (S.arFT) return; S.arFT = setTimeout(function go() {
    S.arFT = 0; const L = document.querySelectorAll('i[data-snap]'); if (!L.length || !window.ROOM3D || !ROOM3D.on || !ROOM3D.thingSnap) return;
    const t0 = performance.now(); for (const el of L) { const u = ROOM3D.thingSnap(el.dataset.snap, el.dataset.sid); if (u) el.innerHTML = '<img src="' + u + '" alt="">'; el.removeAttribute('data-snap'); if (performance.now() - t0 > 24) break; }
    if (document.querySelector('i[data-snap]')) S.arFT = setTimeout(go, 16);
  }, 30);
}
function arSync() {                                // draw the strip and the cards again (not the room)
  if (!arOn()) return; const p = S.cur, row = $('.arbox .trow'), sc = row ? row.scrollLeft : 0, c = $('.arcats'), side = $('#arside');
  if (row) { row.innerHTML = arCards(p); row.scrollLeft = sc; }
  if (c) c.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.v === (S.arCat || 'all')));
  if (side) side.innerHTML = arSideHtml(p); arFill();
}

/* ---------- style: four bars, up to five stars ---------- */
const AR_HUE = { '#16A34A': 'green', '#0F766E': 'green', '#2563EB': 'blue', '#C0392B': 'red', '#DB2777': 'pink', '#7C3AED': 'purple', '#F59E0B': 'orange', '#7C4A1E': 'brown' };
const AR_WC = { '#E3F3D8': 'green', '#DDF1FB': 'blue', '#FDE2E4': 'pink', '#ECE6FB': 'purple', '#FFF3C4': 'orange', '#FFE6CF': 'orange', '#F6E9D6': 'brown' };
const AR_WOOD = { oak: 'brown', walnut: 'brown', pink: 'pink', mint: 'green', sky: 'blue' }, AR_DADO = { zel_b: 'blue', zel_g: 'green', wood: 'brown' };
function arFacts(p, lg) {                          // what is in the room now, for the meter, the sets and the wishes
  if (lg) {
    const d = lgDec(p), L = lgNowLay(p), fl = L.fl.filter(o => !o.away), wl = L.wl.filter(o => !o.away), tabs = lgTabsAll(L, LGG.terr).filter(q => !lgOff(q)), n = lgTabsAll(L, LGG.terr).length, G = lgGrid(L, LGG.terr); let free = 0; G.b.forEach(v => { if (!v) free++; });
    return { lg: 1, plants: fl.filter(o => !isFun(o.id)).length, fun: fl.filter(o => isFun(o.id)).map(o => o.id), walls: wl.map(o => o.id), wc: AR_WC[d.wc] || '', wall: d.wall, floor: d.floor, dado: d.dado, cloth: { '#E0F2F1': 'green', '#2A9D8F': 'green', '#DDF1FB': 'blue', '#FDE2E4': 'pink', '#ECE6FB': 'purple', '#FFF3C4': 'orange', '#E76F51': 'orange' }[d.cloth] || '', cov: d.cov.filter((c, i) => c && i < n).length, pfin: d.pfin, tabs: tabs.length, free: free / G.b.length };
  }
  const r = p.room, L = layOf(p), items = L.items, B = layGrid(items, L.lay); let free = 0, all = 0;
  for (let i = 0; i < LNX; i++) for (let j = 0; j < LNZ; j++) { const x = LAY.x0 + (i + .5) * LAY.g, z = LAY.z0 + (j + .5) * LAY.g; if (x < LAY.x1 && z < LAY.z1) { all++; if (!B[j * LNX + i]) free++; } }
  const wl = Object.keys(L.lay).filter(k => k.startsWith('w:')).map(k => k.slice(2));
  return { L, plants: Object.values(items).filter(k => k === 'plant' || k === 'pine').length, pets: ['pet', 'aqua', 'cage'].map(s => p.eq[s]).concat((p.eq2 || {}).pet).filter(Boolean).length, homes: Object.values(items).filter(k => k === 'nest').length, aqua: !!p.eq.aqua, cage: !!p.eq.cage,
    rug: r.rug || '', rugc: AR_HUE[r.rug] || '', wc: AR_WC[r.wc] || '', wall: r.wall || 'paint', floor: r.floor || 'wood', dado: r.dado || '', wood: r.wood || 'oak', walls: wl, furn: furnOn(p).map(f => f[0]), free: all ? free / all : 0 };
}
function arStyle(p, lg, F) {
  F = F || arFacts(p, lg); const cl = v => Math.max(0, Math.min(100, Math.round(v))), sets = arSets(p, lg, F).filter(s => s.n === s.of).length;
  const hues = [F.wc, F.rugc, F.cloth, AR_DADO[F.dado], F.lg ? '' : AR_WOOD[F.wood]].filter(Boolean), same = Math.max(0, ...hues.map(h => hues.filter(q => q === h).length));
  const cosy = lg ? 8 + F.plants * 13 + F.walls.length * 9 + F.fun.length * 10 : 6 + Math.min(3, F.plants) * 15 + (F.rug ? 18 : 0) + Math.min(3, F.pets) * 8 + Math.min(5, F.walls.length) * 6 + F.homes * 5;
  const colours = 18 + (F.wc || F.wall !== 'paint' ? 14 : 0) + (F.floor !== (lg ? 'checker' : 'wood') ? 10 : 0) + (F.dado ? 12 : 0) + (same > 1 ? 14 * same : 0) + (lg ? (F.cov ? 14 : 0) + (F.cloth ? 8 : 0) : (F.rug ? 6 : 0) + (F.wood !== 'oak' ? 10 : 0));
  const walk = (F.free - .22) / .4 * 100;
  const special = sets * 30 + (lg ? F.fun.length * 17 : (F.aqua ? 14 : 0) + (F.cage ? 12 : 0) + F.furn.length * 7 + F.homes * 4);
  const v = { cosy: cl(cosy), colours: cl(colours), walk: cl(walk), special: cl(special) }, avg = (v.cosy + v.colours + v.walk + v.special) / 4;
  return Object.assign(v, { avg: Math.round(avg), stars: Math.min(5, Math.floor(avg / 16)) });
}

/* ---------- what sets and wishes ask for: [kind, value]; each knows if it is there and how to say it ---------- */
const arColN = c => t('arC_' + c);
const AR_REQ = {
  plants: [(F, v) => F.plants >= v, v => t('arR_plants', { n: v })], walls: [(F, v) => F.walls.length >= v, v => t('arR_walls', { n: v })], rug: [F => !!F.rug, () => t('arR_rug')],
  rugc: [(F, v) => F.rugc === v, v => t('arR_rugc', { c: arColN(v) })], wc: [(F, v) => F.wc === v && F.wall === 'paint', v => t('arR_wc', { c: arColN(v) })],
  tint: [(F, v) => F.wc === v || AR_DADO[F.dado] === v || (!F.lg && AR_WOOD[F.wood] === v), v => t('arR_tint', { c: arColN(v) })], cloth: [(F, v) => F.cloth === v, v => t('arR_cloth', { c: arColN(v) })],
  item: [(F, v) => F.walls.includes(v), v => t('ri_' + v)], fun: [(F, v) => F.fun.includes(v), v => lgThingName(v)], aqua: [F => F.aqua, () => t('slot_aqua')], home: [F => F.homes > 0, () => t('arR_home')], pet: [F => F.pets > 0, () => t('arR_pet')],
  floor: [(F, v) => v.split('|').includes(F.floor), v => t('arR_floor', { x: t('rf_' + v.split('|')[0]) })], wood: [(F, v) => v.split('|').includes(F.wood), () => t('arR_wood')], dado: [F => !!F.dado, () => t('arR_dado')], cov: [(F, v) => F.cov >= v, v => t('arR_cov', { n: v })],
  walk: [(F, v) => (F.free - .22) / .4 * 100 >= v, () => t('arR_walk')], door: [F => arNearDoor(F), () => t('arR_door')], pcorner: [F => arPlantCounter(F), () => t('arR_pcounter')]
};
const arReq = (F, r) => { const q = AR_REQ[r[0]]; try { return !!q && !!q[0](F, r[1]); } catch (e) { return false; } };
const arSay = r => { const q = AR_REQ[r[0]]; return q ? q[1](r[1]) : ''; };
const arPlantK = F => Object.keys(F.L ? F.L.lay : {}).filter(k => ['plant', 'pine'].includes(F.L.items[k]));
const arNearDoor = F => arPlantK(F).some(k => { const o = F.L.lay[k]; return Math.hypot(o.x - 3.3, o.z + 2.1) < 2.3; });
const arPlantCounter = F => arPlantK(F).some(k => arGap(layBox(F.L.items[k], F.L.lay[k]), layBox('counter', F.L.lay.counter)) < .8);
const arGap = (a, b) => Math.hypot(Math.max(0, a[0] - b[2], b[0] - a[2]), Math.max(0, a[1] - b[3], b[1] - a[3]));       // the space between two things on the floor (metres)
const AR_SETS = { shop: [['garden', '🌿', [['plants', 2], ['rugc', 'green'], ['tint', 'green'], ['item', 'frame']]], ['ocean', '🌊', [['aqua', 1], ['rugc', 'blue'], ['tint', 'blue'], ['item', 'globe']]],
  ['home', '🧸', [['rug', 1], ['home', 1], ['item', 'lamp'], ['item', 'books']]], ['royal', '👑', [['wood', 'walnut|marble'], ['floor', 'marble|stone'], ['rugc', 'purple'], ['item', 'mirror']]]],
lg: [['cafe', '🌿', [['plants', 4], ['tint', 'green'], ['cloth', 'green'], ['item', 'frame']]], ['music', '🎵', [['fun', 'fun_piano'], ['fun', 'fun_juke'], ['item', 'lights'], ['cov', 2]]], ['family', '🎠', [['fun', 'fun_kids'], ['fun', 'fun_aqua'], ['plants', 2], ['cov', 4]]]] };
function arSets(p, lg, F) { F = F || arFacts(p, lg); return AR_SETS[lg ? 'lg' : 'shop'].map(([id, e, L]) => ({ id, e, of: L.length, n: L.filter(r => arReq(F, r)).length, miss: L.filter(r => !arReq(F, r)) })); }
const AR_TIP = 5;                                  // each finished set: customers tip 5 % more
function arTipPct(p, lg) { try { return !p || isTod(p) || !feat(p, 'room') ? 0 : arSets(p, lg).filter(q => q.n === q.of).length * AR_TIP; } catch (e) { return 0; } }

/* ---------- a customer's wish: one a day for the shop and one for the lounge ---------- */
const AR_WHO = ['nour', 'omar', 'lina', 'karim', 'salma', 'adam'];
function arWish(p, lg) {
  const A = arNorm(p), k = lg ? 'lg' : 'shop', w = A.wish[k], day = today();
  if (w && Array.isArray(w.L) && (w.day === day || !w.done)) return w;
  const F = arFacts(p, lg), own = (p.room.own || []), seed = h32(p.id + '|wish|' + k + '|' + day), rnd0 = i => (h32(seed + '|' + i) % 1000) / 1000, pick = (a, i) => a[Math.floor(rnd0(i) * a.length)];
  const cols = ['green', 'blue', 'pink', 'purple', 'orange'], pool = lg
    ? [['plants', Math.min(5, F.plants + 1)], ['walls', Math.min(4, F.walls.length + 1)], ['wc', pick(cols, 1)], ['cloth', pick(['green', 'blue', 'pink', 'purple', 'orange'], 2)], ['walk', 40]]
    : [['plants', Math.min(2, F.plants + 1)], ['walls', Math.min(4, F.walls.length + 1)], ['wc', pick(cols, 1)], ['door', 1], ['pcorner', 1], ['walk', 55]].concat(own.includes('rug') || own.includes('f_carpet') || level(p) >= RUG[1] ? [['rugc', pick(['green', 'blue', 'red', 'purple', 'orange', 'pink'], 3)]] : []);
  const todo = pool.filter(r => !arReq(F, r)).sort((a, b) => h32(seed + a[0]) - h32(seed + b[0])).slice(0, 2), ok = pool.filter(r => arReq(F, r) && r[0] !== 'walls' && r[0] !== 'plants').slice(0, 1), L = todo.concat(ok);
  if (!L.length) return null;
  return A.wish[k] = { day, who: pick(AR_WHO, 5), say: h32(seed + 's') % 4, L, r: 8 + todo.length * 6 };
}
const arWishOk = (p, lg, F) => { const w = arWish(p, lg); if (!w) return null; F = F || arFacts(p, lg); return w.L.map(r => arReq(F, r)); };

/* ---------- the side cards (grown-ups) and the mission bar (little ones) ---------- */
function arSideHtml(p) {
  if (isTod(p)) return arMissHtml(p);
  const lg = arLg(), F = arFacts(p, lg), st = arStyle(p, lg, F), w = arWish(p, lg), ok = w ? w.L.map(r => arReq(F, r)) : [], sets = arSets(p, lg, F), near = sets.filter(s => s.n < s.of).sort((a, b) => b.n / b.of - a.n / a.of)[0], done = sets.filter(s => s.n === s.of);
  const open = k => S.arOpen && S.arOpen[k] != null ? S.arOpen[k] : window.innerWidth >= 800 || !sideOn(), wo = open('w'), so = open('s'), bar = (k, e) => '<div class="arbar ar-' + k + '"><span>' + e + ' ' + t('arS_' + k) + '</span><i><b style="width:' + st[k] + '%"></b></i></div>';
  const stars = '<span class="arstars">' + '⭐'.repeat(st.stars) + '<s>' + '⭐'.repeat(5 - st.stars) + '</s></span>';
  return (w ? '<div class="arcard arwish' + (wo ? '' : ' shut') + (w.done ? ' done' : '') + '"><button class="arhd" data-act="arOpen" data-v="w" aria-expanded="' + wo + '">📋 <b>' + t('arWishOf', { n: t('arW_' + w.who) }) + '</b><small>' + (w.done ? '✅' : bdi(ok.filter(Boolean).length + '/' + ok.length)) + '</small></button>' +
      (wo ? '<p>' + t('arSay' + w.say + (lg ? 'l' : '')) + '</p>' + w.L.map((r, i) => '<div class="arq' + (ok[i] || w.done ? ' ok' : '') + '">' + (ok[i] || w.done ? '✅' : '⬜') + ' ' + arSay(r) + '</div>').join('') + '<div class="arrw">' + (w.done ? t('arWishDone') : t('arReward', { n: money(lp(w.r)) })) + '</div>' : '') + '</div>' : '') +
    '<div class="arcard arstyle' + (so ? '' : ' shut') + '"><button class="arhd" data-act="arOpen" data-v="s" aria-expanded="' + so + '"><b>' + t(lg ? 'arStyleL' : 'arStyleT') + '</b>' + stars + '</button>' +
      (so ? bar('cosy', '🛋️') + bar('colours', '🎨') + bar('walk', '🚶') + bar('special', '✨') +
        (done.length ? '<div class="arset ok">' + done.map(s => s.e + ' ' + t('arSet_' + s.id)).join(' · ') + '<small>' + t('arSetOn', { n: bdi(done.length * AR_TIP + '%') }) + '</small></div>' : '') +
        (near ? '<div class="arset"><b>' + near.e + ' ' + t('arSet_' + near.id) + ' ' + t('arOf', { a: near.n, b: near.of }) + '</b><small>' + t('arSetNeed', { x: near.miss.slice(0, 2).map(arSay).join(' + ') }) + '</small></div>' : '') : '') + '</div>';
}
/* little ones: "put this next to that": pictures and a voice, 2 stars each, 5 a day */
const AR_MISS = 5;
function arMissKeys(p) {                           // things on the floor that have a picture: key -> [snap kind, id, name]
  const o = {};
  if (arLg()) { const L = lgNowLay(p); L.fl.forEach((q, i) => { if (!q.away) o['f' + i] = [isFun(q.id) ? 'fun' : 'plant', q.id, lgThingName(q.id)]; }); return o; }
  const it = layItems(p); Object.keys(it).forEach(k => { const kind = it[k]; if (['counter', 'shelf', 'side', 'wall', 'rug'].includes(kind)) return;
    const s = kind === 'nest' ? ['home', (eqOf(p, 'pet', k.endsWith('2')) || {}).id] : kind === 'plant' || kind === 'pine' ? ['plant', (eqOf(p, 'plant', k.endsWith('2')) || {}).id] : kind === 'aqua' || kind === 'cage' ? [kind, p.eq[kind]] : ['furn', kind]; if (s[1]) o[k] = s.concat(layName(p, k).replace(/^🏠 /, t('arHomeOf') + ' ')); });
  return o;
}
function arDist(p, a, b) {
  if (arLg()) { const L = lgNowLay(p), f = k => { const o = L.fl[+k.slice(1)]; return o && !o.away ? lgPlBox(o) : null; }, x = f(a), y = f(b); return x && y ? arGap(x, y) : 99; }
  const L = layOf(p); return L.lay[a] && L.lay[b] ? arGap(layBox(L.items[a], L.lay[a]), layBox(L.items[b], L.lay[b])) : 99;
}
function arMission(p) {
  const T = todNorm(p), day = arDay(), R = arLg() ? 'lg' : 'shop'; if (!isObj(T.miss)) T.miss = {}; if (!T.missD || T.missD.d !== day) T.missD = { d: day, n: 0 };
  if (T.missD.n >= AR_MISS) return null;
  const K = arMissKeys(p), box = arBox(p); let m = T.miss[R];
  if (m && (m.t === 'near' ? K[m.a] && K[m.b] && K[m.a][1] === m.ai && K[m.b][1] === m.bi && m.ai !== m.bi : true)) return m;                // "take it out" stays until arEval has seen it and paid the stars
  if (box.length && Math.random() < .45) { const x = box[Math.floor(Math.random() * box.length)]; return T.miss[R] = { t: 'out', k: x.k, id: x.id, s: x.snap, e: x.e, nm: x.name }; }
  const ks = Object.keys(K).sort(() => Math.random() - .5), small = k => /^(plant|nest)/.test(k) || /^f\d/.test(k) || ['basket', 'dogh', 'cattw', 'cage'].includes(k);
  for (const a of ks.filter(small)) for (const b of ks) if (a !== b && K[a][1] !== K[b][1] && arDist(p, a, b) > 1.9) return T.miss[R] = { t: 'near', a, b, ai: K[a][1], bi: K[b][1] };
  return T.miss[R] = null;
}
function arMissHtml(p) {
  const T = todNorm(p), m = arMission(p), K = arMissKeys(p), img = (s, id, e) => '<span class="arim"><i data-snap="' + s + '" data-sid="' + id + '">' + (e || '✨') + '</i></span>', gift = T.giftD !== arDay();
  return '<div class="arst">⭐ <b>' + T.stars + '</b></div>' + (m ? '<button class="armiss" data-act="arMissSay" aria-label="' + t('arMissL') + '">🔊' + (m.t === 'near' ? img(K[m.a][0], K[m.a][1]) + '<b class="flip">➜</b>' + img(K[m.b][0], K[m.b][1]) : '<span class="arim">📦</span><b class="flip">➜</b>' + img(m.s, m.k === 'lgu' ? 'u' : m.k === 'lgt' ? 't' : m.id, m.e)) + '<em>⭐⭐</em></button>' : '') +
    (gift ? '<button class="argift" data-act="arGift" aria-label="' + t('arGiftL') + '">🎁<b>1</b></button>' : '');
}
function arMissTxt(p, m) { const K = arMissKeys(p); return m.t === 'near' ? t('arMissNear', { a: (K[m.a] || [])[2] || '', b: (K[m.b] || [])[2] || '' }) : t('arMissOut', { a: m.nm || '' }); }
function arMissDone(p, sel) {
  const T = p.tod, R = arLg() ? 'lg' : 'shop', m = T.miss && T.miss[R]; if (!m) return false;
  return m.t === 'near' ? arDist(p, m.a, m.b) < 1.2 : !arBox(p).some(x => x.k === m.k && x.id === m.id);
}

/* ---------- something moved: called by room3d.js after every change ---------- */
function arChanged() {
  if (!arOn() || S.arBusy) return; clearTimeout(S.arT); S.arT = setTimeout(arEval, 60);
}
async function arEval() {
  if (!arOn() || !S.cur) return; const p = S.cur, lg = arLg();
  if (isTod(p)) {
    if (arMissDone(p)) { const T = p.tod; T.miss[lg ? 'lg' : 'shop'] = null; T.missD.n++; todConfetti(); await todStar(p, 2, 'mission'); todSay('arMissYes'); setTimeout(() => { if (arOn()) { arSync(); const m = arMission(S.cur); if (m) setTimeout(() => arOn() && todSay2t(arMissTxt(S.cur, m)), 1900); } }, 500); }
    arSync(); return;
  }
  const A = arNorm(p), k = lg ? 'lg' : 'shop', F = arFacts(p, lg), st = arStyle(p, lg, F), o = S.arS0 && S.arS0.k === k ? S.arS0.st : st, sets = arSets(p, lg, F).filter(s => s.n === s.of); let save = false;
  const up = ['cosy', 'colours', 'walk', 'special'].map(q => [q, st[q] - o[q]]).sort((a, b) => b[1] - a[1])[0]; S.arS0 = { k, st };
  if (up[1] >= 3) arChip('💚 ' + t('arFits', { n: bdi('+' + up[1]), x: t('arS_' + up[0]) }));
  if (!isObj(A.on)) A.on = {}; const was = A.on[k] | 0; if (was !== sets.length) { A.on[k] = sets.length; save = true; if (sets.length > was) { sfx.star(); todConfetti(); toast(t('arSetYes', { x: sets[sets.length - 1].e + ' ' + t('arSet_' + sets[sets.length - 1].id) }), '🎉'); } }
  if (st.stars > (A.best[k] | 0)) { const n = st.stars - (A.best[k] | 0); A.best[k] = st.stars; save = true; if (S.arSeen) { addXp(4 * n); sfx.up(); toast(t('arStars', { n: st.stars }), '⭐'); } }
  const w = arWish(p, lg);
  if (w && !w.done && w.L.every(r => arReq(F, r))) { w.done = true; w.day = today(); save = true; A.cnt.wish = (A.cnt.wish | 0) + 1; earn(p, lp(w.r), 'mission'); addXp(8); sfx.cha(); todConfetti(); toast(t('arWishYes', { n: t('arW_' + w.who), m: money(lp(w.r)) }), '💌'); checkBadges(); }
  S.arSeen = true; if (save) await saveP(); arSync();
}
function arChip(txt) { const b = document.createElement('div'); b.className = 'archip'; b.innerHTML = txt; document.body.appendChild(b); setTimeout(() => b.remove(), 1700); }
const todSay2t = txt => { todVoice(txt, S.lang); todBubble(txt); };

/* ---------- drag a picture from the box into the room ---------- */
document.addEventListener('pointerdown', e => {
  const c = e.target && e.target.closest ? e.target.closest('.arbox .tcard[data-dr]') : null; if (!c || e.button > 0 || !arOn()) return;
  S.arDrag = { id: e.pointerId, el: c, x: e.clientX, y: e.clientY, k: c.dataset.k, tid: c.dataset.id, buy: c.dataset.dr === '2' };
});
document.addEventListener('pointermove', e => {
  const D = S.arDrag; if (!D || D.id !== e.pointerId) return; const dx = e.clientX - D.x, dy = e.clientY - D.y;
  if (!D.g) { if (Math.hypot(dx, dy) < 12) return; if (Math.abs(dx) > Math.abs(dy) * 1.4) { S.arDrag = null; return; }       // sideways: the strip scrolls
    const g = document.createElement('div'); g.className = 'arghost'; g.innerHTML = D.el.querySelector('i').innerHTML; document.body.appendChild(g); D.g = g; D.el.classList.add('lift'); sfx.tick(); try { D.el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } }
  e.preventDefault(); D.g.style.left = e.clientX + 'px'; D.g.style.top = e.clientY + 'px';
}, { passive: false });
const arEnd = async e => {
  const D = S.arDrag; if (!D || D.id !== e.pointerId) return; S.arDrag = null; if (!D.g) return; D.g.remove(); D.el.classList.remove('lift');
  S.arNoTap = performance.now() + 350; const b = $('.arbox'), r = b ? b.getBoundingClientRect() : null, rm = $('#room'), q = rm ? rm.getBoundingClientRect() : null;
  if (e.type === 'pointercancel' || !r || !q || (e.clientY > r.top && e.clientY < r.bottom) || e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) return;
  const d = { k: D.k, id: D.tid, at: [e.clientX, e.clientY] }; await (D.buy ? ACT.arBuy(d) : arLg() ? ACT.lgBoxPut(d) : ACT.trayPut(d));
};
document.addEventListener('pointerup', arEnd); document.addEventListener('pointercancel', arEnd);
document.addEventListener('click', e => { if (S.arNoTap && performance.now() < S.arNoTap && e.target.closest && e.target.closest('.arbox')) { S.arNoTap = 0; e.stopPropagation(); e.preventDefault(); } }, true);

/* ---------- taps ---------- */
const _arSheet = sheet; sheet = function () { if (S.arQuiet) return; return _arSheet.apply(this, arguments); };       // buying from the strip opens no sheet
const _arPut = ACT.trayPut, _arAway = ACT.trayAway, _arLgAway = ACT.lgArrAway, _arDone = ACT.edDone;
Object.assign(ACT, {
  async trayPut(d) {                               // the shop: out of the box (at = where the finger let it go)
    S.arBusy = true; try { await _arPut.call(ACT, d); } finally { S.arBusy = false; }
    const st = window.ROOM3D && ROOM3D.edState ? ROOM3D.edState() : null; if (st && st.on && st.sel && d.at) ROOM3D.edDropAt(st.sel, d.at[0], d.at[1]);
    S.arNew = null; if (isTod() && st && st.sel) todRubFx(document.querySelector('.arbox'), '✨'); arChanged();
  },
  async trayAway() { S.arBusy = true; try { await _arAway.call(ACT); } finally { S.arBusy = false; } arChanged(); },
  lgArrAway() { _arLgAway.call(ACT); arSync(); arChanged(); },
  async lgBoxPut(d) {                              // the lounge: a table, a plant, a fun thing or a wall thing out of the box
    const p = S.cur; if (!window.ROOM3D || !ROOM3D.lgArrLay || !lgArrSave(ROOM3D.lgArrLay())) { sfx.err(); return; }
    const D = lgDec(p), L = lgLayOf(D); let key = null;
    if (d.k === 'lgt' || d.k === 'lgu') { const i = +d.id, u = d.k === 'lgu', q = (u ? L.tt : L.tabs)[i]; if (!q || !lgOff(q)) return; const at = lgTabSpot(L, u, i); if (at) { if (u) D.tt[i] = [+(at[0] - LGG.x1).toFixed(2), at[1]]; else D.tabs[i] = at; key = (u ? 'u' : 't') + i; } }
    else { const th = lgThing(d.id); if (!th || !lgStored(D, d.id)) return; const at = lgFreeSpot(p, th.fun ? 'fun' : th.kind, d.id), D2 = lgDec(p); if (at) { const a = th.kind === 'f' ? D2.fl : D2.wl; a.push(Object.assign({ id: d.id }, at)); key = (th.kind === 'f' ? 'f' : 'w') + (a.length - 1); } }
    if (!key) { toast(t('lgRoomFull'), '📐'); sfx.err(); if (isTod()) todSay('todFull'); return; }
    ROOM3D.lgReload(key); if (d.at) ROOM3D.lgDropAt(key, d.at[0], d.at[1]); lgArrSave(ROOM3D.lgArrLay()); S.arNew = null; sfx.pop(); if (isTod()) todRubFx(document.querySelector('.arbox'), '✨'); await lgSave(); arSync(); arChanged();
  },
  async arBuy(d) {
    const p = S.cur, x = arShop(p).find(q => q.k === d.k && q.id === d.id); if (!x) return; const lg = arLg(), tod = isTod(p);
    if (tod) {
      const T = todNorm(p); if (T.stars < x.stars) { T.wish = { k: x.k, id: x.id }; await saveP(); sfx.pop(); arSync(); todSay('todWishSet', { n: x.stars - T.stars }); return; }
      if (S.todBuy !== x.k + ':' + x.id) { S.todBuy = x.k + ':' + x.id; sfx.tick(); arSync(); todSay('todBuyQ'); return; }
    } else if (p.cash < x.price) { toast(t('notEnough'), '⚠️'); sfx.err(); return; }
    const ed = !lg && ROOM3D.edState().lay, before = lg ? null : Object.keys(layItems(p)); if (ed) p.room.lay = ed; if (lg && !lgArrSave(ROOM3D.lgArrLay())) { sfx.err(); return; }
    const n0 = lg ? [lgDec(p).fl.length, lgDec(p).wl.length] : null; S.arQuiet = true; S.arBusy = true;
    try { if (tod) await ACT.todBuy({ k: x.k, id: x.id }); else if (lg) await ACT.lgThingBuy({ id: x.id }); else if (x.k === 'furn') await ACT.buyFurn({ id: x.id }); else if (x.k === 'decor') await ACT.buyDecor({ id: x.id }); else if (x.k === 'rug') await ACT.roomPick({ k: 'rug', v: ROOM_RUGS[0] }); else await ACT.roomPick({ k: 'item', v: x.id }); } finally { S.arQuiet = false; S.arBusy = false; }
    if (lg) { const D = lgDec(p), k = D.fl.length > n0[0] ? 'f' + (D.fl.length - 1) : D.wl.length > n0[1] ? 'w' + (D.wl.length - 1) : null; ROOM3D.lgReload(k); if (k && d.at) { ROOM3D.lgDropAt(k, d.at[0], d.at[1]); lgArrSave(ROOM3D.lgArrLay()); await lgSave(); } arSync(); }
    else { const add = Object.keys(layItems(p)).find(k => !before.includes(k)) || null; ROOM3D.edReload(add); await saveP(); render(); if (add && d.at) ROOM3D.edDropAt(add, d.at[0], d.at[1]); }
    arChanged();
  },
  arDice() { const ok = window.ROOM3D && (arLg() ? ROOM3D.lgShuffle() : ROOM3D.edShuffle()); if (ok) { sfx.whoosh(); toast(t('arDiced'), '🎲'); } arChanged(); },
  arOpen(d) { const wide = window.innerWidth >= 800 || !sideOn(); S.arOpen = S.arOpen || {}; S.arOpen[d.v] = !(S.arOpen[d.v] != null ? S.arOpen[d.v] : wide); sfx.tick(); arSync(); },
  arCat(d) { S.arCat = d.v; S.todBuy = null; sfx.tick(); const r = $('.arbox .trow'); if (r) r.scrollLeft = 0; arSync(); todSay('arCat_' + d.v); },
  arMissSay() { const m = arMission(S.cur); if (m) todSay2t(arMissTxt(S.cur, m)); },
  async arTheme(d) { await arSetTheme(S.cur, arLg(), d.v); sfx.whoosh(); if (d.v) todConfetti(); todSay('arTh_' + (d.v || 'none')); if (arLg()) { await lgSave(); ROOM3D.lgReload(null); arSync(); } else { await saveP(); render(); } },
  async arGift() {                                 // a surprise every day: something new for the box (stars when the child has everything)
    const p = S.cur, T = todNorm(p); if (T.giftD === arDay()) return; T.giftD = arDay();
    const L = todList(p).filter(x => !todOwn(p, x) && x.price <= 16 && x.tab !== 'things'), x = L[Math.floor(Math.random() * L.length)]; todConfetti(); sfx.up();
    if (!x) { await todStar(p, 3, 'gift'); todSay('arGiftStars'); arSync(); return; }
    T.own[x.k + ':' + x.id] = 1; if (T.wish && T.wish.k === x.k && T.wish.id === x.id) T.wish = null;
    if (x.k === 'd') { if (!p.owned.includes(x.id)) p.owned.push(x.id); } else if (x.k === 'f') p.room.furn = Object.assign({}, p.room.furn, { [x.id]: false }); else if (x.k === 'l') { const D = lgDec(p); D.own[x.id] = (D.own[x.id] | 0) + 1; }
    S.arCat = 'all'; const b = arBox(p).find(q => q.id === x.id); S.arNew = b ? b.k + ':' + b.id : null; todAdd(p, 'gift'); await saveP(); arSync(); arPop(b || { snap: 'item', id: x.id, e: x.e, k: '' }); todSay('arGiftYes');
    const r = $('.arbox .trow'), n = r && r.querySelector('.new'); if (n && n.scrollIntoView) n.scrollIntoView({ inline: 'center', block: 'nearest' });
  },
});
function arPop(x) { const b = document.createElement('div'); b.className = 'arpop'; b.innerHTML = arPic(x); document.body.appendChild(b); arFill(); setTimeout(() => b.remove(), 2600); }
/* a magic theme (little ones): walls, floor and a few 3D things; the furniture takes a colour that suits it */
async function arSetTheme(p, lg, id) {
  if (lg) { const d = lgDec(p); if (id) d.th = id; else delete d.th; return; }
  const r = p.room; if (id && !r.th) r.th0 = r.wood || 'oak'; if (id) { r.th = id; r.wood = { jungle: 'oak', sea: 'sky', space: 'white', candy: 'pink' }[id]; } else { if (r.th) r.wood = r.th0 || 'oak'; delete r.th; delete r.th0; }
}
/* the nearest free place for a table coming out of the box: its old one first */
function lgTabSpot(L, u, i) {
  const a = u ? L.tt : L.tabs, q = a[i], x0 = u ? LGG.x1 + 1.1 : -2.9, x1 = u ? LGG.tx1 - 1.4 : LGG.x1 - 1, T = [[q[0], q[1]]]; for (let x = x0; x <= x1 + .01; x += .25) for (let z = -1.9; z <= 1.96; z += .25) T.push([+x.toFixed(2), +z.toFixed(2)]);
  T.sort((m, n) => Math.hypot(m[0] - q[0], m[1] - q[1]) - Math.hypot(n[0] - q[0], n[1] - q[1])); const c = lgCopyL(L);
  for (const s of T) { (u ? c.tt : c.tabs)[i] = s; if (!lgFitOne(c, (u ? 'u' : 't') + i, LGG.terr) && lgFit(c, LGG.terr).ok) return s; }
  return null;
}
const lgCopyL = L => ({ tabs: L.tabs.map(a => a.slice()), tt: (L.tt || []).map(a => a.slice()), fl: L.fl.map(o => Object.assign({}, o)), wl: L.wl.map(o => Object.assign({}, o)) });

/* ---------- drawing: the strip keeps its place, the first look says the mission ---------- */
const _arRender = render;
render = function () {
  const row = $('.arbox .trow'), sc = row ? row.scrollLeft : 0, was = S.arWas;
  if (!(S.view === 'lounge' && S.lgArr)) S.lgArr0 = null; else if (!S.lgArr0 && S.cur && S.cur.lg) { const d = lgDec(S.cur); S.lgArr0 = JSON.stringify([d.tabs, d.tt, d.fl, d.wl]); }
  const r = _arRender.apply(this, arguments), now = arOn() ? S.view : ''; S.arWas = now;
  document.body.classList.toggle('aron', !!now);
  if (now) { const q = $('.arbox .trow'); if (q && was === now) q.scrollLeft = sc; arFill(); if (was !== now) { S.arS0 = null; S.arSeen = false; S.arNew = null; if (!isTod()) arChanged(); else { S.arCat = 'all'; const m = arMission(S.cur); if (m) setTimeout(() => { if (arOn()) todSay2t(arMissTxt(S.cur, m)); }, 2600); } } }
  return r;
};
/* v44.1: after an update a thing in the shop may find no room any more (it was neither in the room nor in the box). Now furniture goes into the box until everything has its place. */
function shopMend(p) {
  if (!p || !p.room || !feat(p, 'room')) return false; const r = p.room; let ch = false;
  for (let n = 0; n <= FURN.length; n++) {
    const F = layOf(p).fail; if (!F.length) break;
    const on = furnOn(p).map(f => f[0]), k = F.find(x => on.includes(x)) || on[on.length - 1]; if (!k) break;
    r.furn = Object.assign({}, r.furn, { [k]: false }); ch = true;
  }
  return ch;
}
const _arOpen = openProfile;
openProfile = async function (id) {
  await _arOpen(id); const p = S.cur; if (!p || p.id !== id || !shopMend(p)) return;
  const L = normStock(); if (L.length) await saveStock(L, true); await saveP(); render();
};
