/* MyShop v52: where everything stands in our street, for the drawing (city.js, front3d.js, join3d.js) and for the cars and people that move through it. No 3D in here, so it can be tested alone.
   x along the street, the shop's glass at z = -3.3, the far side of the road at smaller z. The warehouse stands left of the shop, a corridor joins them. */
import { makePath, Traffic } from './traffic.js';
export const Z = { shop: -3.55, kerbN: -6.4, kerbF: -11.2, front: -14.2, near: -7.6, far: -10.0 }, X = { cw0: 13.6, cw1: 18.4, up: 17.2, down: 14.8 }, ZEB = 3.3;
export const WHX = -11.0, WHZ = 4.2, DOCK = WHX - 2.75, DZ = 2.4, DW = WHZ + 1.6, COR = { x0: -6.72, x1: -4.42, z0: 1.0, z1: 7.3 };      // the middle of the warehouse, its lorry door, the side door of the shop (z), the warehouse's swing door (z), the corridor
export const PED = { on: [] };                            // people on the zebra crossing now, or about to step on it: the lane they are on
/* lite: the usual looks draw only the road in front of the shop, with fewer cars */
export function city(lite) {
  const far = lite ? 25 : 46, up = 62, P = [
    makePath([[-far, Z.near], [far, Z.near]], 0),                                   // 0 our lane, to the right
    makePath([[far, Z.far], [-far, Z.far]], 0),                                     // 1 the other lane, to the left
    makePath([[X.down, -up], [X.down, 34]], 0),                                     // 2 the side street, towards us
    makePath([[X.up, 34], [X.up, -up]], 0),                                         // 3 and away
    makePath([[-far, Z.near], [X.down, Z.near], [X.down, 34]], 2.4),                // 4 right turn, our side
    makePath([[far, Z.far], [X.up, Z.far], [X.up, -up]], 2.4)];                      // 5 right turn, the far side
  const st = { t: 0 }, CY = 27, main = () => { const u = st.t % CY; return u < 10 ? 2 : u < 11.4 ? 1 : 0; }, side = () => { const u = (st.t % CY + CY - 14) % CY; return u < 7.6 ? 2 : u < 9 ? 1 : 0; };
  const T = [], line = (p, x, z, x1, z1, go, end) => { const s = P[p].near(x, z), e = P[p].near(x1, z1); T.push({ path: p, s, open: c => go() && room(c, s, e, end && end(p)) }); };
  /* nobody stops on the zebra crossing or in the middle of the junction: wait at the line until there is room behind it */
  const room = (c, s0, s1, end) => { const Q = P[c.path]; let block = end == null ? 99 : end - s1 + 1, sum = c.len + .8; for (const o of tr.cars) { if (o === c) continue; for (let s = s0; s < s1 + 14; s += .5) { const p = Q.pt(s); if (Math.abs(p[0] - o.x) < .9 && Math.abs(p[1] - o.z) < .9) { const d = s - s1; if (o.v < 1.3) block = Math.min(block, d - o.len / 2); else if (d < block) sum += o.len + 1; break; } } } return block > sum; };
  let tr; for (const p of [0, 4]) { line(p, ZEB - 1.35, Z.near, ZEB + 1.3, Z.near, () => !PED.on.includes('n'), p => lite || st.t % CY < 5 ? null : P[p].near(X.cw0 - 1.75, Z.near));      // the light ahead is red, or soon will be: count on stopping there
    if (!lite) line(p, X.cw0 - 1.75, Z.near, p ? X.down : X.cw1 + .5, p ? Z.kerbN + .6 : Z.near, () => main() === 2); }
  for (const p of [1, 5]) { if (!lite) line(p, X.cw1 + 1.75, Z.far, p === 1 ? X.cw0 - .5 : X.up, p === 1 ? Z.far : Z.kerbF - .6, () => main() === 2, p === 1 ? q => P[q].near(ZEB + 1.35, Z.far) : null); if (p === 1) line(p, ZEB + 1.35, Z.far, ZEB - 1.3, Z.far, () => !PED.on.includes('f')); }
  line(2, X.down, Z.kerbF - 1.75, X.down, Z.kerbN + .6, () => side() === 2); line(3, X.up, Z.kerbN + 1.75, X.up, Z.kerbF - .6, () => side() === 2);
  tr = new Traffic(P, T); const step0 = tr.step.bind(tr); tr.step = dt => { st.t += dt; step0(dt); }; tr.main = main; tr.side = side; tr.clock = st;
  const K = { mini: [2.75, 1.42, .27, 3.1], sedan: [3.4, 1.5, .29, 3.3], taxi: [3.4, 1.5, .29, 3.4], van: [3.6, 1.62, .31, 2.9], bus: [6.4, 1.9, .37, 2.6] };
  tr.put = (k, p, s, c) => Object.assign(tr.add(p, s, ...K[k], k), { c });
  (lite ? [['mini', 0, 5, '#E63946'], ['van', 0, 21, '#2A9D8F'], ['mini', 0, 36, '#4D9BFF'], ['taxi', 1, 9], ['van', 1, 27, '#F4A261'], ['mini', 1, 42, '#4D9BFF']] : [['mini', 0, 6, '#FF6B6B'], ['taxi', 0, 17], ['bus', 0, 28, '#2A9D8F'], ['sedan', 0, 40, '#4D9BFF'], ['mini', 4, 48.5, '#FFD166'], ['van', 0, 58, '#F7F7F2'], ['sedan', 0, 80, '#C9A0DC'],
   ['sedan', 1, 5, '#F4F4F0'], ['mini', 1, 16, '#7BD389'], ['van', 5, 23, '#8ECAE6'], ['taxi', 1, 41], ['mini', 1, 54, '#F4A261'], ['sedan', 1, 66, '#E63946'], ['bus', 1, 81, '#E76F51'],
   ['mini', 2, 20, '#B8E0D2'], ['sedan', 2, 38, '#FF9F1C'], ['van', 2, 70, '#F2E9E4'], ['mini', 3, 8, '#5E60CE'], ['sedan', 3, 45, '#43AA8B'], ['mini', 3, 70, '#FF99C8']]).forEach(a => tr.put(...a));
  return tr;
}
/* the people of the street: they walk along both pavements, two of them go over the zebra crossing when the cars let them. step() gives every one x, y, z and yaw; who they look like is up to room3d.js */
export function walkers(T, lite) {
  const a = lite ? -18 : -30, b = lite ? 11 : 12.8, zN = -4.45, zN2 = -5.02, zF = -12.95, W = (seed, path, v, s, cross) => ({ seed, path: makePath(path, .5), v, s, cross, vv: 0, wait: 0, x: 0, y: 0, z: 0, yaw: 0 });
  const L = [W(11, [[a, zN], [b, zN]], .95, lite ? 16 : 26), W(17, [[ZEB - .45, -4.4], [ZEB - .45, zF], [ZEB - 7, zF]], 1.15, 1.0, 1), W(37, [[b, zN2], [a, zN2]], 1.0, 9), W(61, [[ZEB + .45, -13.2], [ZEB + .4, -4.5], [ZEB - 6, -4.7]], 1.1, .3, 1), W(53, [[a, zF], [b, zF]], .9, lite ? 9 : 22), W(71, [[b, zF - .55], [a, zF - .55]], 1.05, 17), W(29, [[b, zN2], [a, zN2]], .9, 25)];
  const lanes = lite ? [0, 1] : [0, 1, 4, 5], pose = q => { const [x, z, w] = q.path.at(Math.min(q.s, q.path.L - .01)), road = z < Z.kerbN && z > Z.kerbF; q.x = x; q.z = z; q.y = road ? -.14 : -.02; const d = w + Math.PI / 2 - q.yaw; return Math.atan2(Math.sin(d), Math.cos(d)); }; L.forEach(q => { q.yaw += pose(q); });
  L.step = dt => { for (const q of L) { let v = q.v; const L0 = q.path.L;
    if (q.cross) { const p = q.path.pt(q.s), down = q.path.pt(q.s + .5)[1] < p[1], at = down ? Z.kerbN + .45 : Z.kerbF - .45; if (Math.abs(p[1] - at) < .16 && !q.on && !q.done) { q.ask = 1; v = 0; if (q.go || T.clear(ZEB, lanes)) { q.go = 1; v = q.v; } } if (p[1] < Z.kerbN + .1 && p[1] > Z.kerbF - .1) q.on = 1; else if (q.on) { q.on = q.go = q.ask = 0; q.done = 1; } }
    q.vv += Math.max(-3 * dt, Math.min(2.4 * dt, v - q.vv)); q.s += q.vv * dt; if (q.s > L0) { q.s = 0; q.done = 0; q.new = 1; }
    const d = pose(q); q.yaw += d * (q.new ? 1 : Math.min(1, dt * 9)); q.new = 0; q.fade = Math.max(.01, Math.min(1, Math.min(q.s, L0 - q.s) / .35)); }
    PED.on = L.some(q => q.ask || q.on) ? ['n', 'f'] : []; };
  return L;
}
