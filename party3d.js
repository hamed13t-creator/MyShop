/* MyShop v44: the birthday party in the 3D lounge: the cake with its candles, floating balloons, bunting, the guests who sing, clap, jump and dance, the confetti.
   makeParty(K) gets room3d.js's drawing kit. sync() builds it when a party is on; anim() moves it; `look` tells the camera where the cake is. */
export function makeParty(K) {
  const { THREE, scene, grp, add, own, M, GLOW, RB, SPH, CYL, CONE, person, drop, light, reduce, blink } = K;
  const CS = ['#FF4D6D', '#FFD23F', '#4D9BFF', '#3DDC84', '#9B5DE5', '#FF9F1C'];
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, rr = s => { const x = Math.sin(s * 127.1) * 43758.5; return x - Math.floor(x); };
  const X = { key: '', g: null, ppl: [], fl: [], bl: [], im: null, cl: null, dim: 0, at: null, on: false };
  const O = new THREE.Object3D(), FLAME = new THREE.MeshBasicMaterial({ color: '#FFB020', toneMapped: false });
  function free() { X.ppl.forEach(q => drop(q.o)); X.ppl = []; if (X.im) { X.im.dispose(); X.im.geometry.dispose(); X.im.material.dispose(); } if (X.g) drop(X.g); Object.assign(X, { key: '', g: null, fl: [], bl: [], im: null, cl: null, dim: 0, at: null, on: false }); }

  /* where the guests stand: around the cake table (its front stays open so the cake can be seen), then around the second one */
  function spots(o) {
    const L = [], ok = (x, z) => x > o.box.x0 + .45 && x < o.box.x1 - .35 && z > o.box.z0 + .45 && z < o.box.z1 - .3 && o.clear(x, z) && L.every(q => Math.hypot(q[0] - x, q[1] - z) > .62);
    const T = o.tabs[0], f = o.front, back = f + Math.PI;
    for (const da of [0, .35, -.35, .7, -.7, 1, -1]) { const a = back + da, x = T[0] + Math.sin(a) * 1.0, z = T[1] + Math.cos(a) * 1.0; if (ok(x, z)) { L.push([x, z, T]); break; } }
    if (!L.length) L.push([T[0] + Math.sin(back) * .95, T[1] + Math.cos(back) * .95, T]);          // the birthday kid is always there
    o.tabs.forEach((Q, n) => { for (const R of [1.05, 1.5]) for (let k = 1; k <= 12 && L.length < 14; k++) { const a = back + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .52, d = Math.abs(Math.atan2(Math.sin(a - f), Math.cos(a - f))); if (d < (n ? .6 : .75)) continue; const x = Q[0] + Math.sin(a) * R, z = Q[1] + Math.cos(a) * R; if (ok(x, z)) L.push([x, z, Q]); } });
    return L;
  }
  function cake(g, n, front) {
    add(CYL(.44, .46, .03, 30), M('#FFFFFF'), 0, .015, 0, g); add(CYL(.38, .38, .24, 30), M('#FFF1D6'), 0, .15, 0, g); add(CYL(.395, .395, .07, 30), M('#F472B6'), 0, .27, 0, g); add(CYL(.26, .26, .19, 26), M('#FFF1D6'), 0, .39, 0, g); add(CYL(.272, .272, .06, 26), M('#F472B6'), 0, .47, 0, g);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(SPH(.042, 10, 8), M('#E63946'), Math.cos(a) * .33, .325, Math.sin(a) * .33, g); }
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = n > 7 ? .2 : .17, x = Math.cos(a) * r, z = Math.sin(a) * r; add(CYL(.018, .018, .18, 8), M(CS[i % 6]), x, .58, z, g); const f = add(SPH(.04, 10, 8), FLAME, x, .72, z, g); f.scale.y = 1.7; X.fl.push(f); }
    X.cl = new THREE.PointLight('#FFB45A', 0, 7, 1.2); X.cl.position.set(Math.sin(front) * .75, 1.1, Math.cos(front) * .75); g.add(X.cl);
  }
  /* o: { id, n, age, pkg, tabs [[x, z], ...], front (angle to the camera), box, clear(x, z), look(seed) } */
  function sync(o) {
    if (!o) { if (X.g) free(); return; }
    const key = JSON.stringify([o.id, o.n, o.age, o.pkg, o.tabs, o.lay, light()]); if (key === X.key) return; free(); X.key = key; X.on = true;
    const g = X.g = grp(0, 0, 0, scene), T = o.tabs[0], ck = grp(T[0], .82, T[1], g); X.at = [T[0], T[1]]; cake(ck, o.age, o.front);
    const L = spots(o), n = Math.min(L.length, Math.max(4, Math.min(light() ? 6 : 10, o.n + 1)));
    for (let i = 0; i < n; i++) {
      const [x, z, Q] = L[i], kid = i === 0 || i % 4 !== 3, seed = i * 7 + 3 + o.seed % 40, lk = Object.assign(o.look(seed), { hat: 'none', beard: 'none', mouth: 'open' }, kid ? { age: 'kid' } : {}, i ? {} : { eyes: 'happy' }), p = person(lk);
      const ry = Math.atan2(Q[0] - x, Q[1] - z), U = p.userData; p.position.set(x, 0, z); p.rotation.y = ry; scene.add(p);
      if (U.head) { add(CONE(.17, .4, 18), M(CS[(i + o.seed) % 6]), 0, .62, 0, U.head); add(SPH(.05, 8, 6), M('#FFFFFF'), 0, .82, 0, U.head); }
      X.ppl.push({ o: p, U, i, ry });
    }
    // balloons float in the corners of the room and by the cake
    const B = o.box, nb = o.pkg === 'simple' ? 5 : 9, at = [[B.x0 + .5, B.z0 + .5], [B.x0 + .95, B.z0 + .4], [B.x0 + .4, B.z0 + 1.1], [B.x1 - .5, B.z0 + .55], [B.x1 - .95, B.z0 + .4], [T[0] - .75, T[1] - .75], [T[0] + .75, T[1] - .75], [B.x0 + .4, B.z1 - .6], [B.x0 + .75, B.z1 - .4]];
    at.slice(0, nb).forEach(([x, z], i) => { const y = 1.75 + rr(i + 3) * .75, b = grp(x, y, z, g); add(SPH(.25, 18, 14), M(CS[i % 6], { roughness: .25 }), 0, 0, 0, b).scale.y = 1.2; add(CONE(.05, .08, 8), M(CS[i % 6]), 0, -.33, 0, b); add(CYL(.006, .006, y - .4, 4), M('#FFFFFF'), 0, -(y - .4) / 2 - .34, 0, b); X.bl.push([b, x, y, i]); });
    if (!reduce()) {
      const N = X.N = light() ? 110 : o.pkg === 'simple' ? 170 : 280, im = X.im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.09, .06), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N); im.frustumCulled = false; im.visible = false;
      for (let i = 0; i < N; i++) im.setColorAt(i, new THREE.Color(CS[i % 6])); g.add(im);
    }
  }
  const show = v => { if (X.g) X.g.visible = v; X.ppl.forEach(q => { q.o.visible = v; }); };

  /* s: { t: seconds since the show began (-1: no show), end: the song's end, blow: when the candles were blown (0: not yet) } */
  function anim(T, s) {
    if (!X.on) { X.dim = 0; return; }
    const on = s.t >= 0, t = on ? s.t : 0, tb = s.blow || 1e9, CH = tb + .55, still = reduce();
    X.dim = on ? sm(.3, 1.3, t) * (1 - sm(CH - .1, CH + .35, t)) : 0;
    const lit = on ? sm(.5, 1.1, t) * (1 - sm(tb, tb + .16, t)) : 0, ch = on ? sm(CH, CH + .3, t) : 0, sing = on && t < CH;
    X.cl.intensity = lit * ((light() ? 5 : 11) + (still ? 0 : Math.sin(t * 23) * 1.3));
    X.fl.forEach((f, i) => { f.visible = lit > .05; if (!still) f.scale.set(1, 1.7 + Math.sin(t * 19 + i * 2) * .35, 1); });
    X.ppl.forEach(({ o, U, i, ry }) => {
      const kid0 = i === 0, sw = still ? 0 : 1, dance = !on && Math.sin(T * .35 + i * 1.9) > -.1;            // between shows: they dance, clap or look around
      o.position.y = sing ? 0 : on ? Math.abs(Math.sin(t * 7 + i * .9)) * .26 * ch * sw : dance ? Math.abs(Math.sin(T * 4.2 + i)) * .06 * sw : 0;
      o.rotation.y = ry + (sing ? Math.sin(t * 2.5) * .12 : dance && !on ? Math.sin(T * 2.1 + i) * .3 : 0) * sw; if (U.body) U.body.rotation.z = sing ? Math.sin(t * 2.5) * .07 * sw : dance && !on ? Math.sin(T * 4.2 + i) * .06 * sw : 0;
      (U.arms || []).forEach((a, k) => { const z = k ? 1 : -1;
        if (sing) { const c = kid0 ? 0 : Math.abs(Math.sin(t * 5)) * sw; a.rotation.x = kid0 ? 0 : -1.25; a.rotation.z = kid0 ? z * .12 : -z * (.15 + .25 * c); }
        else if (on) { a.rotation.x = 0; a.rotation.z = z * (2.5 + Math.sin(t * 11 + i) * .3 * sw); }
        else if (dance) { a.rotation.x = -.5 + Math.sin(T * 4.2 + i + k * 3.14) * .5 * sw; a.rotation.z = z * .35; } else { a.rotation.x = 0; a.rotation.z = z * .12; } });
      if (U.head) { U.head.rotation.x = kid0 && t > tb - .5 && t < tb + .3 ? .35 : 0; U.head.rotation.y = still ? 0 : sing ? Math.sin(t * 1.3 + i) * .12 : Math.sin((on ? t * 5 : T * .8) + i) * .15; }
      if (blink) blink(U, T, i + 3);
    });
    if (!still) X.bl.forEach(([b, x, y, i]) => { b.position.x = x + Math.sin(T * 1.3 + i) * .06; b.position.y = y + Math.sin(T * 1.7 + i * 2) * .07; b.rotation.z = Math.sin(T * 1.3 + i) * .06; });
    if (X.im) { X.im.visible = ch > 0; if (ch > 0) { const [cx, cz] = X.at;
      for (let i = 0; i < X.N; i++) { const d = t - CH - rr(i + 9) * 1.8, z = i % 2 ? 1 : -1; if (d < 0) O.position.set(0, -20, 0); else { const up = 4.6 + rr(i) * 2.2; O.position.set(cx + z * 1.7 - z * rr(i + 4) * 1.5 + (rr(i + 2) - .5) * 2.6 * Math.min(d, 1.4), Math.max(.03, .9 + up * d - 3.1 * d * d + (d > 1 ? (d - 1) * (d - 1) * 1.9 : 0)), cz + (rr(i + 5) - .4) * 2.6 + rr(i + 7) * d * .4); O.rotation.set(d * 7 + i, d * 5 + i * 2, i); } O.updateMatrix(); X.im.setMatrixAt(i, O.matrix); }
      X.im.instanceMatrix.needsUpdate = true; } }
  }
  return { sync, anim, show, X };
}
