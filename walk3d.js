/* v51: how people find their way and move along it. No 3D in here, so it can be tested alone.
   makeNav: a finer grid laid over the room's blocked cells, every cell knows how far the nearest thing is. A* keeps a body's radius away from shelves, counters and doors.
   Mover: somebody who walks a path: speeds up and slows down softly, slows for corners, steps aside for others, and finds another way when stuck. */
export const RAD = .38;                                  // half a person's width in the shop, arms included
export function makeNav(o) {                             // o: { nx, nz, gs, x0, z0, block(i, j) }
  const S = 2, g = o.gs / S, W = o.nx * S, H = o.nz * S, D = new Float32Array(W * H), R = 5, cx = i => o.x0 + (i + .5) * g, cz = j => o.z0 + (j + .5) * g;
  const bl = (i, j) => i < 0 || j < 0 || i >= o.nx || j >= o.nz || !!o.block(i, j);
  const dist = (x, z) => { const a = Math.floor((x - o.x0) / o.gs), b = Math.floor((z - o.z0) / o.gs); if (bl(a, b)) return 0; let m = R * o.gs; for (let j = b - R; j <= b + R; j++) for (let i = a - R; i <= a + R; i++) if (bl(i, j)) { const x0 = o.x0 + i * o.gs, z0 = o.z0 + j * o.gs, dx = Math.max(x0 - x, 0, x - x0 - o.gs), dz = Math.max(z0 - z, 0, z - z0 - o.gs), d = Math.hypot(dx, dz); if (d < m) m = d; } return m; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) D[j * W + i] = dist(cx(i), cz(j));
  const N = { dist, g, round: P => round(P, 0) };
  const at = (x, z) => [Math.max(0, Math.min(W - 1, Math.floor((x - o.x0) / g))), Math.max(0, Math.min(H - 1, Math.floor((z - o.z0) / g)))];
  N.open = (a, b, r) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .06); for (let k = 0; k <= n; k++) if (dist(a[0] + (b[0] - a[0]) * k / (n || 1), a[1] + (b[1] - a[1]) * k / (n || 1)) < r) return false; return true; };
  N.near = (x, z, r) => { if (dist(x, z) >= r) return [x, z]; const [i, j] = at(x, z); let best = null, m = 1e9; for (let b = Math.max(0, j - 14); b < Math.min(H, j + 15); b++) for (let a = Math.max(0, i - 14); a < Math.min(W, i + 15); a++) if (D[b * W + a] >= r) { const d = Math.hypot(cx(a) - x, cz(b) - z); if (d < m) { m = d; best = [cx(a), cz(b)]; } } return best; };
  const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.4142], [1, -1, 1.4142], [-1, 1, 1.4142], [-1, -1, 1.4142]];
  function astar(a, b, r, extra) {                       // extra(x, z): more cost near other people when somebody is stuck
    const [si, sj] = at(...a), [ti, tj] = at(...b), n = W * H, G = new Float32Array(n).fill(Infinity), P = new Int32Array(n).fill(-1), done = new Uint8Array(n), hp = [], h = (i, j) => { const x = Math.abs(i - ti), y = Math.abs(j - tj); return Math.max(x, y) + .4142 * Math.min(x, y); };
    const push = (f, c) => { let k = hp.push([f, c]) - 1; while (k) { const p = (k - 1) >> 1; if (hp[p][0] <= hp[k][0]) break; [hp[p], hp[k]] = [hp[k], hp[p]]; k = p; } }, pop = () => { const t = hp[0], l = hp.pop(); if (hp.length) { hp[0] = l; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= hp.length) break; if (c + 1 < hp.length && hp[c + 1][0] < hp[c][0]) c++; if (hp[k][0] <= hp[c][0]) break; [hp[c], hp[k]] = [hp[k], hp[c]]; k = c; } } return t; };
    const s = sj * W + si, t = tj * W + ti; G[s] = 0; push(h(si, sj), s);
    while (hp.length) { const c = pop()[1]; if (done[c]) continue; done[c] = 1; if (c === t) break; const i = c % W, j = (c / W) | 0;
      for (const [di, dj, w] of NB) { const u = i + di, v = j + dj, q = v * W + u; if (u < 0 || v < 0 || u >= W || v >= H || done[q]) continue; if (q !== t && D[q] < r && D[q] <= D[c]) continue; if (di && dj && (D[j * W + u] < r * .5 || D[v * W + i] < r * .5)) continue; const e = G[c] + w * (1 + Math.max(0, r * 2 - D[q]) * 1.2 + (extra ? extra(cx(u), cz(v)) : 0)); if (e < G[q]) { G[q] = e; P[q] = c; push(e + h(u, v), q); } } }
    if (P[t] < 0 && t !== s) return null; const L = []; for (let c = t; c >= 0; c = P[c]) L.push([cx(c % W), cz((c / W) | 0)]); return L.reverse();
  }
  /* the way from a to b: never closer to things than r (only its two ends may stand closer, e.g. right at a shelf). Rounded, a point every 5 cm */
  N.path = (a, b, o2) => {
    o2 = o2 || {}; for (const r of o2.rs || [RAD, .28, .18, .1, .04]) { const s = N.near(...a, r), e = N.near(...b, r); if (!s || !e) continue; const raw = Math.hypot(e[0] - s[0], e[1] - s[1]) < .02 ? [s, e] : astar(s, e, r, o2.extra); if (!raw) continue; raw[0] = s; raw[raw.length - 1] = e;
      const P = [s]; let k = 0; while (k < raw.length - 1) { let q = raw.length - 1; if (!o2.extra) while (q > k + 1 && !N.open(raw[k], raw[q], r - .005)) q--; else q = Math.min(k + 2, q); P.push(raw[q]); k = q; }                    // straight where a straight line keeps the distance
      if (Math.hypot(P[0][0] - a[0], P[0][1] - a[1]) > .03) P.unshift(a.slice()); else P[0] = a.slice(); const l = P[P.length - 1]; if (Math.hypot(l[0] - b[0], l[1] - b[1]) > .03 && (o2.end || dist(...b) > 0)) P.push(b.slice()); const out = r < RAD ? centre(round(P, r)) : round(P, r); out.r = r; return out; }
    return null;
  };
  function centre(P) {                                   // in a narrow way: walk in the middle of it
    for (let n = 0; n < 6; n++) { const Q = P.map((p, i) => { const e = Math.min(i, P.length - 1 - i) * .05; if (e < .1) return p; let b = p, m = dist(...p); if (m < RAD) for (const [x, z, w] of NB) { const q = [p[0] + x * .03 / w, p[1] + z * .03 / w], d = dist(...q); if (d > m + .002) { m = d; b = q; } } return b; }); P = Q.map((q, i) => { if (i < 2 || i > Q.length - 3) return q; const s = [(Q[i - 1][0] + q[0] * 2 + Q[i + 1][0]) / 4, (Q[i - 1][1] + q[1] * 2 + Q[i + 1][1]) / 4]; return dist(...s) >= dist(...q) - .02 ? s : q; }); }
    return P;
  }
  function round(P, r) {                                 // corners become curves, as wide as the room allows
    const Q = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const p = P[i], a = P[i - 1], b = P[i + 1], la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]); let c = Math.min(.7, la * .5, lb * .5), ok = null;
      for (; c > .06 && !ok; c *= .7) { const A = [p[0] + (a[0] - p[0]) * c / la, p[1] + (a[1] - p[1]) * c / la], B = [p[0] + (b[0] - p[0]) * c / lb, p[1] + (b[1] - p[1]) * c / lb], C = []; for (let k = 0; k <= 8; k++) { const u = k / 8, v = 1 - u; C.push([v * v * A[0] + 2 * u * v * p[0] + u * u * B[0], v * v * A[1] + 2 * u * v * p[1] + u * u * B[1]]); } if (C.every(q => dist(...q) >= Math.min(r - .02, dist(...p)))) ok = C; } Q.push(...(ok || [p])); }
    if (P.length > 1) Q.push(P[P.length - 1]); const O = [Q[0]]; for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / .05)); if (d > 1e-4) for (let k = 1; k <= n; k++) O.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return O;
  }
  return N;
}
export const WALKV = 1.05, HURRY = 1.9, ACC = 2.6, DEC = 3.2;           // shop metres a second (and a second again)
let NID = 0;
export class Mover {
  constructor(nav, x, z, yaw) { this.id = ++NID; this.nav = nav; this.x = x; this.z = z; this.yaw = yaw || 0; this.v = 0; this.P = null; this.side = 0; this.still = 0; }
  go(to, vmax, face) { this.to = to.slice(); this.vmax = vmax || WALKV; this.face = face; return this.plan(); }
  plan(others) { const ex = others && ((x, z) => { let c = 0; for (const o of others) c += Math.max(0, .75 - Math.hypot(o.x - x, o.z - z)) * 14; return c; }); const P = this.nav.path([this.x, this.z], this.to, { extra: ex, end: this.end }); if (!P) { this.P = null; return false; } this.set(P); return true; }
  set(P) { if (P.length < 2) P = [P[0], P[0].slice()]; const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.P = P; this.S = S; this.s = 0; this.L = S[S.length - 1]; this.side = this.sd = 0; this.still = 0; }
  at(s) { const { P, S } = this; s = Math.max(0, Math.min(this.L, s)); let i = Math.min(P.length - 1, Math.max(1, this.i || 1)); while (i < P.length - 1 && S[i] < s) i++; while (i > 1 && S[i - 1] > s) i--; const u = S[i] > S[i - 1] ? (s - S[i - 1]) / (S[i] - S[i - 1]) : 1; return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u]; }
  get left() { return this.P ? this.L - this.s : 0; }
  step(dt, others) {
    let want = 0, side = 0; if (this.push > 0) { this.push -= dt; side = .6; } const ox = this.x, oz = this.z;
    if (this.P) { const left = this.L - this.s, p = this.at(this.s), a = this.at(this.s + .22), b = this.at(this.s + .5), h1 = Math.atan2(a[0] - p[0], a[1] - p[1]), h2 = Math.atan2(b[0] - a[0], b[1] - a[1]); let dh = left > .5 ? h2 - h1 : 0; dh = Math.abs(Math.atan2(Math.sin(dh), Math.cos(dh)));
      want = Math.min(this.vmax, Math.sqrt(2 * DEC * .8 * Math.max(0, left)) + .02, this.vmax / (1 + dh * 1.1));
      const fx = Math.sin(h1), fz = Math.cos(h1); let dw = h1 - this.yaw; dw = Math.abs(Math.atan2(Math.sin(dw), Math.cos(dw))); if (dw > 1.2) want = Math.min(want, .25);                                     // turn first, then go
      for (const o of others || []) { if (o === this) continue; const dx = o.x - this.x, dz = o.z - this.z, f = dx * fx + dz * fz, l = dx * fz - dz * fx, d = Math.hypot(dx, dz); if (d > 2.4 || f < -.1) continue; const near = Math.min(1, 1.35 - d / 1.8); if (Math.abs(l) < .72) { const dir = Math.abs(l) < .06 ? 1 : l > 0 ? -1 : 1; side += dir * Math.max(0, near) * .95; if (f > 0 && f < .9 && Math.abs(l) < .45) { const same = Math.cos((o.yaw || 0) - this.yaw) > .3 && o.v > .1; if (same) want = Math.min(want, o.v * .9); else if (d < 1.1) want = Math.min(want, d > .75 ? 1 : o.id < this.id || !(o.v > .05) ? .18 : .7); } }
        /* two ways that will cross: the younger one waits a moment */
        if (o.v > .1 && o.id < this.id) { const rx = o.x - this.x, rz = o.z - this.z, vx = Math.sin(o.yaw) * o.v - fx * Math.max(this.v, .5), vz = Math.cos(o.yaw) * o.v - fz * Math.max(this.v, .5), w2 = vx * vx + vz * vz, t = w2 > .01 ? -(rx * vx + rz * vz) / w2 : -1; if (t > 0 && t < 1.1 && Math.hypot(rx + vx * t, rz + vz * t) < .5 && Math.abs(Math.sin(o.yaw - this.yaw)) > .5) want = Math.min(want, .1); } }
      if (this.giveWay(others)) want = 0;
      this.side += (Math.max(-.6, Math.min(.6, side)) - this.side) * Math.min(1, dt * 5); }
    this.v += Math.max(-DEC * dt, Math.min(ACC * dt, want - this.v)); if (this.v < 0) this.v = 0;
    if (this.P) { this.s = Math.min(this.L, this.s + this.v * dt); const p = this.at(this.s), a = this.at(this.s + .12), q = this.at(this.s - .05), d = Math.hypot(a[0] - q[0], a[1] - q[1]) || 1, nx = (a[1] - q[1]) / d, nz = -(a[0] - q[0]) / d, e = this.at(this.s + .35), room = Math.min(.27, this.nav.dist(...e)); let sd = this.side * Math.min(1, (this.L - this.s) / .8, this.s / .5 + .05); while (Math.abs(sd) > .02 && this.nav.dist(p[0] + nx * sd, p[1] + nz * sd) < Math.min(.27, this.nav.dist(...p))) sd *= .7; while (Math.abs(sd) > .02 && this.nav.dist(e[0] + nx * sd, e[1] + nz * sd) < room) sd *= .7; const c = this.sd || 0; sd = this.sd = c + Math.max(-1.1 * dt, Math.min(1.1 * dt, sd - c)); while (Math.abs(sd) > .01 && this.nav.dist(p[0] + nx * sd, p[1] + nz * sd) < Math.min(.25, this.nav.dist(...p))) sd *= .85; this.sd = sd;
      this.x = p[0] + nx * sd; this.z = p[1] + nz * sd; { const dx = this.x - ox, dz = this.z - oz, l = Math.hypot(dx, dz), mx = Math.max(.6, this.v * 1.3) * dt; if (l > mx) { const x = ox + dx * mx / l, z = oz + dz * mx / l; if (this.nav.dist(x, z) >= Math.min(.2, this.nav.dist(ox, oz)) || !this.nav.dist(...p)) { this.x = x; this.z = z; } } }      // never a jump
      const mv = Math.hypot(this.x - ox, this.z - oz), m = this.at(this.s + .30), hd = this.L - this.s > .06 ? Math.atan2(m[0] - p[0] , m[1] - p[1]) : this.yaw; this.turn(this.L - this.s < .25 && this.face != null ? this.face : hd, dt);
      this.waited = this.wait ? (this.waited || 0) + dt : Math.max(0, (this.waited || 0) - dt * .5);
      if (mv < .04 * dt && this.L - this.s > .1 && !this.wait) this.still += dt; else this.still = Math.max(0, this.still - dt * 2);
      if (this.still > 1.1) { const had = this.L; if (!this.plan((others || []).filter(o => o !== this)) || Math.abs(this.L - had) < .05) this.push = 1; this.still = 0; this.re = (this.re || 0) + 1; }
      if (this.L - this.s < .004) { this.P = null; this.v = 0; } }
    else if (this.face != null) this.turn(this.face, dt);
  }
  /* a way for one: if somebody is coming through it from the other end, wait where there is room (at most a few seconds) */
  giveWay(others) {
    if (!others || others.length < 2 || (this.waited || 0) > 5 || this.nav.dist(this.x, this.z) < .3) return this.wait = false; let slim = false; const come = others.filter(o => o !== this && o.v > .1 && Math.hypot(o.x - this.x, o.z - this.z) < 4.5);
    if (come.length) for (let s = this.s + .15; s < Math.min(this.L, this.s + 5); s += .2) { const p = this.at(s); if (this.nav.dist(...p) < .3) slim = true; if (!slim) continue; const a = this.at(s + .2), h = Math.atan2(a[0] - p[0], a[1] - p[1]); for (const o of come) if (Math.hypot(o.x - p[0], o.z - p[1]) < .4 && Math.cos((o.yaw || 0) - h) < -.3 && (this.nav.dist(o.x, o.z) < .3 || (o.pri || 0) > (this.pri || 0) || ((o.pri || 0) === (this.pri || 0) && o.id < this.id))) return this.wait = true; }
    return this.wait = false;
  }
  turn(to, dt) { let d = to - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const w = Math.max(-5.5, Math.min(5.5, d * 9)); this.yaw += w * dt; }
}
