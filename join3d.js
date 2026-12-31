/* MyShop v52: what joins the shop and the warehouse into one building, for every look: the staff corridor, the two double swing doors, the loading yard with the warehouse's outside, one straight front edge,
   and (Realistic) the shop's new front. room3d.js hands over its drawing kit; cityplan.js says where things stand. */
import { WHX, WHZ, DOCK, DZ, DW, COR, Z, ZEB } from './cityplan.js';
export function makeJoin(K) {
  const { THREE, geo, grp, add, part, M, GLOW, SPH, kit, bake, signPlane, RLn } = K, PI = Math.PI;
  const GLS = { gshop: 1, gthin: 1 }, done = g => RLn() ? RLn().fuse(g) : bake(g);
  /* a plain box from corner to corner; cls: what it is made of (Realistic) */
  const box = (g, x0, x1, y0, y1, z0, z1, cls, c) => { if (cls === 'gthin' && !RLn()) return null; const w = x1 - x0, h = y1 - y0, d = z1 - z0; return add(geo('jb' + [w, h, d].map(v => v.toFixed(3)), () => new THREE.BoxGeometry(w, h, d)), RLn() ? RLn().mat(cls, c) : M(GLS[cls] ? '#BFE3F7' : c), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, g); };
  const planter = (g, o) => { if (kit('PlanterBox', g, o)) return; const w = 1.1 * (o.sx || 1); box(g, o.x - w, o.x + w, -.02, .46, o.z - .28, o.z + .28, 'concrete', '#DAD8D2'); for (let i = 0; i < 5; i++) add(SPH(.23, 8, 6), M(i % 2 ? '#4CB55C' : '#3E9E53'), o.x + (i - 2) * w * .4, .58, o.z, g); };

  /* the yard beside the shop's front, where the lorry stands, and the warehouse's outside: ribbed panels, a dark base, a band in our colour */
  function yard(g, col) {
    const w0 = WHZ - 3.3, x0 = WHX - 4.35, x1 = COR.x1 + .15, N = w0 - .05, S = (a, b, y0, y1, cls, c, z) => box(g, a, b, y0, y1, (z || N) - .12, z || N, cls, c);
    box(g, x0 - .5, COR.x1 + .1, -.3, -.012, Z.shop, w0, 'concrete', '#B9BABA'); box(g, DOCK - 1.7, DOCK + 1.7, -.3, -.008, Z.kerbN - .02, Z.shop, 'concrete', '#A9ABAB');
    for (let i = 0; i < 12; i++) box(g, DOCK - 1.55 + i * .28, DOCK - 1.42 + i * .28, -.02, -.004, Z.shop - .05, Z.shop + .1, 'paint', '#F2B632'); [-1.32, 1.32].forEach(a => box(g, DOCK + a - .05, DOCK + a + .05, -.02, -.004, Z.shop + .2, w0 - .2, 'paint', '#F2B632'));
    for (let i = 0; i < 7; i++) box(g, -.06, .06, -.02, -.004, -.9, .9, 'paint', '#F2F2EC').position.set(WHX + 3.4 - i * .52, -.012, w0 - 1.3), g.children[g.children.length - 1].rotation.y = .7;
    S(x0, DOCK - 1.42, .5, 5.1, 'corr', '#EDEFEF'); S(DOCK + 1.42, x1, .5, 5.1, 'corr', '#EDEFEF'); S(DOCK - 1.42, DOCK + 1.42, 2.85, 5.1, 'corr', '#EDEFEF'); S(x0, DOCK - 1.42, 0, .5, 'concrete', '#8C9194'); S(DOCK + 1.42, x1, 0, .5, 'concrete', '#8C9194'); S(x0, x1, 4.05, 4.45, 'paint', col, N - .02); S(x0 - .1, x1 + .05, 5.1, 5.35, 'plastic', '#4A545F', N + .02);
    box(g, x0 - .12, x0, 0, .3, N - .1, WHZ + 3.2, 'concrete', '#8C9194'); g.userData.end = [x0, N]; [2.95, 5.2].forEach(a => { const x = DOCK + a; S(x - .8, x + .8, 2.0, 2.9, 'plastic', '#4A545F', N - .03); S(x - .74, x + .74, 2.06, 2.84, 'gshop', '#CFE3E6', N - .06); });
    const sd = COR.x1 - 1.15; S(sd - .6, sd + .6, 0, 2.55, 'plastic', '#4A545F', N - .03); S(sd - .52, sd + .52, .04, 2.47, 'paint', '#F2A93B', N - .06); box(g, sd + .3, sd + .4, 1.0, 1.3, N - .28, N - .2, 'steel', '#D5DADF'); box(g, sd - .95, sd + .95, 2.72, 2.8, N - .95, N - .1, 'plastic', '#4A545F');
    const D = grp(DOCK, 0, N - .1, g); D.rotation.y = PI; if (!kit('DockCanopy', D, { y: 3.12 })) box(D, -1.9, 1.9, 3.1, 3.24, 0, 1.5, 'plastic', '#4A545F'); kit('DockBase', D, {}); kit('DockFrame', D, {});
    [-1.75, 1.75].forEach(a => kit('Bollard', g, { x: DOCK + a, z: Z.shop + .1 })); [[3.1, -1.44], [3.55, -.6]].forEach(([a, b]) => kit('Cone', g, { x: DOCK + a, z: N + b }));
    const P = (x, z, n, r) => { if (!kit('Pallet', g, { x, z, ry: r })) { box(g, x - .45, x + .45, 0, .14, z - .45, z + .45, 'wood', '#B98C54'); for (let i = 0; i < n; i++) box(g, x + (i % 2 ? .02 : -.42), x + (i % 2 ? .42 : -.02), .14 + (i >> 2) * .36, .48 + (i >> 2) * .36, z + (i & 2 ? .01 : -.41), z + (i & 2 ? .41 : -.01), 'card', '#C8A06A'); return; } for (let i = 0; i < n; i++) kit(i % 3 ? 'Carton' : 'CartonB', g, { x: x + (i % 2 ? .21 : -.21), y: .145 + (i >> 2) * .358, z: z + (i & 2 ? .2 : -.2), ry: r + (i % 3 - 1) * .05, s: 1.02, tint: { tag: ['#E76F51', '#2A9D8F', '#F2B705'][i % 3] } }); };
    P(-10.3, -.05, 7, .06); P(-9.0, -.1, 4, -.08); kit('Trolley', g, { x: -6.1, z: .2, ry: .3 }); for (let i = 0; i < 3; i++) planter(g, { x: -5.55 - i * 2.45, z: Z.shop + .1, sz: .9 });
    for (let i = 0; i < 6; i++) box(g, x0 - .38, x0 - .32, 0, 1.8, Z.shop + i * .85, Z.shop + .06 + i * .85, 'plastic', '#4A545F'); box(g, x0 - .37, x0 - .33, 1.7, 1.76, Z.shop, N, 'plastic', '#4A545F'); box(g, x0 - .362, x0 - .338, .1, 1.7, Z.shop, N, 'gthin', '#CFE6E8');
  }
  function corridor(g, x1shop) {
    const { x0, x1, z0, z1 } = COR, W = '#F4EFE6';
    box(g, x0, x1, -.3, .004, z0, z1, 'ftile', '#C9D3D4'); box(g, x0 + .28, x0 + .4, .004, .009, z0 + 1.2, z1 - .5, 'paint', '#2A9D8F'); box(g, x0 + .28, x1 - .4, .004, .009, z0 + 1.08, z0 + 1.2, 'paint', '#2A9D8F');      // the green line shows the way
    box(g, x0, x1, 0, 4.2, z0 - .1, z0 + .08, 'plaster', W); box(g, x0, x1, 0, 1.05, z0 + .08, z0 + .11, 'paint', '#BFDCD8'); box(g, x0, x1, 1.05, 1.11, z0 + .08, z0 + .14, 'wood', '#B98254'); box(g, x0 - .02, x1 + .02, 4.2, 4.3, z0 - .14, z0 + .12, 'plastic', '#4A545F');
    box(g, x1 - .1, x1 + .3, 0, 1.0, 3.45, z1, 'plaster', W); box(g, x1 - .13, x1 + .33, 1.0, 1.07, 3.42, z1 + .02, 'wood', '#B98254');                                       // cut low, so we can look in
    box(g, WHX - 4.35, x1shop + .2, -.1, .13, 7.42, 7.6, 'plastic', '#F4F2EC'); box(g, x1shop + .06, x1shop + .22, -.1, .13, -3.3, 7.6, 'plastic', '#F4F2EC');                  // one straight edge for warehouse, corridor and shop
    if (!kit('Lockers', g, { x: x0 + 1.12, z: z0 + .36 })) ['#F4A261', '#2A9D8F', '#5B8DEF', '#E9C46A'].forEach((c, i) => box(g, x0 + .38 + i * .375, x0 + .74 + i * .375, .06, 1.95, z0 + .12, z0 + .56, 'paint', c)); kit('Extinguisher', g, { x: x1 - .24, y: .95, z: z0 + .1 });
    box(g, x1 - .98, x1 - .36, 1.45, 2.35, z0 + .09, z0 + .12, 'wood', '#B98254'); [['#F6D65B', 0, 0], ['#8FD3C8', .24, .05], ['#FF8FA3', .02, .4], ['#FFFFFF', .27, .42]].forEach(([c, a, b]) => box(g, x1 - .92 + a, x1 - .74 + a, 1.55 + b, 1.8 + b, z0 + .12, z0 + .128, 'card', c));
    kit('Trolley', g, { x: x1 - .5, z: 5.0, ry: PI / 2, s: .95 }); if (!kit('Carton', g, { x: x0 + .42, z: 3.55, ry: .2 })) { box(g, x0 + .22, x0 + .62, 0, .36, 3.35, 3.75, 'card', '#C8A06A'); box(g, x0 + .25, x0 + .6, .36, .7, 3.38, 3.72, 'card', '#D9B37D'); } else kit('Carton', g, { x: x0 + .42, y: .36, z: 3.55, ry: -.1, s: .9 }); kit('PlantPalm', g, { x: x1 - .45, z: 6.75, s: .8 });
    [2.4, 4.6, 6.6].forEach(z => box(g, x0 + .1, x1 + .1, 4.02, 4.1, z - .05, z + .05, 'plastic', '#4A545F'));
  }
  /* what stands in the corridor, for the walking grid: [x0, z0, x1, z1] */
  const THINGS = [[COR.x0, COR.z0, COR.x0 + 1.9, COR.z0 + .6], [COR.x0, 3.3, COR.x0 + .66, 3.8], [COR.x1 - .8, 4.5, COR.x1, 5.5], [COR.x1 - .75, 6.45, COR.x1, 7.3]];
  /* a double swing door along z: both leaves turn away from whoever comes. open(want, dir, dt): dir 1 = somebody walks to the left (-x) */
  function swing(par, x, z, color) {
    const g = part(grp(x, 0, z, par)); g.rotation.y = PI / 2; const fr = grp(0, 0, 0); [[-.86, -.74, 0], [.74, .86, 0], [-.86, .86, 2.54]].forEach(([a, b, y]) => box(fr, a, b, y, 2.66, -.16, .16, 'steel', '#C3C8CE')); g.add(done(fr));
    const L = [-1, 1].map(s => { const h = part(grp(s * .735, .02, 0, g)), k = grp(0, 0, 0); if (!kit('SwingLeaf', k, { tint: { a: color }, ry: s > 0 ? PI : 0 })) { const a = s < 0 ? 0 : -.72; box(k, a, a + .72, 0, 1.45, -.03, .03, 'paint', color); box(k, a, a + .72, 1.99, 2.5, -.03, .03, 'paint', color); [0, .53].forEach(q => box(k, a + q, a + q + .19, 1.45, 1.99, -.03, .03, 'paint', color)); box(k, a + .19, a + .53, 1.45, 1.99, -.012, .012, 'paint', '#BFE3F7'); box(k, a + .02, a + .7, .04, .5, -.036, .036, 'steel', '#C3C8CE'); } h.add(done(k)); return h; });
    const D = { g, L, a: 0, va: 0, dir: 1, want: false, open(want, dir, dt) { this.want = want; if (want && Math.abs(this.a) < .05) this.dir = dir; const T = want ? 1.35 * this.dir : 0; for (let t = Math.min(dt, .3); t > 0; t -= .02) { const h = Math.min(.02, t); this.va += ((T - this.a) * 26 - this.va * 6.5) * h; this.a += this.va * h; } if (!want && Math.abs(this.a) < .004 && Math.abs(this.va) < .01) this.a = this.va = 0; L[0].rotation.y = this.a; L[1].rotation.y = -this.a; }, moving() { return Math.abs(this.a - (this.want ? 1.35 * this.dir : 0)) > .01 || Math.abs(this.va) > .01; } };
    return D;
  }
  /* everything between the shop and the warehouse. o: { x1: the shop's right side, door: is there a side door, dc: its colour, eve } */
  function build(o) {
    const g = grp(), a = grp(), b = grp(); yard(a, o.dc); corridor(b, o.x1); g.add(done(a), done(b)); { const [x, n] = a.userData.end, e = grp(); box(e, x - .12, x, .3, 5.1, n - .1, WHZ + 3.2, 'corr', '#E3E6E6'); g.add(g.userData.end = done(e)); }      // the end wall: open like a doll's house while the kid is in the warehouse
    g.userData.D = [o.door ? swing(g, -4.3, DZ, o.dc) : null, swing(g, WHX + 4.12, DW, '#F2A93B')];
    const l = grp(0, 0, 0); [2.4, 4.6, 6.6].forEach(z => { const m = add(geo('jlamp', () => new THREE.BoxGeometry(1.5, .06, .16)), GLOW('#FFF3DA'), (COR.x0 + COR.x1) / 2 + .1, 3.98, z, l); m.castShadow = false; }); g.add(bake(l)); return g;
  }
  /* the shop's front in the Realistic look: a light frame, wooden slats behind the sign, the striped shade, planters. o: { x0, x1, aw: shade colour or '' } */
  function face(o) {
    const g = grp(), { x0, x1 } = o, W = x1 - x0, z = -3.52, FR = '#F4F2EC'; box(g, x0 - .28, x0 + .1, 0, 5.0, z - .16, z + .3, 'paint', FR); box(g, x1 - .1, x1 + .28, 0, 5.0, z - .16, z + .3, 'paint', FR); box(g, x0 - .28, x1 + .28, 4.55, 5.0, z - .16, z + .3, 'paint', FR); box(g, x0 + .1, x1 - .1, 3.3, 4.55, z - .06, z + .2, 'plastic', '#414B57'); box(g, x0 + .1, x1 - .1, 3.18, 3.3, z - .14, z + .12, 'wood', '#B47B48');
    const s = Math.round(W * 5.4); for (let i = 0; i < s; i++) { const x = x0 + .16 + i * (W - .32) / (s - 1); box(g, x - .035, x + .035, 3.3, 4.55, z - .1, z - .06, 'wood', '#B98254'); }
    const n = Math.round(W * 1.88 / 2) * 2, a0 = x0 + .15, w = (W - .3) / n; if (o.aw) for (let i = 0; i < n; i++) if (!kit('AwnBay', g, { x: a0 + (i + .5) * w, y: 3.24, z: z - .12, sx: w, ry: PI, tint: { a: i % 2 ? '#FBF8F0' : o.aw } })) box(g, a0 + i * w, a0 + (i + 1) * w, 0, .04, -.95, 0, 'paint', i % 2 ? '#FBF8F0' : o.aw).position.set(a0 + (i + .5) * w, 3.0, z - .56), g.children[g.children.length - 1].rotation.x = -.45;
    [x0 + 1.6, ZEB - 1.95].forEach(x => planter(g, { x, z: z - .5, sx: .8 })); box(g, ZEB - .85, ZEB + .85, -.02, .015, z - .95, z - .1, 'carpet', '#4B5B57'); return done(g);
  }
  return { build, face, planter, box, done, THINGS };
}
