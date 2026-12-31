/* MyShop v46.2: the polished look: a soft studio light, brick and wood textures, soft shadows in the corners, clouds,
   and the free models (models3d.js) of the products, dishes, plants, chairs, cars and houses, drawn with the game's own materials so they can be recoloured. */
import { MODELS } from './models3d.js';
import { MODELS2 } from './toys3d.js';
Object.assign(MODELS, MODELS2);                         // v47: the item library's models

/* a soft studio light from all sides: bright from above, warm from the window side, cool from the other, a little wood colour from the floor.
   It is worked out once into 9 numbers per colour (a light probe), so it costs the phone next to nothing (a real reflection picture made every frame half as slow again) */
export function studioLight(THREE) {
  const sh = new THREE.SphericalHarmonics3(), n = 1600, B = new Array(9), d = new THREE.Vector3(), c = new THREE.Color(), C = s => new THREE.Color(s), base = C('#DDE3EE');
  const L = [[[0, 1, 0], C('#FFFFFF'), 1.5, 2], [[-.8, .45, .36], C('#FFF1DC'), 1.9, 4], [[.93, .3, -.3], C('#CFE4FF'), .8, 3], [[.2, .2, 1], C('#FFFFFF'), .5, 3], [[0, -1, 0], C('#C9A488'), .1, 2]].map(q => [new THREE.Vector3(...q[0]).normalize(), q[1], q[2], q[3]]);
  for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; d.set(Math.cos(a) * r, y, Math.sin(a) * r); c.copy(base).multiplyScalar(y < 0 ? .75 + y * .2 : 1); L.forEach(([v, k, p, e]) => { const t = Math.max(0, d.dot(v)) ** e * p; c.r += k.r * t; c.g += k.g * t; c.b += k.b * t; });
    THREE.SphericalHarmonics3.getBasisAt(d, B); for (let k = 0; k < 9; k++) { const w = B[k] * 4 * Math.PI / n, q = sh.coefficients[k]; q.x += c.r * w; q.y += c.g * w; q.z += c.b * w; } }
  return new THREE.LightProbe(sh, 1);
}
const rnd = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };          // the same picture every time

/* the sky with a few soft clouds; W / H is the shape of the view, so the clouds never look squeezed */
export function skyDraw(q, w, h, eve) {
  const gr = q.createLinearGradient(0, 0, 0, h), R = rnd(eve ? 77 : 41);
  (eve ? [[0, '#1E2A5A'], [.5, '#3B4A8C'], [.85, '#E9A67A'], [1, '#F6C99B']] : [[0, '#6DB9FF'], [.45, '#AEDCFF'], [.8, '#FFEBCB'], [1, '#FFF4E3']]).forEach(([o, c]) => gr.addColorStop(o, c)); q.fillStyle = gr; q.fillRect(0, 0, w, h);
  if (eve) { for (let i = 0; i < 46; i++) { q.fillStyle = `rgba(255,247,210,${(.25 + R() * .6).toFixed(2)})`; const s = 1 + R() * 1.6; q.beginPath(); q.arc(R() * w, R() * h * .55, s, 0, 7); q.fill(); } }
  const u = Math.min(w, h), puff = (x, y, r, a) => { const g = q.createRadialGradient(x, y, 0, x, y, r), c = eve ? '150,160,215' : '255,255,255'; g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.55, `rgba(${c},${a * .62})`); g.addColorStop(1, `rgba(${c},0)`); q.fillStyle = g; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); };
  [[.1, .15, 1], [.4, .06, .7], [.72, .1, .9], [.94, .27, 1.15], [.04, .42, .8]].forEach(([x, y, k]) => { for (let i = 0; i < 9; i++) { const d = i / 8 - .5; puff(x * w + d * u * .42 * k, y * h + (R() - .5) * u * .02 - (1 - Math.abs(d) * 2) * u * .028 * k, u * (.05 + (1 - Math.abs(d) * 1.6) * .05) * k, eve ? .16 : .5); } });
}

