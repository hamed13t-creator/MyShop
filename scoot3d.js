/* v49: the lounge's delivery scooter and its rider, the phone and the packed bag on the counter (what happens is decided in dlv.js).
   The scooter comes along the edge of the road from the left and parks on the pavement, beside the zebra crossing; the rider takes a few steps through the door and waits by the counter;
   with the bag they walk back, sit down and ride off to the right. */
export function makeScoot(K) {
  const { THREE, geo, grp, add, part, drop, M, RB, CYL, TOR, SPH, signPlane, person, personLook, along, gait, plen, WALK, walkPose, rest, blink, bagMesh, bake } = K;
  const PARK = [5.5, -5.9], LANE = -6.72, UP = 1.8, SPOT = [1.9, -2.3], WAY = [[5.2, -5.35], [3.0, -4.3], [2.7, -3.6], [2.7, -2.75], SPOT], DRIVE = 2.6, OFF = .35, ROAD = -.14;
  let A = null, DESK = null;
  function scooter() {
    const v = grp(0, 0, 0), R = M('#E63946', { roughness: .35 }), D = M('#2B2F3A'), W = M('#FFFFFF'), C = M('#C7CDD8', { metalness: .6, roughness: .3 });
    [-.62, .62].forEach(x => { add(TOR(.19, .075, 10, 24), D, x, .24, 0, v); add(CYL(.12, .12, .1, 16), C, x, .24, 0, v).rotation.x = Math.PI / 2; });
    add(RB(.62, .09, .36, .04), D, .06, .3, 0, v);                                                     // the floor for the feet
    add(RB(.72, .4, .38, .16), R, -.46, .52, 0, v).rotation.z = .06; add(RB(.66, .1, .34, .05), M('#3A3F4D'), -.36, .77, 0, v);
    add(RB(.13, .78, .42, .06), R, .5, .66, 0, v).rotation.z = .24; add(RB(.42, .1, .22, .05), R, .66, .46, 0, v);
    add(CYL(.03, .03, .5, 8), C, .4, 1.08, 0, v).rotation.z = .24; add(CYL(.026, .026, .66, 8), D, .33, 1.27, 0, v).rotation.x = Math.PI / 2; add(RB(.16, .17, .24, .06), R, .41, 1.2, 0, v); add(SPH(.075, 12, 10), M('#FFF6D0'), .49, 1.2, 0, v);
    [-1, 1].forEach(q => { add(CYL(.035, .035, .13, 10), D, .33, 1.27, q * .33, v).rotation.x = Math.PI / 2; add(CYL(.008, .008, .2, 4), C, .36, 1.38, q * .27, v); add(SPH(.055, 10, 8), C, .36, 1.48, q * .3, v).scale.set(.35, 1, 1.2); });
    add(RB(.09, .08, .2, .03), M('#FF3B3B'), -.84, .56, 0, v);
    const b = grp(-.72, .84, 0, v); add(RB(.52, .5, .52, .06), W, 0, .25, 0, b); add(RB(.54, .09, .54, .04), M('#2A9D8F'), 0, .49, 0, b); [[0, .27, .264, 0], [0, .27, -.264, Math.PI]].forEach(([x, y, z, r]) => { signPlane(b, .36, .28, '🍽️', '#FFFFFF', '#2A9D8F', x, y, z).rotation.y = r; });
    v.scale.setScalar(1.12); return bake(v);
  }
  function rider(seed) {
    const L = Object.assign(personLook((seed * 7331 + 5) >>> 0), { age: 'adult', hat: 'none', top: 'jacket', tc: '#2A9D8F', bottom: 'pants', bc: '#334155', shoe: 'sneakers', shoes: '#FFFFFF', extra: 'none', pat: 'plain', pose: 'stand', glasses: 'none' });
    if (['afro', 'curly', 'topknot', 'buns', 'mohawk', 'spiky', 'quiff', 'halfup', 'locs'].includes(L.hair)) L.hair = L.sex === 'f' ? 'bob' : 'short';
    const P = person(L, {}), U = P.userData, k = U.head, h = grp(0, 0, 0, k), H = M('#E63946', { roughness: .3, side: THREE.DoubleSide });      // the helmet sits on the head and turns with it
    add(geo('helm', () => new THREE.SphereGeometry(.44, 24, 14, 0, 6.3, 0, 1.5)), H, 0, .06, -.02, h); add(TOR(.44, .024, 6, 28), M('#FFFFFF'), 0, .09, -.02, h).rotation.x = Math.PI / 2; add(RB(.4, .035, .2, .015), M('#B22234'), 0, .16, .42, h).rotation.x = .2; return P;
  }
  function seat(on) {
    if (!A) return; const P = A.P, U = P.userData; A.sit = on;
    if (on) { A.seatG.add(P); P.position.set(0, 0, 0); P.rotation.set(0, 0, 0); U.legs.forEach((l, n) => { l.rotation.x = -.8; l.rotation.z = (n ? 1 : -1) * .16; }); U.arms.forEach((a, n) => { a.rotation.x = -.98; a.rotation.z = (n ? 1 : -1) * .1; }); U.body.position.y = 0; }
    else { K.scene().add(P); U.legs.forEach(l => { l.rotation.x = l.rotation.z = 0; }); rest(P); }
  }
  function make(x) {
    A = { id: x.id, st: x.st, t0: performance.now(), k: grp(PARK[0], 0, PARK[1]), P: rider(x.seed), seatG: null, moving: true };
    const v = scooter(); A.k.add(v); A.seatG = grp(-.28, .32, 0, A.k); A.seatG.rotation.y = Math.PI / 2; K.scene().add(A.k); seat(true);
    if (x.st !== 'come') inside();
  }
  /* x along the street; the last steps before the parking place (and the first ones after it) lead over the kerb */
  function ride(x, T) { const d = x - PARK[0], u = Math.min(1, Math.abs(d) / UP), k = u * u * (3 - 2 * u); A.k.position.set(x, ROAD * k + (d && T ? Math.abs(Math.sin(T * 14)) * .012 : 0), PARK[1] + (LANE - PARK[1]) * k); A.k.rotation.y = -Math.sign(d) * u * (1 - u) * 6 * (LANE - PARK[1]) / UP; }
  function inside() { seat(false); A.P.position.set(SPOT[0], 0, SPOT[1]); A.P.rotation.y = .25; ride(PARK[0]); A.in = true; A.moving = false; }
  function clear() { if (A) { drop(A.P); drop(A.k); A = null; } if (DESK) { drop(DESK.g); DESK = null; } }
  function desk() {                                       // on the glass cake window: a red phone; the bag when it is packed
    const g = part(grp(-1.32, 1.66, -2.12)), ph = grp(0, 0, 0, g), R = M('#E63946', { roughness: .35 }), D = M('#1F2433');
    add(RB(.3, .1, .24, .04), R, 0, .05, 0, ph); add(CYL(.075, .075, .02, 16), M('#FFFFFF'), 0, .11, .03, ph); const h = grp(0, .15, -.05, ph); add(RB(.34, .05, .07, .02), D, 0, .03, 0, h); [-.14, .14].forEach(x => add(CYL(.045, .05, .06, 12), D, x, 0, 0, h));
    const bag = grp(-.42, 0, .02, g), b = bagMesh(); b.position.set(0, .34, 0); b.userData.keep = 0; bag.add(b); bag.visible = false; K.scene().add(g); DESK = { g, h, ph, bag };
  }
  /* what the game says now (x = p.lg.dl or null) */
  function sync(x, show, calm) {
    if (!DESK) desk(); DESK.g.visible = show; DESK.ring = !!x && x.st === 'order'; DESK.bag.visible = !!x && !x.tod && (x.st === 'come' || x.st === 'bill');
    const on = !!x && ['come', 'bill', 'out'].includes(x.st);
    if (A && (!x || x.id !== A.id)) { if (A.st === 'out' && show && !calm) A.last = true; else { drop(A.P); drop(A.k); A = null; } }
    if (on && !A) make(x);
    if (A && x && x.id === A.id && A.st !== x.st) { if (x.st === 'out') { A.t0 = performance.now(); if (!A.in) inside(); A.moving = true; if (!A.bag) { A.bag = bagMesh(); A.P.userData.arms[1].add(A.bag); } } else if (x.st === 'bill' && calm) inside(); A.st = x.st; }
    if (A && calm && A.st !== 'out') inside();
    if (A) { A.k.visible = show; A.P.visible = show; }
  }
  /* one picture; true while somebody is at the door */
  function anim(now, T, x0, x1) {
    if (DESK) { DESK.h.rotation.z = DESK.ring ? Math.sin(T * 38) * .1 * (Math.sin(T * 2.2) > 0 ? 1 : 0) : 0; DESK.h.position.y = .15 + (DESK.ring && Math.sin(T * 2.2) > 0 ? .02 : 0); }
    if (!A) return false; const el = (now - A.t0) / 1000, go = plen(WAY) / (WALK * 1.15), P = A.P;
    const at = (path, k) => { const [x, z, ry] = along(path, gait(k, go)); P.position.set(x, 0, z); P.rotation.y = ry; walkPose(P, T); return z > -4.4 && z < -2.3 && Math.abs(x - 2.7) < .95; };
    const go1 = x => { ride(x, T); A.k.scale.setScalar(Math.max(.01, Math.min(1, (x - x0) / .5, (x1 - x) / .5))); };
    blink(P.userData, T, 3);
    if (A.st === 'come' || (A.st === 'bill' && !A.in)) {
      if (el < DRIVE) { const k = 1 - Math.pow(1 - el / DRIVE, 2); go1(x0 + (PARK[0] - x0) * k); return false; }
      ride(PARK[0]); A.k.scale.setScalar(1); if (el < DRIVE + OFF) return false;
      if (A.sit) seat(false); const k = (el - DRIVE - OFF) / go; if (k < 1) return at(WAY, k); inside(); return false;
    }
    if (A.st === 'bill') { P.userData.head.rotation.y = Math.sin(T * .8) * .3; P.userData.arms[1].rotation.x = -.5; return false; }
    if (el < .5) return false;
    const k = (el - .5) / go; if (k < 1) return at(WAY.slice().reverse(), k);
    if (!A.sit) { if (A.bag) A.bag.visible = false; seat(true); } const d = el - .5 - go - OFF; if (d < 0) return false;
    const q = d / DRIVE; go1(PARK[0] + (x1 - PARK[0]) * q * q); if (q >= 1) { drop(A.P); drop(A.k); A = null; } return false;
  }
  return { sync, anim, clear, busy: () => !!((A && A.moving) || (DESK && DESK.ring && DESK.g.visible)), rider: () => A && A.P, desk: () => DESK && DESK.g, state: () => ({ on: !!A, st: A ? A.st : '', in: !!(A && A.in), sit: !!(A && A.sit), x: A ? +A.P.getWorldPosition(new THREE.Vector3()).x.toFixed(2) : null, k: A ? +A.k.position.x.toFixed(2) : null, ring: !!(DESK && DESK.ring), bag: !!(DESK && DESK.bag.visible) }) };
}
