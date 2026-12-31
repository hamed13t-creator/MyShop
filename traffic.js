/* MyShop v52: the cars' brains. No drawing here, so it can be tested alone.
   A path is a line with rounded corners; a car keeps its distance to whatever stands in its way: another car, a red light, somebody on the zebra crossing. */
export function makePath(P, r) {                          // P: [[x, z]...], r: corner radius -> { L, at(s) -> [x, z, yaw] }
  const Q = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1], u = unit(b, a), v = unit(b, c), k = Math.min(r, len(a, b) / 2, len(b, c) / 2), p = [b[0] + u[0] * k, b[1] + u[1] * k], q = [b[0] + v[0] * k, b[1] + v[1] * k]; for (let j = 0; j <= 12; j++) { const t = j / 12, w = 1 - t; Q.push([w * w * p[0] + 2 * w * t * b[0] + t * t * q[0], w * w * p[1] + 2 * w * t * b[1] + t * t * q[1]]); } } Q.push(P[P.length - 1]);
  const S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + len(Q[i], Q[i - 1])); const L = S[S.length - 1];
  const pt = s => { s = Math.max(0, Math.min(L, s)); let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? a = m : b = m; } const u = (s - S[a]) / (S[b] - S[a] || 1); return [Q[a][0] + (Q[b][0] - Q[a][0]) * u, Q[a][1] + (Q[b][1] - Q[a][1]) * u]; };
  return { L, pt, at(s) { const p = pt(s), a = pt(s - .3), b = pt(s + .3); return [p[0], p[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0])]; }, near(x, z) { let best = 0, d = 1e9; for (let s = 0; s <= L; s += .1) { const p = pt(s), e = Math.hypot(p[0] - x, p[1] - z); if (e < d) { d = e; best = s; } } return best; } };
}
const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), unit = (a, b) => { const l = len(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
export const ACC = 1.5, DEC = 2.4, GAP = .75;
export class Traffic {
  /* paths: [Path]; stops: [{ path, s, open(car) }]: a car waits at s while open() says no */
  constructor(paths, stops) { this.paths = paths; this.stops = stops; this.cars = []; this.t = 0; }
  add(path, s, len, wid, r, vmax, kind) { const c = { path, s, len, wid, r, vmax, kind, v: vmax * .8, a: 0, roll: 0, brake: 0, steer: 0, held: 0 }; this.pose(c); this.cars.push(c); return c; }
  pose(c) { [c.x, c.z, c.yaw] = this.paths[c.path].at(c.s); }
  /* how far the way is free in front of the car's nose, and how fast the thing there moves */
  ahead(c) {
    const P = this.paths[c.path], look = c.v * c.v / (2 * DEC) + 4.5, nose = c.s + c.len / 2; let gap = 99, vo = c.vmax;
    for (const o of this.cars) { if (o === c) continue; const near = Math.hypot(o.x - c.x, o.z - c.z); if (near > look + c.len + o.len) continue;
      if (o.path === c.path) { if (o.s > c.s) { const g = o.s - o.len / 2 - nose; if (g < gap) { gap = g; vo = o.v; } } continue; }
      for (let d = .2; d < look && d < gap; d += .35) { const p = P.at(nose + d), dx = p[0] - o.x, dz = p[1] - o.z, f = dx * Math.cos(o.yaw) - dz * Math.sin(o.yaw), l = dx * Math.sin(o.yaw) + dz * Math.cos(o.yaw);
        if (Math.abs(f) < o.len / 2 + .3 && Math.abs(l) < o.wid / 2 + c.wid / 2 + .05) { const same = Math.cos(o.yaw - p[2]); if (same < -.7) break; gap = d; vo = Math.max(0, o.v * same); break; } } }
    for (const q of this.stops) { if (q.path !== c.path) continue; const g = q.s - nose; if (g < -.35 || g > look + 2) continue; if (q.open(c)) continue; if (g < c.v * c.v / (2 * DEC * 1.7) - .25) continue;          // too late to stop softly: drive on
      if (g + GAP < gap) { gap = g + GAP; vo = 0; } }
    return [gap, vo];
  }
  /* may somebody step onto the zebra crossing at x? no car on it, and those that come can still stop */
  clear(x, paths) { return this.cars.every(c => { if (!paths.includes(c.path) || Math.abs(Math.sin(c.yaw)) > .5) return true; const d = (x - c.x) * Math.cos(c.yaw); if (d < -c.len / 2 - .8) return true; const g = d - c.len / 2 - 1.3; return g > c.v * c.v / (2 * DEC * .8) + .3 || (c.v < .06 && g > -.4); }); }
  step(dt) {
    this.t += dt; const plan = this.cars.map(c => { const [gap, vo] = this.ahead(c), P = this.paths[c.path]; let turn = 0; for (const d of [.6, 1.6, 2.6]) { const a = P.at(c.s + d)[2], b = P.at(c.s + d + .8)[2]; turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)))); }
      const want = c.vmax * Math.max(.42, 1 - turn * 1.1), free = 1 - Math.pow(c.v / want, 4), s0 = GAP + c.v * .75 + Math.max(0, c.v * (c.v - vo) / (2 * Math.sqrt(ACC * DEC))); let a = ACC * (Math.max(-1.4, free) - (gap < 90 ? Math.pow(s0 / Math.max(.12, gap), 2) : 0));      // Intelligent Driver Model
      if (gap < GAP * .9) a = Math.min(a, -DEC * 1.5); return Math.max(-DEC * 2, Math.min(ACC, a)); });
    this.cars.forEach((c, i) => { const P = this.paths[c.path], k = Math.min(1, dt * 9); c.a += (plan[i] - c.a) * k; let v = c.v + c.a * dt; if (v < .02 && c.a <= .05) { v = 0; } v = Math.max(0, v); const ds = (c.v + v) / 2 * dt; c.v = v; c.s += ds; c.roll += ds / c.r;
      const on = c.a < -.45 || v < .06; c.brake = on ? 1 : Math.max(0, c.brake - dt * 5); c.held = v < .06 ? c.held + dt : 0;
      const a = P.at(c.s)[2], b = P.at(c.s + c.len * .3)[2]; c.steer = Math.max(-.6, Math.min(.6, Math.atan2(Math.sin(b - a), Math.cos(b - a)) * 1.6));
      if (c.s > P.L - .1) { const [x0, z0, w] = P.at(c.len / 2 + .1), free = this.cars.every(o => { const dx = o.x - x0, dz = o.z - z0; return o === c || Math.abs(dx * Math.sin(w) + dz * Math.cos(w)) > 1.2 || Math.hypot(dx, dz) > (c.len + o.len) / 2 + 1.5; }); if (free) { c.s = c.len / 2 + .1; c.loops = (c.loops || 0) + 1; } else { c.s = P.L - .1; c.v = 0; } } this.pose(c); });       // out of sight at both ends: the same car comes back at the start
  }
}