/* wooden boards with grain */
export function boards(q, w, h, a, shade) {
  const R = rnd(9), n = 8, H = h / n;
  for (let y = 0; y < n; y++) { const cut = [0, w * (.12 + R() * .3), w * (.58 + R() * .3), w], first = shade(a, .93 + R() * .09);
    for (let i = 0; i < 3; i++) { const x0 = cut[i], x1 = cut[i + 1]; q.fillStyle = i === 1 ? shade(a, .93 + R() * .09) : first; q.fillRect(x0, y * H, x1 - x0, H);
      q.save(); q.beginPath(); q.rect(x0, y * H, x1 - x0, H); q.clip();
      for (let k = 0; k < 9; k++) { const yy = y * H + R() * H, b = (R() - .5) * H * .3; q.strokeStyle = `rgba(${k % 3 ? '110,62,24' : '255,240,214'},${(.05 + R() * .09).toFixed(3)})`; q.lineWidth = 1 + R() * 2.5; q.beginPath(); q.moveTo(x0, yy); q.bezierCurveTo(x0 + (x1 - x0) * .3, yy + b, x0 + (x1 - x0) * .7, yy - b, x1, yy); q.stroke(); }
      q.restore(); if (i) { q.fillStyle = 'rgba(80,42,14,.3)'; q.fillRect(x0 - 1, y * H, 2.5, H); q.fillStyle = 'rgba(255,246,228,.25)'; q.fillRect(x0 + 1.5, y * H, 2, H); } }
    q.fillStyle = 'rgba(80,42,14,.3)'; q.fillRect(0, y * H, w, 2.5); q.fillStyle = 'rgba(255,246,228,.28)'; q.fillRect(0, y * H + 2.5, w, 2); }
}
/* bricks in light greys: the colour comes from the wall itself */
export function brickDraw(q, w, h) {
  const R = rnd(5), rows = 8, cols = 4, H = h / rows, W = w / cols; q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, w, h);
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) { const X = x * W + (y % 2) * W / 2, v = Math.round(206 + R() * 34), v2 = x === -1 && y % 2 === 0 ? 0 : v; if (!v2) continue; q.fillStyle = `rgb(${v},${v},${v})`;
    [X, X + w].forEach(a => { q.beginPath(); q.roundRect(a + 2.5, y * H + 2.5, W - 5, H - 5, 3); q.fill(); }); q.fillStyle = 'rgba(0,0,0,.07)'; [X, X + w].forEach(a => q.fillRect(a + 4, y * H + H - 6, W - 8, 3)); }
}

const TINT = { Plant_Green: '#4DAE4B', DarkGreen: '#2F9E58', PaleGreen: '#8CCB63', LightGreen: '#5DB94A', Wood: '#A9744A', Wood_Dark: '#8B5A33', Cushin: '#F2E3CF', DarkRed: '#D8322F', DarkBrown: '#7A4424', Brown: '#8A5A33', LightYellow: '#F0B45E', Cheese: '#FFD23F', White: '#FFFFFF', Red: '#F0433A', Yellow: '#FFCF3A', Kitchen: '#7FB8AA', Black: '#3B3F4C', PalePink: '#FF86B8', PalePink2: '#B57BE8', Pink: '#FF8CC6' };

