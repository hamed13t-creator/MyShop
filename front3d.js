/* MyShop v43: the glass front of the shop and the lounge, the street outside, the look from the street (sign, awning, window display) and the curtains and blinds.
   makeFront(K) gets room3d.js's drawing kit; front.js keeps the choices and the buttons. */
import { city, Z, ZEB } from './cityplan.js';
export function makeFront(K) {
  const { THREE, geo, grp, add, part, own, M, GLOW, RB, SPH, CYL, tex, plane, shade, signPlane, STAR, light, look, kit, RLn, bake } = K;
  const DS = THREE.DoubleSide, keep = m => { m.userData.keep = true; return own(m); };
  const pane = (w, h, mat, x, y, z, g) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.geometry.userData.own = true; m.position.set(x, y, z); g.add(m); return m; };
  const glassM = o => RLn() ? RLn().glassMat(o) : keep(new THREE.MeshStandardMaterial({ color: '#CFEFFF', roughness: .05, metalness: .1, transparent: true, opacity: o == null ? .16 : o, depthWrite: false, side: DS }));
  const shineM = () => keep(new THREE.MeshBasicMaterial({ map: tex(128, 128, (q, w, h) => { q.fillStyle = 'rgba(255,255,255,.55)'; [[18, 18], [44, 6], [92, 11]].forEach(([x, k]) => { q.beginPath(); q.moveTo(x, h); q.lineTo(x + k, h); q.lineTo(x + k + 45, 0); q.lineTo(x + 45, 0); q.fill(); }); }), transparent: true, opacity: .28, depthWrite: false }));

  /* one glazed stretch along local x, posts about every `step` metres: the panes of a stretch share one mesh */
  function glaze(g, x0, x1, y0, y1, step, frame, op) {
    const n = Math.max(1, Math.round((x1 - x0) / step)), s = (x1 - x0) / n, F = M(frame);
    for (let i = 0; i <= n; i++) add(RB(.09, y1 - y0, .14, .02), F, x0 + i * s, (y0 + y1) / 2, 0, g);
    [y0 + .04, y1 - .04].forEach(y => add(RB(x1 - x0 + .08, .1, .16, .02), F, (x0 + x1) / 2, y, 0, g));
    pane(x1 - x0, y1 - y0 - .1, glassM(op), (x0 + x1) / 2, (y0 + y1) / 2, 0, g).renderOrder = 3;
    if (!light() && !RLn()) { const m = shineM(); m.map.wrapS = THREE.RepeatWrapping; m.map.repeat.set(n, 1); pane(x1 - x0, y1 - y0 - .1, m, (x0 + x1) / 2, (y0 + y1) / 2, .01, g).renderOrder = 4; }
  }
  /* the houses over the road on low graphics: one long picture (full graphics: look3d.js builds them) */
  const HOUSE = ['#E9A178', '#F3D9A4', '#9CC7B5', '#C6B3E0', '#F2B8C0', '#A9C9E8'], SHOPC = ['#C0392B', '#2A9D8F', '#E9A23B'];
  function houses(W, eve, k0) {
    const n = Math.max(2, Math.round(W / 2.7)), cw = 256, t = tex(cw * n, 300, (q, w, h) => {
      q.clearRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const k = i + k0, X = i * cw, top = 44 - (k % 3) * 20, C = HOUSE[k % 6], A = SHOPC[k % 3]; q.save(); q.translate(X, 0);
        q.fillStyle = eve ? shade(C, .28) : C; q.fillRect(3, top, cw - 6, h - top); q.fillStyle = eve ? '#20253C' : shade(C, .8); q.fillRect(0, top - 6, cw, 10);
        for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { q.fillStyle = eve ? ((x + y + k) % 3 ? '#FFD98A' : '#2B3763') : '#EAF7FF'; q.fillRect(28 + x * 74, top + 18 + y * 72, 46, 50); q.strokeStyle = eve ? '#4B5170' : '#fff'; q.lineWidth = 6; q.strokeRect(28 + x * 74, top + 18 + y * 72, 46, 50); }
        q.fillStyle = eve ? shade(A, .4) : A; q.fillRect(14, 208, cw - 28, 22); q.fillStyle = eve ? '#FFE3A1' : '#CDEBFA'; q.fillRect(24, 232, 120, 60); q.fillStyle = eve ? '#3a3330' : '#7A4A2A'; q.fillRect(168, 232, 52, 68); q.restore();
      } });
    return { t, h: 3.35 };
  }
  const BX = (w, h, d) => geo('fbx' + [w, h, d].map(v => v.toFixed(3)).join(), () => new THREE.BoxGeometry(w, h, d));        // plain boxes: the street has many small parts, and nobody sees their edges
  /* the pavement, the road, the houses, trees, lamps and cars; local axes: x along the street, the shop side at z = z0, the road further back */
  function street(g, x0, x1, z0, eve, o) {                 // o.p: how deep our pavement, the road and the far pavement are
    o = o || {}; const [pn, pr, pf] = o.p || [2.3, 3, .9], kn = z0 - pn, md = kn - pr / 2, kf = kn - pr, hz = kf - pf + .15, W = x1 - x0, cx = (x0 + x1) / 2, S = grp(0, 0, 0, g), low = light(), back = part(grp(0, 0, 0, S));      // back: hidden while the kid looks from over the road
    add(BX(W, .5, pn, .1), M(eve ? '#7C7F92' : '#D9D2C5'), cx, -.27, z0 - pn / 2, S);
    if (!low) for (let x = x0 + .6; x < x1; x += 1.1) add(BX(.03, .01, pn - .1, .005), M(eve ? '#666A80' : '#BDB5A6'), x, -.012, z0 - pn / 2, S);
    add(BX(W, .4, pr, .06), M(eve ? '#434A6E' : '#6B7280'), cx, -.34, md, S);
    for (let x = x0 + .7; x < x1 - .5; x += 1.7) if (o.zebra == null || Math.abs(x - o.zebra) > 1.15) add(BX(.8, .02, .12, .01), M('#F8FAFC'), x, -.13, md, S);
    add(BX(W, .5, pf, .05), M(eve ? '#7C7F92' : '#D9D2C5'), cx, -.27, kf - pf / 2, S);
    if (!low) look.houses(grp(x0, -.02, hz, back), W, eve, o.k || 0);
    else { const H = houses(W, eve, o.k || 0), m = keep(new THREE.MeshBasicMaterial({ map: H.t, transparent: true, side: DS })); pane(W, H.h, m, cx, H.h / 2, hz, back); }
    const inner = x => x > (o.in0 == null ? x0 + 1.1 : o.in0) && x < (o.in1 == null ? x1 - 1.1 : o.in1) ? back : S;             // the middle ones would hide the window from over the road
    const RL = RLn(); if (RL) { kit('Manhole', S, { x: cx + .6, y: -.133, z: md + .6 }); [x0 + 1.2, x1 - 1.4].forEach(x => kit('Drain', S, { x, y: -.13, z: kn - .15 })); kit('Bin', S, { x: x0 + 1.9, y: -.02, z: kn + .3 }); kit('Hydrant', S, { x: x1 - 2.0, y: -.02, z: kf - .2 }); }      // v50
    const tree = x => { if (RL) { kit(Math.round(x * 10) % 2 ? 'TreeB' : 'TreeA', inner(x), { x, y: -.012, z: kn + .3, s: 1.35, ry: x * 2.3 }); return; } const t = grp(x, 0, kn + .3, inner(x)), c = M(eve ? '#2B7048' : '#4CB55C'); add(CYL(.08, .1, 1.1, 8), M('#7A4A2A'), 0, .55, 0, t); (low ? [[0, 1.6, 0, .55]] : [[0, 1.62, 0, .5], [.34, 1.4, .08, .34], [-.33, 1.42, -.06, .36], [.05, 1.32, .32, .3], [-.05, 1.4, -.32, .32], [.18, 1.95, .05, .32], [-.2, 1.9, .08, .27]]).forEach(([a, b, c2, r], i) => add(SPH(r, low ? 8 : 12, low ? 6 : 8), i % 3 === 2 ? M(eve ? '#34845A' : '#6BCB6E') : c, a, b, c2, t)); add(CYL(.34, .3, .18, 14), M('#8A5527'), 0, .09, 0, t); };
    const lamp = x => { if (RL) { kit('Lamp', inner(x), { x, y: -.02, z: kn + .25 }); return; } const t = grp(x, 0, kn + .25, inner(x)); add(CYL(.04, .06, 2.6, 8), M('#334155'), 0, 1.3, 0, t); add(SPH(.17, 12, 10), eve ? GLOW('#FFD98A') : M('#FFF7E0'), 0, 2.7, 0, t); };
    const stripe = x => { for (let i = 0; i < Math.round(pr / .58); i++) add(BX(1.3, .02, .3, .01), M(eve ? '#C9CEDD' : '#F8FAFC'), x, -.128, kn - .32 - i * .56, S); };   // a zebra crossing
    const bench = x => { if (RL) { kit('Bench', S, { x, y: -.02, z: kn + .35 }); return; } const b = grp(x, 0, kn + .35, S), c = M('#A9744A'), l = M('#334155'); [-.45, .45].forEach(a => add(BX(.07, .4, .36, .02), l, a, .2, 0, b)); add(BX(1.2, .07, .42, .02), c, 0, .42, 0, b); add(BX(1.2, .3, .06, .02), c, 0, .7, -.2, b); };
    const flowers = x => { const b = grp(x, 0, kf - .25, S); if (RL) { kit('Planter', b, { sx: 1.3, sy: .75 }); for (let i = 0; i < 5; i++) kit(i % 2 ? 'Bush' : 'Flowers', b, { x: -.48 + i * .24, y: .29, s: i % 2 ? .75 : 1, ry: i * 2, tint: { fl: ['#FFD166', '#E58BA0', '#F7F3EA'][i % 3] } }); return; } add(BX(1.3, .26, .36, .05), M('#8A5527'), 0, .1, 0, b); for (let i = 0; i < (low ? 3 : 5); i++) { add(SPH(.13, 8, 6), M(eve ? '#2B7048' : '#40916C'), -.48 + i * .24, .28, 0, b); add(SPH(.07, 8, 6), M(['#FFD166', '#F4A3B5', '#FFFFFF'][i % 3]), -.48 + i * .24, .4, .04, b); } };
    if (o.zebra != null) stripe(o.zebra); if (!low) { (o.benches || []).forEach(bench); (o.flowers || []).forEach(flowers); }
    (o.trees || []).forEach(tree); (o.lamps || []).forEach(lamp);
    return back;
  }
  const car = (g, c, eve) => { if (!light()) { const q = grp(0, 0, 0, g); look.car(q, c); return q; } const k = grp(0, 0, 0, g); add(RB(2, .5, .9, .16), M(c), 0, .3, 0, k); add(RB(1.15, .45, .8, .16), M(c), -.05, .72, 0, k); add(RB(1.0, .3, .82, .06), M(eve ? '#FFE9B0' : '#BFE8FF'), -.05, .74, 0, k); [-.6, .6].forEach(a => { const w = add(CYL(.2, .2, .94, 16), M('#1F2433'), a, .05, 0, k); w.rotation.x = Math.PI / 2; }); [-.3, .3].forEach(a => add(SPH(.08, 8, 6), eve ? GLOW('#FFF3B0') : M('#FFF7E0'), .98, .3, a, k)); return k; };
  const AR = 3.12;                                        // the glass ends here; the wall goes on above it (shelf sign, clock, posters)

  /* v52: the street of the shop and the warehouse in the usual looks (Realistic: city.js), with cars that drive. o: { x1: the shop's right side, eve } */
  function block(o) {
    const g = grp(), x0 = -19, x1 = o.x1 + 7, low = light(), eve = o.eve, G = M(eve ? '#2B5A3E' : '#A9D18E'), P = M(eve ? '#7C7F92' : '#D9D2C5'), back = street(g, x0, x1, Z.shop, eve, { k: 1, p: [Z.shop - Z.kerbN, Z.kerbN - Z.kerbF, 2.6], zebra: ZEB, trees: [-17.8, -9.8, -4.1, 7.6, x1 - 1], lamps: [-16.2, -7, -.7, 9], benches: [-1.8], flowers: [-14.5, -9, -2.4, 6.5], in0: -5, in1: o.x1 + 1 });
    add(BX(o.x1 + 22, .3, 3), P, (o.x1 + 3 - 19) / 2, -.17, 8.9, g); add(BX(x1 + 19, .3, 4), G, (x1 - 19) / 2, -.2, 12.2, g); add(BX(3, .3, 11.2), P, o.x1 + 1.75, -.17, 1.95, g); add(BX(x1 - o.x1 - 3.2, .3, 14), G, (x1 + o.x1 + 3.2) / 2, -.19, 3.4, g); add(BX(3.6, .3, 14), G, -17.2, -.19, 3.4, g);      // the way round the building, grass beside it
    for (let i = 0; i < (low ? 7 : 15); i++) add(SPH(.34 + i % 3 * .05, 8, 6), M(eve ? '#2B7048' : i % 2 ? '#4CB55C' : '#3E9E53'), -16 + i * (low ? 3.6 : 1.7), .18, 10.7 + i % 2 * .2, g);
    const T = city(true), C = T.cars.map(c => { const q = part(grp(0, 0, 0, g)); car(q, c.c || '#FFC629', eve); return [c, q]; }), step = dt => { T.step(dt); C.forEach(([c, q]) => { q.position.set(c.x, -.02, c.z); q.rotation.y = c.yaw; const e = Math.min(1, Math.min(c.x - x0 - 1.2, x1 - 1.2 - c.x) / .8); q.visible = e > .02; q.scale.setScalar(Math.max(.02, e)); }); };
    for (let i = 0; i < 90; i++) T.step(1 / 30); step(1 / 30); g.userData.live = { T, step, look(street, clear) { back.visible = !clear; } }; return bake(g);
  }
  /* the shop: the back wall as one big window with the door in it (inside view) */
  function shopWall(g, o) {                               // o: { W, cx, x1, wall, wb, eve, fr }
    const { W, cx, x1, wall, wb, eve, fr } = o;
    add(RB(W + .5, 4.6 - AR, .4, .15), M(wall), cx, (4.6 + AR) / 2, -3.3, g); { const q = pane(W + .1, 4.45 - AR, wb, cx + .1, (4.5 + AR) / 2, -3.095, g); q.receiveShadow = true; }
    [[-4.5, 2.6], [4.0, x1 + .08]].forEach(([a, b]) => add(RB(b - a, .42, .4, .1), M(fr), (a + b) / 2, .2, -3.3, g));
    add(RB(.4, 4.6, .4, .15), M(wall), -4.3, 2.3, -3.3, g); add(RB(.22, 4.6, .4, .1), M(wall), x1 + .15, 2.3, -3.3, g);
    const k = grp(0, 0, -3.2, g); glaze(k, -4.05, 2.5, .42, AR, 1.35, fr); if (x1 > 4.6) glaze(k, 4.1, x1 + .05, .42, AR, 1.35, fr);
    add(RB(1.5, .06, .5, .02), M('#CFC6B8'), 3.3, -.01, -3.3, g);
  }
  function glassDoor(door, c) {
    const F = M(c); [-.6, .6].forEach(x => add(RB(.1, 2.6, .12, .03), F, x, 1.3, 0, door)); [[2.53, .14], [.12, .24], [1.2, .08]].forEach(([y, h]) => add(RB(1.3, h, .12, .03), F, 0, y, 0, door));
    pane(1.12, 2.3, glassM(.2), 0, 1.35, 0, door).renderOrder = 3;
  }
  /* what only the street sees: the walls that are open in the game's view, the awning, the sign, the things in the window */
  function outside(g, o) {                                // o: { x0, x1, z0, z1, wall, eve, name, sign, aw, goods: [draw(group)], block(x) }
    const { x0, x1, z0, z1, wall, eve } = o, W = x1 - x0, cx = (x0 + x1) / 2;
    add(RB(W + .5, 4.6, .2, .05), M(shade(wall, .97)), cx, 2.3, z1 + .3, g); add(RB(.2, 4.6, z1 - z0, .05), M(shade(wall, .92)), x1 + .3, 2.3, (z0 + z1) / 2, g);
    if (!RLn()) { if (!light()) look.facade(g, { W: W + .5, cx, y: AR, h: 4.6, z: -3.52, wall, trim: '#FFF7EA' });                 // v46.2: bricks, a cornice and corner stones (Realistic: join3d.js draws the front)
      if (o.aw) { const aw = grp(cx - .1, 3.1, -3.52, g), n = 16, w = (W + .3) / n; for (let i = 0; i < n; i++) { const c = M(i % 2 ? '#FFFFFF' : o.aw), x = (i - n / 2 + .5) * w, a = add(RB(w + .01, .04, 1.0, .01), c, x, -.14, -.42, aw); a.rotation.x = -.42; const f = add(CYL(w / 2, w / 2, .04, 28), c, x, -.335, -.875, aw); f.scale.z = .62; f.rotation.x = Math.PI / 2; } } }
    signPlane(g, 4.4, .8, '★ ' + o.name + ' ★', o.sign, '#FFFFFF', cx - .1, RLn() ? 3.95 : 3.8, RLn() ? -3.78 : -3.6).rotation.y = Math.PI;
    if (eve) [-1, 1].forEach(s => { const q = new THREE.PointLight('#FFD8A0', RLn() ? 16 : 34, 11, 1.3); q.position.set(cx + s * W * .27, 3.0, -.5); g.add(q); const q2 = new THREE.PointLight('#FFE3B0', RLn() ? 5 : 16, 8, 1.3); q2.position.set(cx + s * W * .27, RLn() ? 4.6 : 2.4, -6.4); g.add(q2); });
    let i = 0; for (let x = -3.35; x < 2.3 && i < o.goods.length; x += .94) {              // little tables behind the glass, only where nothing else stands
      if (o.block(x)) continue; const b = grp(x, 0, -2.86, g); add(RB(.84, .1, .52, .04), M('#D69A5A'), 0, .78, 0, b); [-.3, .3].forEach(a => add(RB(.08, .74, .36, .02), M('#8A5527'), a, .38, 0, b));
      const s = grp(0, .84, 0, b); s.rotation.y = Math.PI; o.goods[i++](s); }
    return i;
  }

  /* curtains and blinds: a stretch w wide and h high, hanging down from y = 0 */
  const cloth = (c, pat) => { const t = tex(256, 256, (q, W, H) => { q.fillStyle = c; q.fillRect(0, 0, W, H);
    if (pat === 'stripe') { q.fillStyle = 'rgba(255,255,255,.75)'; for (let x = 0; x < W; x += 64) q.fillRect(x, 0, 28, H); }
    if (pat === 'dots') { q.fillStyle = 'rgba(255,255,255,.85)'; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { q.beginPath(); q.arc(x * 51.2 + (y % 2 ? 38 : 13), y * 51.2 + 25, 9, 0, 7); q.fill(); } }
    if (pat === 'star') for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) STAR(q, x * 64 + (y % 2 ? 48 : 16), y * 64 + 32, 15, '#FFE08A');
    if (pat === 'zel') { q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineWidth = 5; for (let y = 0; y < H; y += 64) for (let x = 0; x < W; x += 64) { q.save(); q.translate(x + 32, y + 32); q.strokeRect(-16, -16, 32, 32); q.rotate(Math.PI / 4); q.strokeRect(-16, -16, 32, 32); q.restore(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  function drape(w, h, c, pat) {
    const f = Math.max(3, Math.round(w / .17)), G = new THREE.PlaneGeometry(w, h, light() ? f * 4 : f * 6, 3), P = G.attributes.position;
    for (let i = 0; i < P.count; i++) { const u = P.getX(i) / w + .5, v = .5 - P.getY(i) / h; P.setZ(i, Math.sin(u * f * Math.PI * 2) * (.05 + v * .025)); } G.computeVertexNormals(); G.userData.own = true;
    const t = cloth(c, pat); t.repeat.set(Math.max(1, w * 1.1), h * .7); const o = new THREE.Mesh(G, keep(new THREE.MeshStandardMaterial({ map: t, roughness: .85, side: DS }))); o.receiveShadow = true; return o;
  }
  function curtain(g, w, h, C) {                          // C: { k: curtain | roller | slats, c, pat, open }
    if (C.k === 'curtain') { const r = add(CYL(.035, .035, w + .3, 10), M('#C9A227'), 0, .06, .02, g); r.rotation.z = Math.PI / 2; [-1, 1].forEach(s => add(SPH(.07, 10, 8), M('#C9A227'), s * (w / 2 + .17), .06, .02, g));
      const cw = C.open ? w * .17 : w / 2 - .01; [-1, 1].forEach(s => { const d = drape(cw, h, C.c, C.pat); d.position.set(s * (w / 2 - cw / 2), -h / 2, .04); g.add(d); if (C.open) add(RB(cw * .95, .07, .2, .03), M('#C9A227'), s * (w / 2 - cw / 2), -h * .62, .05, g); }); }
    if (C.k === 'roller') { const L = C.open ? h * .28 : h * .8, r = add(CYL(.07, .07, w, 12), M('#E5E7EB'), 0, 0, .03, g); r.rotation.z = Math.PI / 2; const t = cloth(C.c, C.pat); t.repeat.set(w * .9, L * .9); pane(w - .06, L, keep(new THREE.MeshStandardMaterial({ map: t, roughness: .9, side: DS })), 0, -L / 2, .05, g); add(RB(w - .04, .06, .06, .02), M('#FFFFFF'), 0, -L, .05, g); }
    if (C.k === 'slats') { const gap = light() ? .2 : .115, n = Math.floor(h / gap), F = M(C.c); add(RB(w, .09, .1, .02), F, 0, 0, .04, g); for (let i = 1; i < n; i++) { const s = add(RB(w - .04, .1, .012, .005), F, 0, -i * gap, .05, g); s.rotation.x = C.open ? 1.35 : .5; } [-w * .35, w * .35].forEach(x => add(RB(.02, h, .02, .004), M('#FFFFFF'), x, -h / 2, .11, g)); }
  }
  const LH = 3.3;
  /* the lounge: the back wall right of the door and most of the left wall are glass, with curtains if the kid hung some */
  function loungeWall(g, o) {                             // o: { X1, wc, wc2, eve, fr, C }
    const { X1, wc, wc2, eve, fr, C } = o, H = 4.2, RW = X1 - 3.25, w = X1 - .15 - 3.42;
    add(RB(RW, H - LH, .3, .08), M(wc), 3.25 + RW / 2, (H + LH) / 2, -3.2, g); add(RB(RW, .4, .3, .06), M(fr), 3.25 + RW / 2, .2, -3.2, g); add(RB(.2, H, .32, .06), M(wc), X1 - .05, H / 2, -3.2, g);
    if (w > .3) glaze(grp(0, 0, -3.15, g), 3.42, X1 - .15, .4, LH, 1.45, fr);
    add(RB(.3, H - LH, 6.5, .08), M(wc2), -4.2, (H + LH) / 2, 0, g); add(RB(.3, .4, 6.5, .06), M(fr), -4.2, .2, 0, g); add(RB(.3, H, 1.7, .06), M(wc2), -4.2, H / 2, -2.4, g); add(RB(.32, H, .2, .06), M(wc2), -4.2, H / 2, 3.15, g);
    const l = grp(-4.15, 0, 0, g); l.rotation.y = Math.PI / 2; glaze(l, -3.0, 1.5, .4, LH, 1.5, fr);
    if (!C || !C.k) return;
    if (w > .3) { const a = grp(3.42 + w / 2, LH - .08, -2.98, g), n = Math.max(1, Math.round(w / (C.k === 'curtain' ? 2.9 : 1.45))); for (let i = 0; i < n; i++) curtain(grp((i + .5) * w / n - w / 2, 0, 0, a), w / n - .08, LH - .15, C); }
    const b = grp(-3.98, LH - .08, .75, g), w2 = 4.5, n2 = C.k === 'curtain' ? 2 : 3; b.rotation.y = Math.PI / 2; for (let i = 0; i < n2; i++) curtain(grp((i + .5) * w2 / n2 - w2 / 2, 0, 0, b), w2 / n2 - .08, LH - .15, C);
  }
  /* a pavement along a side wall, with a green strip of bushes at its far edge (xs); d: the side the flowers look at */
  function sidePave(g, xa, xb, xs, d, eve, low) {
    const w = xb - xa, x = (xa + xb) / 2, ln = M(eve ? '#666A80' : '#BDB5A6'), dark = eve ? '#2B7048' : '#3E9E53';
    add(BX(w, .5, 6.72, .1), M(eve ? '#7C7F92' : '#D9D2C5'), x, -.27, -.09, g); if (!low) for (let z = -2.6; z < 3.1; z += 1.1) add(BX(w - .1, .01, .03, .005), ln, x, -.012, z, g);
    add(BX(.62, .16, 5.4, .06), M('#B9AE9C'), xs, .03, .2, g); add(BX(.5, .1, 5.28, .04), M(eve ? '#2B7048' : '#5DB56A'), xs, .09, .2, g);
    for (let i = 0; i < (low ? 3 : 6); i++) { const z = -2 + i * (low ? 2 : .88); if (RLn()) { kit('Bush', g, { x: xs, y: .1, z, s: 1.15 + i % 2 * .2, ry: i }); kit('Flowers', g, { x: xs + d * .1, y: .1, z: z + .42, s: .9, tint: { fl: FLOWER[i % 3] } }); continue; } add(SPH(.24 + (i % 2) * .06, 8, 6), M(i % 2 && !eve ? '#4CB55C' : dark), xs, .28, z, g); if (!low) add(SPH(.06, 8, 6), M(FLOWER[i % 3]), xs + d * .12, .48, z + .08, g); }
  }
  /* v46.1: the terrace: a wooden deck, closed to the street by a hedge in planters or by glass screens (the kid chooses), posts with a string of lights,
     and only a low fence on our side, so the tables stay easy to see and to tap */
  const FLOWER = ['#FFD166', '#F4A3B5', '#FFFFFF'], TER_Z = -3.1;
  function terrace(g, o) {                                // o: { x: where the deck begins, w: how wide it is, k: hedge | glass, eve }
    const { w, eve } = o, h = w / 2, low = light(), dk = grp(o.x + h, 0, 0, g), wood = M('#8A5527'), wood2 = M('#A9744A'), white = M('#FFFFFF'), xr = h - .1;
    add(RB(w, .6, 6.5, .1), M('#7A4A2A'), 0, -.3, 0, dk);
    for (let i = 0; i < 12; i++) add(RB(w - .06, .03, .5, .01), M(i % 2 ? '#C98B4F' : '#B7794A'), 0, .012, -3 + .27 + i * .54, dk);
    const side = (L, x, z, ry) => { const s = grp(x, 0, z, dk); s.rotation.y = ry; (o.k === 'glass' ? screens : hedge)(s, L, eve, low, wood, wood2); };
    side(w - .1, 0, TER_Z, 0); side(5.95, xr, .12, -Math.PI / 2);
    if (RLn()) { const m = Math.round(w - .1), q = (w - .1) / m; for (let i = 0; i < m; i++) kit('Fence', dk, { x: -h + .05 + (i + .5) * q, z: 3.18, sx: q }); } else { add(BX(w - .05, .06, .07), white, 0, .62, 3.18, dk); for (let x = -h + .1; x <= h - .05; x += .52) add(BX(.06, .62, .06), white, x, .31, 3.18, dk); }
    const P = [[-h + .15, TER_Z], ...(w > 3 ? [[0, TER_Z]] : []), [xr, TER_Z], [xr, .05], [xr, 3.08]];
    P.forEach(([x, z]) => { add(CYL(.045, .055, 2.7, 8), wood, x, 1.35, z, dk); add(SPH(.08, 8, 6), M('#FFC300'), x, 2.74, z, dk); });
    for (let i = 1; i < P.length; i++) lights(dk, P[i - 1], P[i], eve, low);
  }
  function hedge(s, L, eve, low, wood, wood2) {           // local x along the side, +z is the terrace
    const n = Math.round(L / 1.5), q = L / n, G1 = M(eve ? '#2B7048' : '#3E9E53'), G2 = M(eve ? '#34845A' : '#4CB55C');
    for (let i = 0; i < n; i++) { const b = grp(-L / 2 + (i + .5) * q, 0, 0, s), m = low ? 3 : Math.round(q / .3); if (RLn()) { kit('Planter', b, { sx: q - .04 }); kit('HedgeBox', b, { y: .4, sx: q - .1, sy: 1.12 }); for (let k = 0; k < 2; k++) kit('Flowers', b, { x: (k - .5) * q * .55, y: .38, z: .15, s: .8, tint: { fl: FLOWER[(k + i) % 3] } }); continue; }
      add(BX(q - .06, .42, .34), wood, 0, .21, 0, b); add(BX(q - .04, .06, .38), wood2, 0, .43, 0, b); add(low ? BX(q - .12, .66, .3) : RB(q - .12, .66, .3, .13), G1, 0, .78, 0, b);
      for (let k = 0; k < m; k++) { const x = -q / 2 + (k + .5) * q / m; add(SPH(low ? .24 : .19, 8, 6), k % 2 ? G2 : G1, x, 1.06 + (k % 2) * .04, (k % 3 - 1) * .05, b); if (!low && k % 2) add(SPH(.06, 8, 6), M(FLOWER[(k + i) % 3]), x, .95, .19, b); } }
  }
  function screens(s, L, eve, low, wood, wood2) {
    const n = Math.round(L / 1.6); add(BX(L, .5, .12), wood, 0, .25, 0, s); add(BX(L, .07, .16), wood2, 0, .52, 0, s); add(BX(L, .07, .1), wood2, 0, 1.62, 0, s);
    for (let i = 0; i <= n; i++) add(BX(.09, 1.66, .12), wood2, -L / 2 + i * L / n, .83, 0, s);
    pane(L, 1.04, glassM(.3), 0, 1.07, 0, s).renderOrder = 3;
  }
  function lights(g, a, b, eve, low) {                    // little lamps on a wire that hangs between two posts
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / (low ? .75 : .42))), up = new THREE.Vector3(0, 1, 0); let was = null;
    for (let k = 0; k <= n; k++) { const u = k / n, v = new THREE.Vector3(a[0] + (b[0] - a[0]) * u, 2.62 - Math.sin(u * Math.PI) * .34, a[1] + (b[1] - a[1]) * u);
      if (was) { const c = add(CYL(.012, .012, 1, 4), M('#334155'), (was.x + v.x) / 2, (was.y + v.y) / 2, (was.z + v.z) / 2, g); c.scale.y = was.distanceTo(v); c.quaternion.setFromUnitVectors(up, v.clone().sub(was).normalize()); }
      if (k && k < n) add(SPH(.065, 8, 6), eve ? GLOW('#FFD98A') : M(['#FFE08A', '#F4A3B5', '#BFE8FF'][k % 3]), v.x, v.y - .07, v.z, g); was = v; }
  }
  /* v46: the lounge stands on a street corner: pavement, road and houses run along the whole front (door, glass and terrace), and a side pavement at both ends */
  const LGST = { x0: -7.0, z0: -3.4, over: 2.65 };
  function loungeStreet(g, o) {                           // o: { xr: the right end of the building or terrace, terr, eve }
    const { xr, eve } = o, x0 = LGST.x0, x1 = xr + LGST.over, z0 = LGST.z0, low = light(), at = (a, b) => a > x1 - .8 ? [] : b;
    street(g, x0, x1, z0, eve, { k: 1, zebra: 2.7, trees: [-5.9, ...at(5.4, [5.4]), ...at(10.6, [10.6])], lamps: [-3.6, .9, ...at(7.6, [7.6]), ...at(12.6, [12.6])], benches: [-1.4, ...at(9.2, [9.2])], flowers: [-4.4, .2, ...at(6.2, [6.2]), ...at(11, [11])] }); if (low) car(g, '#F4A261', eve).position.set(-2.6, 0, z0 - 3.4);
    sidePave(g, x0, -4.35, x0 + .5, 1, eve, low); sidePave(g, o.terr ? xr - .1 : xr + .26, x1, x1 - .5, -1, eve, low);       // v46.1: the pavement goes round both corners (the right one used to stop in the air)
    add(BX(1.3, .06, .34, .02), M('#CFC6B8'), 2.7, -.005, -3.3, g);                                                              // the doorstep
  }
  return { car, block, loungeStreet, terrace, LGST, shopWall, glassDoor, outside, loungeWall, street, curtain, H: AR };
}