/* K: room3d.js's drawing kit */
export function makeLook(K) {
  const { THREE, geo, RB, M, GLOW, grp, add, shade, tex, light } = K;
  const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
  function geoOf(name, i) { const RL = K.RLn(), q = RL && RL.autoGeo(name, i); if (q) return q;                               // flat triangles with soft normals where the angle between them is small
    return geo('md' + name + i, () => { const m = MODELS[name].m[i], V = new Int16Array(b64(m[2])), T = new Uint16Array(b64(m[3])), n = T.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), F = [], at = new Map();
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      for (let t = 0; t < n; t += 3) { [a, b, c].forEach((v, k) => { v.fromArray(V, T[t + k] * 3).multiplyScalar(1 / 32000); v.toArray(P, (t + k) * 3); }); F.push(b.clone().sub(a).cross(c.clone().sub(a))); for (let k = 0; k < 3; k++) { const q = T[t + k]; if (!at.has(q)) at.set(q, []); at.get(q).push(t / 3); } }
      const U = F.map(f => f.clone().normalize()), s = new THREE.Vector3();
      for (let t = 0; t < n; t++) { const f = (t / 3) | 0; s.set(0, 0, 0); at.get(T[t]).forEach(j => { if (U[j].dot(U[f]) > .55) s.add(F[j]); }); s.normalize(); s.toArray(N, t * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.computeBoundingSphere(); return g; });
  }
  const matOf = (m, o, name) => { const RL = K.RLn(), t = o.tint && (typeof o.tint === 'function' ? o.tint(m[0], m[1]) : o.tint[m[0]]); return t && t.isMaterial ? t : /^Light$/.test(m[0]) && o.glow ? GLOW(o.glow) : RL ? RL.mat(RL.autoClass(name, m[0]), t || TINT[m[0]] || m[1]) : M(t || TINT[m[0]] || m[1]); };
  /* one model: h = its height or w = its longest side (metres), tint = { material: colour }, ry; it stands on y = 0, centred */
  const FRIES = g => { add(RB(.32, .26, .18, .03), M('#E63946'), 0, .13, 0, g); [-.1, 0, .1].forEach(x => add(RB(.035, .2, .185, .005), M('#FFFFFF'), x, .12, 0, g)); for (let i = 0; i < 14; i++) { const m = add(RB(.036, .3, .036, .006), M(i % 3 ? '#FFD23F' : '#F5B921'), (i % 7 - 3) * .043, .27 + (i * 5 % 7) * .013, i < 7 ? -.04 : .035, g); m.rotation.set((i < 7 ? -1 : 1) * .07, 0, -(i % 7 - 3) * .055); } return g; };      // v47: the pack's box is empty, so ours is full
  const MD = (name, par, o) => { o = o || {}; const D = MODELS[name], g = grp(o.x || 0, o.y || 0, o.z || 0, par); if (name === 'Fries') { g.scale.setScalar((o.h || (o.w || .4) * 1.2) / .5); g.rotation.y = o.ry || 0; return FRIES(g); } g.scale.setScalar(o.h ? o.h / D.d[1] : (o.w || 1)); g.rotation.y = o.ry || 0; D.m.forEach((m, i) => add(geoOf(name, i), matOf(m, o, name), 0, 0, 0, g)); return g; };
  /* one city piece on its own grid (x = its middle, y = its foot, front to +z): sx, sy, sz = how much smaller than real */
  const CP = (name, par, o) => { const [a, b] = MODELS[name].o, k = Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = grp(o.x || 0, o.y || 0, o.z || 0, par), q = grp((a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2, g); q.scale.setScalar(k); g.scale.set(o.sx || .6, o.sy || o.sx || .6, o.sz || .6); g.rotation.y = o.ry || 0; MODELS[name].m.forEach((m, i) => add(geoOf(name, i), matOf(m, o, name), 0, 0, 0, q)); return g; };
  const BRICK = c => { const m = M(c, { roughness: .92 }); m.userData.brick = true; return m; };

  /* ---------- products: the model comes from the product's name (English, French or Arabic), else a tasty one picked for it ---------- */
  const WORDS = [['soda|juice|jus|cola|limo|عصير|كولا|ليمون', 'Soda'], ['pine ?apple|pumpkin|citrouille|يقطين|قرع', 'Pumpkin'], ['apple|pomme(?! de)|تفاح', 'Apple'], ['banan|موز', 'Banana'], ['orange|برتقال', 'Orange'], ['bread|pain|baguette|خبز', 'Bread'], ['burger|برغر|همبرغر', 'Burger'], ['donut|doughnut|beignet|دونات', 'Donut1'], ['croissant|كرواسون', 'Croissant'], ['pizza|بيتزا', 'Pizza_Slice'], ['hot ?-?dog|هوت', 'Hotdog'], ['fries|frites|بطاطا|بطاطس', 'Fries'], ['waffle|gaufre|وافل', 'Waffle'], ['pancake|crepe|crêpe|بان ?كيك', 'Pancakes_Stack'], ['choc|شوكولا', 'ChocolateBar'],
    ['ice ?cream|glace|مثلجات|بوظة|آيس', 'IceCream_2'], ['cupcake|muffin|cake|gateau|gâteau|كعك|كيك', 'Cupcake'], ['carrot|carotte|جزر', 'Carrot'], ['tomat|طماطم', 'Tomato'], ['peanut|butter|cacahu', 'PeanutButter'], ['jam|honey|miel|confiture|مربى|عسل', 'Jar_Large'], ['avocado|avocat|أفوكادو', 'Avocado'], ['broccoli|بروكلي', 'Broccoli'], ['eggplant|aubergine|باذنجان', 'Eggplant'], ['lettuce|salad|laitue|خس|سلطة', 'Lettuce'], ['popsicle|lolly', 'Popsicle_Multiple'], ['fish|poisson|سمك', 'Fish'], ['steak|meat|viande|لحم', 'Steak'], ['chicken|poulet|دجاج', 'ChickenLeg'], ['egg|oeuf|œuf|بيض', 'Egg_Fried']].map(([r, n]) => [new RegExp(r, 'i'), n]);
  const BYW = { Pizza_Slice: .5, Fish: .5, Steak: .42, ChocolateBar: .42, Waffle: .42, Fries: .4, Hotdog: .5, Bread: .5, Burger: .46, ChickenLeg: .46, Egg_Fried: .42, Pancakes_Stack: .46, Lettuce: .5, Banana: .5 }, BYH = { Popsicle_Multiple: .52, Carrot: .55, Soda: .55, IceCream_2: .56, IceCream_3: .5 };
  const LEAN = { Pizza_Slice: 1, ChocolateBar: 1, Waffle: 1, Steak: 1, Fish: 1, Egg_Fried: 1 }, PILE = { Apple: .3, Orange: .28, Tomato: .26, Avocado: .34, Cupcake: .34 };
  const ANYF = ['Apple', 'Cupcake', 'Bread', 'Donut1', 'Croissant', 'Orange', 'Burger', 'Jar_Large'], ANYC = ['IceCream_2', 'Soda', 'Popsicle_Multiple', 'IceCream_3'];
  const modelFor = (x, any, hash) => { const w = WORDS.find(q => q[0].test(String(x && x.name || ''))); return w ? w[1] : any[hash(x ? x.id : 1) % any.length]; };
  function goods(g, x, any, hash) {
    const n = modelFor(x, any, hash);
    if (PILE[n]) { [[-.15, 0, .06, .3], [.15, 0, .02, 1.6], [0, 0, -.16, 2.9]].forEach(([a, y, z, r]) => MD(n, g, { h: PILE[n], x: a, z, ry: r })); if (n !== 'Avocado' && n !== 'Cupcake') MD(n, g, { h: PILE[n], y: PILE[n] * .8, z: -.03, ry: 4 }); return; }
    if (n === 'Donut1') { ['Donut1', 'Donut2', 'Donut1'].forEach((m, i) => MD(m, g, { w: .42, y: i * .125, x: (i % 2) * .04, ry: i })); return; }
    if (n === 'Croissant') { [[0, .12, .15], [.02, -.13, -.2]].forEach(([a, z, r]) => MD(n, g, { w: .46, x: a, z, ry: r })); return; }
    const q = MD(n, g, BYW[n] ? { w: BYW[n] } : { h: BYH[n] || .42 }); if (LEAN[n]) { q.position.set(0, .2, 0); if (n === 'Pizza_Slice') q.rotation.set(-1.15, Math.PI, 0, 'YXZ'); else q.rotation.x = 1.15; }
  }
  /* the food on a plate: [model, size, moved to the side] */
  const DISH = { croissant: [['Croissant', .24]], eggs: [['Egg_Fried', .2, -.03], ['Bacon_Cooked', .2, .06]], cakeslice: [['Cupcake', .13]], cookies: [['Donut1', .2]], shake: [['Soda', .13]], juice: [['Soda', .12]], sandwich: [['Burger', .2]], pizza: [['Pizza', .3]], salad: [['Lettuce', .22], ['Tomato', .07, .02]], couscous: [['CookingPot2_Soup', .27]], soup: [['CookingPot2_Soup', .25]], grill: [['ChickenLeg', .22, -.02], ['Fries', .1, .08]], pastadish: [['Pancakes_Stack', .22]], flan: [['Pancakes_Stack', .18]] };
  const dish = (par, id, x, y, z, ry) => { const D = DISH[id]; if (!D) return false; D.forEach(([n, w, dx]) => MD(n, par, Object.assign({ x: x + (dx || 0), y, z, ry }, n === 'Cupcake' || n === 'Soda' ? { h: w * 1.75 } : { w: w * 1.2 }))); return true; };
  const pastries = g => [['Croissant', -.45, .1], ['Croissant', -.45, -.12], ['Donut1', -.18, .1], ['Donut2', -.18, -.12], ['Cupcake', .08, .1], ['Cupcake', .08, -.12], ['Waffle', .32, .1], ['Pizza_Slice', .34, -.12], ['Pancakes_Stack', .52, 0]].forEach(([n, x, z]) => MD(n, g, Object.assign({ x, z, y: .04, ry: .5 }, n === 'Cupcake' ? { h: .2 } : { w: .2 })));
  const PLANTS = { plant_pot: g => MD('Houseplant_5', g, { w: 1.05, tint: { Black: '#F2F0EA' } }), plant_cactus: g => MD('Houseplant_3', g, { h: 1.05, tint: { Black: '#E76F51' } }), plant_palm: g => MD('Houseplant_1', g, { h: 1.2, tint: { Black: '#D9A273' } }) };
  const DESKS = { counter_apple: g => MD('Apple', g, { h: .34 }), counter_ice: g => MD('IceCream_2', g, { h: .55 }), counter_flowers: g => MD('Houseplant_4', g, { h: .55, tint: { Black: '#7DD3FC' } }) };

  /* ---------- the houses over the road, built from the city pieces; local axes: x along the street from 0 to W, the fronts at z = 0 looking to +z ---------- */
  const WALLC = ['#D9795B', '#F0D3A0', '#8FC3B0', '#C3AEDD', '#EFAFB8', '#9FC3E6'], SHOPC = ['#C0483A', '#2A9D8F', '#E9A23B', '#3E6FB0'], ROOFC = ['#6B7FA3', '#5F8F96', '#8A86A8'];
  function houses(g, W, eve, k0) {
    const n = Math.max(2, Math.round(W / 2.7)), w = W / n, sx = w / 4, S = .56, H = 3 * S, GL = eve ? GLOW('#E9B860') : K.RLn() ? K.RLn().mat('china', '#6E8CA0') : M('#BFE3F7', { roughness: .15 }), G2 = eve ? GLOW('#7C5A2C') : K.RLn() ? K.RLn().mat('china', '#51677A') : M('#9CCBE8', { roughness: .2 }), DK = eve ? M('#2B3763') : GL;
    for (let i = 0; i < n; i++) { const k = i + k0, C = WALLC[k % 6], A = SHOPC[k % 4], T = k % 3 === 1 ? '#FFFFFF' : '#F6EEDF', b = grp(i * w, 0, 0, g), up = 1 + (k % 6 === 3 ? 1 : 0), roof = k % 3 === 1, wn = ['cWinA', 'cWinB', 'cWinC'][k % 3];
      const tn = lit => ({ RedBrick: BRICK(C), RedBrick_Pale: BRICK(C), Trim: T, Trim_Green: A, Trim_Dark: k % 3 === 2 ? '#FFFFFF' : A, Trim_MetalConcrete: T, Glass: lit ? GL : DK, FakeInterior: lit ? G2 : DK, Roof_Slate: ROOFC[k % 3] });
      const P = (name, c, y, lit, o) => CP(name, b, Object.assign({ x: (c * 2 + 1) * sx, y, sx, sy: S, sz: S, tint: k % 3 === 2 && name === 'cWinC' ? Object.assign(tn(lit), { Trim: C }) : tn(lit) }, o || {}));
      const dr = k % 2; P(k % 2 ? 'cShopA' : 'cShopB', 1 - dr, 0, 1); CP('cDoorway', b, { x: (dr * 2 + 1) * sx, y: 0, z: -.12, sx: sx * .87, sy: S, sz: S, tint: tn(1) }); CP('cDoor', b, { x: (dr * 2 + 1.5) * sx, y: 0, z: -.1, sx, sy: S, sz: S, tint: { Trim_MetalConcrete: A, Glass: GL } });
      { const aw = grp((1 - dr) * 2 * sx + sx, H * .86, .02, b), m = 8, q = sx * 2 / m; for (let s = 0; s < m; s++) { const a = add(geo('hsaw' + q.toFixed(3), () => new THREE.BoxGeometry(q + .002, .03, .5)), M(s % 2 ? '#FFFFFF' : A), (s - m / 2 + .5) * q, -.09, .23, aw); a.rotation.x = .42; } }     // a striped awning over the shop window
      for (let u = 1; u <= up; u++) for (let c = 0; c < 2; c++) P(wn, c, H * u, (k + u + c) % 3);
      const top = H * (up + 1); for (let c = 0; c < 2; c++) if (roof) P(c ? 'cRoof' : 'cRoofW', c, top, 1, { sy: S * .72 }); else P(k % 2 ? 'cCornB' : 'cCornA', c, top, 0);
      add(geo('hsbk' + w.toFixed(3), () => new THREE.BoxGeometry(w - .02, 1, 1.1)), BRICK(shade(C, .92)), w / 2, (top + (roof ? .02 : .3)) / 2, -.69, b).scale.y = top + (roof ? .02 : .3);                     // the body behind the front
    }
  }
  /* the front of a shop as the street sees it: bricks above the window, a cornice, corner stones; W wide, middle at cx, on the plane z looking to -z */
  function facade(g, o) {
    const { W, cx, y, h, z, wall, trim } = o, n = Math.max(2, Math.round(W / 1.25)), w = W / n; add(geo('fcb' + [W.toFixed(2), h.toFixed(2)], () => new THREE.BoxGeometry(W, h - y, .05)), BRICK(wall), cx, (y + h) / 2, z, g);
    for (let i = 0; i < n; i++) CP('cCornA', g, { x: cx + (i - (n - 1) / 2) * w, y: h - .52, z: z + .02, sx: w / 2, sy: .55, sz: .55, ry: Math.PI, tint: { Trim: trim } });
    [-1, 1].forEach(s => { for (let k = 0; k * .46 < h - .5; k++) add(geo('fcq' + k % 2, () => new THREE.BoxGeometry(k % 2 ? .2 : .29, .42, .1)), M(trim), cx + s * (W / 2 - (k % 2 ? .1 : .145)), .25 + k * .46, z - .02, g); });
  }
  const cars = { '#E63946': 'sedan', '#2A9D8F': 'delivery' };
  const car = (g, c) => { const n = cars[c] || (c === '#4D9BFF' ? 'sedan' : 'taxi'); return MD(n, g, { w: n === 'delivery' ? 3 : 2.6, y: -.14, ry: Math.PI / 2 }); };

  /* ---------- soft shadows where things meet: [from, to, which way it fades] for each seam, all in one mesh ---------- */
  function seams(par, L, a) {
    const P = [], C = [], v = (p, k) => { P.push(...p); C.push(.2, .1, .05, k); }; L.forEach(([p, q, d, k]) => { k = (k || 1) * (a || .3); const p2 = p.map((s, i) => s + d[i]), q2 = q.map((s, i) => s + d[i]), pm = p.map((s, i) => s + d[i] * .35), qm = q.map((s, i) => s + d[i] * .35), h = k * .4; [[p, k], [q, k], [qm, h], [p, k], [qm, h], [pm, h], [pm, h], [qm, h], [q2, 0], [pm, h], [q2, 0], [p2, 0]].forEach(([t, z]) => v(t, z)); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 4)); g.userData.own = true; g.computeBoundingSphere();
    const m = new THREE.Mesh(g, SEAM); m.renderOrder = 1; par.add(m); return m;
  }
  const SEAM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }); SEAM.userData.keep = true;
  /* a soft square shadow under a piece of furniture */
  const SOFT = new THREE.MeshBasicMaterial({ color: '#3A200C', transparent: true, depthWrite: false, opacity: .42, map: tex(128, 128, (q, w, h) => { const im = q.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = t => { t = Math.min(1, Math.max(0, (1 - Math.abs(t / 64 - 1)) / .3)); return t * t * (3 - 2 * t); }, i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * f(x + .5) * f(y + .5); } q.putImageData(im, 0, 0); }) }); SOFT.userData.keep = true;
  const ROUND = new THREE.MeshBasicMaterial({ color: '#3A200C', transparent: true, depthWrite: false, opacity: .4, map: tex(64, 64, (q, w, h) => { const g = q.createRadialGradient(32, 32, 0, 32, 32, 32); [[0, 1], [.45, .72], [.75, .22], [1, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(255,255,255,${a})`)); q.fillStyle = g; q.fillRect(0, 0, w, h); }) }); ROUND.userData.keep = true;
  const round = (par, sx, sz) => { const b = under(par, 0, 0, sx, sz); b.material = ROUND; return b; };
  const under = (par, x, z, w, d) => { const b = new THREE.Mesh(geo('plsoft', () => new THREE.PlaneGeometry(1, 1)), SOFT); b.rotation.x = -Math.PI / 2; b.scale.set(w * 1.3, d * 1.3, 1); b.position.set(x, .012, z); par.add(b); return b; };

  return { MD, FRIES, CP, BRICK, goods, ANYF, ANYC, dish, pastries, PLANTS, DESKS, houses, facade, car, seams, under, round, SOFT, on: () => !light() };
}
