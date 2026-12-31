/* MyShop v51: the kawaii people and animals: everybody in the shop, the warehouse, the street and the lounge, the avatar maker and every picture of a person.
   kawaii.bin holds all the pieces (bodies, hair, clothes, hats, glasses, things to wear, animals), made by tools/kawaii. A look (people3d.js) picks the pieces; they become ONE drawn mesh
   on ONE skeleton, with the face made in the shader, and a second thin mesh for the dark line round it.
   people3d.js gives each person an empty "puppet" (groups for the body, head, arms and legs). The game turns the puppet as it always did; the drawn body follows it:
   feet planted on the floor, idle, walk and hurry blended by the real speed, soft turns, blinking, cloth and hair that follow. */
import * as THREE from './three.module.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const K = 1.36;                                   // the shop is a little bigger than life

/* ---------- the packed file: raw deflate, a JSON list, then the numbers ---------- */
function inflate(z, size) {
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DE = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], ORD = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  const out = new Uint8Array(size); let p = 0, o = 0, b = 0, n = 0; const bits = k => { while (n < k) { b |= z[p++] << n; n += 8; } const v = b & ((1 << k) - 1); b >>>= k; n -= k; return v; };
  const table = L => { const c = new Uint16Array(16), nx = new Uint16Array(16), T = new Uint16Array(32768); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) nx[i] = (nx[i - 1] + c[i - 1]) << 1; L.forEach((l, s) => { if (!l) return; let k = nx[l]++, r = 0; for (let i = 0; i < l; i++) { r = r << 1 | k & 1; k >>= 1; } for (; r < 32768; r += 1 << l) T[r] = s << 4 | l; }); return T; };
  const sym = T => { while (n < 15) { b |= z[p++] << n; n += 8; } const e = T[b & 32767], l = e & 15; b >>>= l; n -= l; return e >> 4; };
  for (let last = 0; !last;) { last = bits(1); const t = bits(2); let A, D;
    if (!t) { p -= n >> 3; b = n = 0; const l = z[p] | z[p + 1] << 8; p += 4; out.set(z.subarray(p, p + l), o); p += l; o += l; continue; } if (t === 3) throw new Error('kawaii.bin');
    if (t === 1) { A = table(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = table(new Array(30).fill(5)); }
    else { const h = bits(5) + 257, d = bits(5) + 1, c = bits(4) + 4, C = new Array(19).fill(0), L = []; for (let i = 0; i < c; i++) C[ORD[i]] = bits(3); const T = table(C); while (L.length < h + d) { const s = sym(T); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; for (let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); r--;) L.push(v); } } A = table(L.slice(0, h)); D = table(L.slice(h)); }
    for (;;) { const s = sym(A); if (s < 256) out[o++] = s; else if (s === 256) break; else { const l = LB[s - 257] + bits(LE[s - 257]), q = sym(D), d = DB[q] + bits(DE[q]); for (let i = 0; i < l; i++, o++) out[o] = out[o - d]; } }
  }
  return out;
}
let RAW = null, HEAD = null, B0 = 0, RIG = null; const RI = {};
/* DATA.ok: the pieces are there (then a person is built at once); DATA.p settles when they are */
export const DATA = { ok: false, fail: false, p: fetch('./kawaii.bin').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => { const size = new DataView(b).getUint32(0, true); RAW = inflate(new Uint8Array(b, 4), size); const n = new DataView(RAW.buffer).getUint32(0, true); HEAD = JSON.parse(new TextDecoder().decode(RAW.subarray(4, 4 + n))); B0 = 4 + n; RIG = HEAD.rig; RIG.bones.forEach(([k], i) => RI[k] = i); DATA.ok = true; }).catch(e => { console.warn('kawaii', e); DATA.fail = true; }) };
const plane16 = (o, n, f) => { o += B0; let v = 0; for (let i = 0; i < n; i++) { const u = RAW[o + i] | RAW[o + n + i] << 8; v += u & 1 ? -(u + 1) / 2 : u / 2; f(i, v); } };
const xyz = (o, n, st, P) => plane16(o, n * 3, (() => { let c = -1, last = 0, base = 0; return (i, v) => { const k = (i / n) | 0, j = i - k * n; if (k !== c) { c = k; base = last; } last = v; P[j * 3 + k] = (v - base) * st; }; })());
const SHAPES = ['lady', 'boy', 'girl', 'gman', 'glady', 'heavy'], TP = new Map();
/* one piece as plain arrays: points (the man's shape), what the other shapes change (S), bones, weights, triangles, material of every point */
export function piece(name, animal) {
  const key = (animal ? 'a/' : '') + name; let T = TP.get(key); if (T) return T; const e = (animal ? HEAD.A : HEAD.P)[name], n = e.n; T = { n, P: new Float32Array(n * 3), I: new Uint32Array(e.f * 3), si: new Uint8Array(n * 4), sw: new Uint8Array(n * 4), mi: RAW.subarray(B0 + e.k, B0 + e.k + n), m: e.m, S: {}, name };
  xyz(e.v, n, e.s, T.P); plane16(e.i, e.f * 3, (i, v) => { T.I[i] = v; }); for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { T.si[i * 4 + j] = RAW[B0 + e.w + j * n + i]; T.sw[i * 4 + j] = RAW[B0 + e.w + (j + 4) * n + i]; }
  if (animal) { T.C = RAW.subarray(B0 + e.c, B0 + e.c + n * 3); T.b = e.b; } else { T.e = e; if (e.p != null) T.pt = RAW.subarray(B0 + e.p, B0 + e.p + n); }
  TP.set(key, T); return T;
}
function shaped(T, shape) {                              // the piece in another body shape: a cubic curve of the first shape + the rest
  const q = SHAPES.indexOf(shape); if (q < 0) return T.P; let P = T.S[shape]; if (P) return P; const n = T.n, e = T.e, M = T.P, c = new Float32Array(RAW.slice(B0 + e.c + q * 240, B0 + e.c + (q + 1) * 240).buffer); P = new Float32Array(n * 3); if (e.r) xyz(e.r[q], n, 2e-4, P);
  for (let i = 0; i < n; i++) { const x = M[i * 3], y = M[i * 3 + 1], z = M[i * 3 + 2], B = [1, x, y, z, x * x, y * y, z * z, x * y, y * z, x * z, x * x * x, y * y * y, z * z * z, x * x * y, x * x * z, y * y * x, y * y * z, z * z * x, z * z * y, x * y * z]; for (let k = 0; k < 3; k++) { let v = P[i * 3 + k] + M[i * 3 + k]; for (let j = 0; j < 20; j++) v += B[j] * c[j * 3 + k]; P[i * 3 + k] = v; } }
  T.S[shape] = P; return P;
}

/* ---------- which pieces a look is made of ---------- */
let sexG = () => 'm'; export const setSexOf = f => { sexG = f; };
/* how the room draws: shadow = people throw a shadow, line = the thin dark line */
export const LOOK3 = { shadow: true, line: true };
const TEES = ['tee', 'stripes', 'jersey'], LONG = ['abaya', 'gandoura', 'burnous', 'kaftan'], ONEP = [...LONG, 'dress', 'summer', 'overalls'], SLEEVED = ['hoodie', 'jacket', 'shirt', 'sweater', 'suit', 'blouse', ...LONG], CAPS = { cap: .26, beanie: .26, chef: .33, beret: .42, sunhat: .34, chechia: .33, kufi: .33, fedora: .34 };
/* body parts (0 head, 1 upper arm, 2 forearm, 3 hand, 4 thigh, 5 shin, 6 foot, 7 chest opening) hidden under clothes */
function hides(L) {
  const h = new Set(), t = L.top, b = ONEP.includes(t) ? '' : L.bottom;
  if (SLEEVED.includes(t)) { h.add(1); h.add(2); } if (LONG.includes(t) || t === 'overalls' || b === 'pants' || b === 'jeans' || b === 'maxi') { h.add(4); h.add(5); }
  if (b === 'shorts') h.add(4); if (L.shoe !== 'sandals') h.add(6); if (L.hat === 'hijab' || L.hat === 'shayla') { h.add(7); h.add(8); } return h;
}
const shapeOf = L => L.age === 'kid' ? (sexG(L) === 'f' ? 'girl' : 'boy') : L.age === 'grand' ? (sexG(L) === 'f' ? 'glady' : 'gman') : sexG(L) === 'f' ? 'lady' : hsh(L) % 5 === 0 && L.age === 'adult' ? 'heavy' : 'man';
const hsh = L => { let h = 7; for (const c of L.skin + L.hc + L.hair + L.tc + L.top) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };


/* ---------- one person = one mesh: all pieces in one body shape; every point has its colour, a second colour, a kind (0 skin, 1 cloth, 2 hair, 3 shiny, 4 metal) and a pattern ---------- */
const lin = h => h instanceof THREE.Color ? h.clone() : new THREE.Color(h);
const GEO = new Map(), sq8 = x => Math.round(Math.sqrt(clamp(x, 0, 1)) * 255);
export function normals(p, I, N, o) {
  const n = new Float32Array(p.length); for (let j = 0; j < I.length; j += 3) { const a = I[j] * 3, b = I[j + 1] * 3, c = I[j + 2] * 3, x1 = p[b] - p[a], y1 = p[b + 1] - p[a + 1], z1 = p[b + 2] - p[a + 2], x2 = p[c] - p[a], y2 = p[c + 1] - p[a + 1], z2 = p[c + 2] - p[a + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2; for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; } }
  for (let i = 0; i < n.length; i += 3) { const l = 32767 / (Math.hypot(n[i], n[i + 1], n[i + 2]) || 1); for (let k = 0; k < 3; k++) N[(o + i / 3) * 4 + k] = n[i + k] * l; }
}
export function geoOf(P, N, C, C2, si, sw, I) { const g = new THREE.BufferGeometry(), at = (k, a, s, z) => g.setAttribute(k, new THREE.BufferAttribute(a, s, z)); at('position', P, 3); at('normal', N, 4, true); at('aC', C, 4, true); if (C2) at('aC2', C2, 4, true); at('skinIndex', si, 4); at('skinWeight', sw, 4, true); g.setIndex(new THREE.BufferAttribute(I, 1)); return g; }
/* cut: hair above the hat's edge goes; tuck: a top goes into the skirt; sock: boots go under the trousers */
function merged(key, list, shape, hide, cut, tuck, sock) {
  let g = GEO.get(key); if (g) { g.userData.use++; return g; } let n = 0; for (const [T] of list) n += T.n;
  const P = new Float32Array(n * 3), N = new Int16Array(n * 4), C = new Uint8Array(n * 4), C2 = new Uint8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), I = []; let o = 0;
  for (const [T, paintOf] of list) {
    const p = shaped(T, shape), name = T.name, col = T.m.map(m => { const q = paintOf(m) || { c: lin('#ff00ff'), k: 1 }, d = q.c2 || q.c; return [sq8(q.c.r), sq8(q.c.g), sq8(q.c.b), Math.round((q.k + .02) * 31.875), sq8(d.r), sq8(d.g), sq8(d.b), Math.round(((q.p || 0) + .02) * 31.875)]; });
    P.set(p, o * 3); si.set(T.si, o * 4); sw.set(T.sw, o * 4); normals(p, T.I, N, o); for (let j = 0; j < T.n; j++) { const q = col[T.mi[j]], k = (o + j) * 4; for (let i = 0; i < 4; i++) { C[k + i] = q[i]; C2[k + i] = q[i + 4]; } }
    const body = T.pt, hair = cut && name.startsWith('hair_'), tk = tuck && name.startsWith('top_'), sc = sock && name.startsWith('shoe_'), Y = i => p[i * 3 + 1], H = i => p[i * 3 + 1] - .22 * p[i * 3 + 2];
    for (let j = 0; j < T.I.length; j += 3) { const x = T.I[j], y = T.I[j + 1], z = T.I[j + 2]; if (body && hide.has(body[x]) && hide.has(body[y]) && hide.has(body[z])) continue; if (hair && Math.min(H(x), H(y), H(z)) > cut) continue; if (tk && Math.max(Y(x), Y(y), Y(z)) < tuck && Math.abs(p[x * 3]) < .2) continue; if (sc && Math.min(Y(x), Y(y), Y(z)) > sock) continue; I.push(o + x, o + y, o + z); } o += T.n;
  }
  g = geoOf(P, N, C, C2, si, sw, n < 65536 ? Uint16Array.from(I) : Uint32Array.from(I)); g.boundingSphere = new THREE.Sphere(V(0, .9, 0), 1.3); g.userData = { own: false, key, use: 1 }; GEO.set(key, g); return g;
}
const freeGeo = g => { if (--g.userData.use > 0) return; GEO.delete(g.userData.key); g.dispose(); };

/* adds shader code to a standard material; vO is the point in the resting pose. Shadows on people are pushed off their own surface and stay soft */
export function patch(m, key, uni, o) {
  m.userData.keep = true; m.customProgramCacheKey = () => key; m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;\n' + o.v).replace('#include <project_vertex>', 'vO = position; ' + o.vm + '\n#include <project_vertex>');
    const R = (a, b) => { if (b) s.fragmentShader = s.fragmentShader.replace(a, b.includes(a) ? b : a + '\n' + b); }; R('#include <common>', 'varying vec3 vO;\n' + o.f); R('#include <color_fragment>', o.color); R('#include <roughnessmap_fragment>', o.rough); R('#include <metalnessmap_fragment>', o.metal);
    if (o.direct) s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', o.direct).replace('reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += dotNL * directLight.color *'));
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', (o.end || '') + '\noutgoingLight = clamp(outgoingLight, vec3(0.), vec3(12.));\n#include <opaque_fragment>'); if (o.seen) o.seen(s); };
  return m;
}
export const SOFTSH = s => { s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#ifdef USE_SHADOWMAP\nfloat kwShadow(sampler2D m, vec2 s, float i, float b, float r, vec4 c) { return mix(.32, 1., getShadow(m, s, i, b - .0035, r, c)); }\n#endif').replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace(/getShadow\(/g, 'kwShadow(')); };
/* ---------- the look of the paint: soft two-step light, warm shade on skin, a ring of light on the hair, an edge of light, a thin dark line round everybody ---------- */
const RAMP = `float rawNL = dot(geometryNormal, directLight.direction); float tn = smoothstep(-.12, .30, rawNL) * .82 + smoothstep(.25, .95, rawNL) * .18;
  vec3 dk = vK.x < .5 ? vec3(.62, .38, .35) : vK.x < 1.5 ? vec3(.24, .19, .27) : vec3(.22, .16, .24); vec3 irradiance = mix(dk, vec3(1.), tn) * directLight.color;`;
const FACE = `
  if (vK.x < .5 && vO.z > 0. && vO.y > uH.w - uH.y) {
    vec2 q = vec2(vO.x, vO.y - uH.w) / uH.y; float aa = max(length(fwidth(q)) * .7, .002), sd = q.x < 0. ? -1. : 1., kid = uH2.x, fem = uH2.y;
    #define AA(d) (1. - smoothstep(-aa, aa, d))
    /* cheeks */
    vec2 ck = (vec2(abs(q.x), q.y) - vec2(.60, -.52)) / vec2(.17, .095); float bl = exp(-dot(ck, ck) * 1.2); col = mix(col, uBl, bl * uH2.z);
    if (uH2.w > .5) { vec2 fp = vec2(abs(q.x), q.y) - vec2(.55, -.50); float fk = min(min(length(fp), length(fp - vec2(.09, .025))), min(length(fp + vec2(.085, .0)), length(fp - vec2(.03, .075)))); col = mix(col, col * vec3(.72, .5, .4), AA(fk - .013) * .7); }
    float ns = length((q - vec2(0., -.41)) / vec2(.040, .020)); col = mix(col, uBl, (1. - smoothstep(.5, 1.2, ns)) * .55);
    /* eye: x outwards, y up, round its middle */
    vec2 ec = vec2(.43 * uH.x / uH.y, -.185 + kid * -.03), e = vec2(abs(q.x) - ec.x, q.y - ec.y); vec2 R = vec2(.228, .272 + kid * .02);
    float bk = clamp(uE.x, 0., 1.), hp = uE.w, u = clamp(e.x / R.x, -1.15, 1.15), arch = pow(max(0., 1. - pow(abs(u), 2.4)), .55), top = R.y * arch * 1., bot = -R.y * .92 * pow(max(0., 1. - pow(abs(u), 2.8)), .6);
    float shut = mix(-.055 - .075 * (1. - u * u) + .03 * max(0., u), .02 + .085 * (1. - u * u) - .05, hp); float up = mix(top, shut, bk), lo = mix(bot, shut - .001, bk);
    float inside = max(max(e.y - up, lo - e.y), abs(e.x) - R.x); float ey = AA(inside);
    vec3 E = mix(vec3(.97, .97, 1.), vec3(.70, .74, .90), smoothstep(up - .11, up - .02, e.y)); vec2 g = vec2(e.x * sd, e.y) - uG; g.x += .018 * sd; vec2 ir = g / vec2(.176, .236 + kid * .014); float r = length(ir);
    float gy = clamp((g.y + .235) / .47, 0., 1.); vec3 I = mix(uI * 1.55 + .10, uI * .30, smoothstep(.10, .95, gy)); I = mix(I, uI * .22, smoothstep(.80, .97, r)); I = mix(I, uI * .10, 1. - smoothstep(.42, .50, length((ir - vec2(0., .10)) / vec2(1., 1.12))));
    float cres = AA((length((ir - vec2(0., -.44)) / vec2(.66, .36)) - 1.) * .08) * (1. - AA((length((ir - vec2(0., -.18)) / vec2(.72, .50)) - 1.) * .08)); I = mix(I, min(uI * 2.2 + .22, vec3(1.)), cres * .85);
    E = mix(E, I, AA((r - 1.) * .16)); E *= mix(vec3(1.), vec3(.62, .60, .74), smoothstep(up - .085, up - .01, e.y) * AA((r - 1.) * .16));
    float h1 = length((ir - vec2(-.34, .42)) / vec2(.30, .27)) - 1., h2 = length((ir - vec2(.36, -.34)) / vec2(.15, .13)) - 1., h3 = length((ir - vec2(.10, .58)) / vec2(.09, .075)) - 1.; float hl = max(AA(h1 * .05), max(AA(h2 * .025) * .92, AA(h3 * .015) * .9)); E = mix(E, vec3(1.25), hl); glow = max(glow, hl * ey);
    col = mix(col, E, ey);
    /* lashes, the fold above, the lower line, brows */
    float wing = smoothstep(.55, 1.12, u), lt = mix(.030, .052 + fem * .012, smoothstep(-1., .7, u)); float lx = max(abs(e.x + (-.012)) - R.x * 1.10, 0.); vec2 lp = vec2(e.x, e.y); float lid = mix(R.y * pow(max(0., 1. - pow(abs(clamp(e.x / (R.x * 1.10), -1., 1.)), 2.4)), .55), shut, bk);
    float d = max(max(lid - .012 - e.y, e.y - lid - lt * (.62 + .38 * smoothstep(-1., 0., u))), abs(e.x) - R.x * 1.10); d = max(d, -(e.y + .02 - bk * .3)); float ls = AA(d);
    vec2 w1 = e - vec2(R.x * 1.02, mix(.085, shut + .02, bk)); float wg = max(abs(w1.y - w1.x * (.55 - bk * .5)) - .026 * (1. - clamp(w1.x / .085, 0., 1.)), max(-w1.x - .035, w1.x - .085)); ls = max(ls, AA(wg) * fem);
    vec2 w2 = e - vec2(R.x * .93, mix(.155, shut + .035, bk)); float wg2 = max(abs(w2.y - w2.x * (.75 - bk * .6)) - .020 * (1. - clamp(w2.x / .080, 0., 1.)), max(-w2.x - .03, w2.x - .080)); ls = max(ls, AA(wg2) * fem);
    float fold = abs(e.y - lid - .075 - lt * .5) - .0065; ls = max(ls, AA(max(fold, abs(e.x - .02) - R.x * .72)) * .45 * (1. - bk));
    float lw = abs(e.y - (bot - .006)) - .0085; ls = max(ls, AA(max(lw, max(.02 - e.x * 1., e.x - R.x * .80))) * .75 * (1. - bk)); col = mix(col, uLn, ls);
    vec2 b = vec2(abs(q.x) - ec.x - .01, q.y - ec.y - .415 - uB.x * .06 + uB.w * .03); b.y -= .045 - 1.35 * b.x * b.x + uB.z * b.x; float bw = uB.y * (1. - .55 * smoothstep(-.12, .16, b.x)); float bd = max(abs(b.y) - bw, abs(b.x) - .155); if (uB.y > .001) col = mix(col, uBr, AA(bd) * .92);
    /* mouth: a small curve, or open with a tongue */
    vec2 m = vec2(q.x, q.y + .62); float sm1 = uE.y, op = uE.z, mw = .085 + .05 * sm1 + op * .03, cv = .035 + .055 * sm1; float ml = -cv * (1. - m.x * m.x / (mw * mw)) + cv * .5; float dl = max(abs(m.y - ml) - .0125 * (1. - .5 * abs(m.x) / mw), abs(m.x) - mw);
    float od = max(m.y - ml * .35 - .012, -(m.y + (.03 + op * .17) * sqrt(max(0., 1. - m.x * m.x / (mw * mw))) - cv * .3)); od = max(od, abs(m.x) - mw); float opn = AA(od) * smoothstep(.02, .10, op); vec3 mc = mix(vec3(.42, .07, .08), vec3(.95, .42, .42), AA((length((m - vec2(0., -.02 - op * .15)) / vec2(mw * .75, .055 + op * .03)) - 1.) * .05)); mc = mix(mc, vec3(1.), AA(max(-(m.y + .012 - cv * .2), abs(m.x) - mw * .72)) * step(.15, op));
    col = mix(col, uLn * 1.3, AA(dl) * (1. - smoothstep(.02, .10, op))); col = mix(col, uLn * 1.2, AA(od - .012) * smoothstep(.02, .10, op)); col = mix(col, mc, opn);
    if (uSh.x > .01) { float jw = smoothstep(-.52, -.66, q.y + max(0., abs(q.x) - .45) * -.9) * (1. - AA(length((m + vec2(0., .02)) / vec2(.2, .13)) - 1.)); col = mix(col, uBr, jw * uSh.x); }
    if (uSh.y > .5) { vec2 mu = vec2(abs(q.x), q.y + .505 + abs(q.x) * .14); float md = max(abs(mu.y) - .040 * (1. - mu.x / .20), mu.x - .20); col = mix(col, uBr, AA(md)); }
  }
`;
const SW = { man: .085, lady: .072, boy: .062, girl: .060, gman: .085, glady: .080, heavy: .105 };
function paint(L, shape) {
  const F = RIG.face[shape], kid = shape === 'boy' || shape === 'girl', fem = sexG(L) === 'f' ? 1 : 0, sk = new THREE.Color(L.skin), dark = 1 - (sk.r + sk.g + sk.b) / 3, hc = new THREE.Color(L.hc), fx = L.fx;
  const irs = ['#7A4A22', '#5C3A22', '#8A6A2A', '#3F7F5C', '#3E6FA8', '#4B8F96'], ic = irs[L.skin > '#C' ? hsh(L) % 6 : hsh(L) % 3];
  const u = { uH: { value: new THREE.Vector4(...F) }, uH2: { value: new THREE.Vector4(kid ? 1 : 0, fem, (fx === 'cheeks' || fx === 'both' ? .85 : .55) + (kid ? .1 : 0), fx === 'freckles' || fx === 'both' ? 1 : 0) }, uH3: { value: new THREE.Vector4(RIG.joints[shape][RI.chest][1] - .02, kid ? .046 : .062, 1 + hsh(L) % 9, SW[shape]) }, uE: { value: new THREE.Vector4(0, .5, 0, 1) }, uG: { value: new THREE.Vector2() }, uI: { value: new THREE.Color(ic) },
    uB: { value: new THREE.Vector4(0, L.brows === 'none' ? 0 : L.brows === 'thick' ? .036 : fem ? .017 : .025, fem ? -.05 : -.12, 0) }, uBr: { value: hc.clone().multiplyScalar(.55) }, uLn: { value: new THREE.Color('#2E1712').lerp(hc.clone().multiplyScalar(.25), .3) }, uBl: { value: sk.clone().multiply(new THREE.Color(1., .50, .48)).lerp(new THREE.Color('#FF7C7C'), .30 * (1 - dark)) }, uSh: { value: new THREE.Vector2(L.beard === 'short' && !fem ? .28 : 0, L.beard === 'moustache' && !fem ? 1 : 0) } };
  const m = patch(new THREE.MeshStandardMaterial({ roughness: .78, metalness: 0, side: THREE.DoubleSide }), 'kw', u, {
    v: 'attribute vec4 aC, aC2; varying vec3 vC, vC2; varying vec2 vK;\n', vm: 'vC = aC.rgb * aC.rgb; vC2 = aC2.rgb * aC2.rgb; vK = vec2(aC.a, aC2.a) * 8.;',
    f: 'varying vec3 vC, vC2; varying vec2 vK; uniform vec4 uH, uH2, uH3, uE, uB; uniform vec3 uI, uBr, uLn, uBl; uniform vec2 uG, uSh; float glow = 0.;\nfloat seg(vec2 p, vec2 a, vec2 b) { p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)) - .15; }\nfloat digit(vec2 p, float n) { float d = 9.; vec2 A = vec2(-.42, .8), B = vec2(.42, .8), C = vec2(-.42, 0.), D = vec2(.42, 0.), E = vec2(-.42, -.8), F = vec2(.42, -.8); int i = int(n + .5);\n#define ON(m, a, b) if (((m >> i) & 1) == 1) d = min(d, seg(p, a, b));\nON(1005, A, B) ON(927, B, D) ON(1019, D, F) ON(877, E, F) ON(325, C, E) ON(881, A, C) ON(892, C, D)\nreturn d; }\nfloat star(vec2 p) { float a = atan(p.x, p.y), r = length(p); a = abs(mod(a, 1.2566) - .6283); return r * (1. + a * 1.35); }\n',
    color: `vec3 col = vC; if (vK.y > .5) { vec2 pp = vec2(atan(vO.x, vO.z - .01) * .15, vO.y); float pa = floor(vK.y + .5);
        if (pa < 1.5) col = mix(col, vC2, smoothstep(.46, .5, abs(fract(vO.y / .066) - .5) * 2.)); else if (pa < 2.5) { vec2 g = pp / .062; g.x += step(1., mod(g.y, 2.)) * .5; col = mix(vC2, col, smoothstep(.22, .25, length(fract(g) - .5))); }
        else if (pa < 3.5) { vec2 g = abs(fract(pp / .08) - .5); col = mix(col, vC2, (step(.25, g.x) + step(.25, g.y)) * .4); } else if (pa < 4.5) { vec2 g = pp / .085; g.x += step(1., mod(g.y, 2.)) * .5; col = mix(vC2, col, smoothstep(.25, .28, star(fract(g) - .5))); } else { vec2 nq = vec2(vO.x, vO.y - uH3.x) / uH3.y; float nd = vO.z > 0. ? digit(nq, uH3.z) : 1.; col = mix(col, vec3(.95), max(1. - smoothstep(.0, .06, nd), smoothstep(.004, .0, abs(vO.z + .002) - .011) * step(uH3.w, abs(vO.x)))); } }
      ${FACE} diffuseColor.rgb = col; if (!gl_FrontFacing) diffuseColor.rgb *= .62;`,
    rough: 'roughnessFactor = vK.x < 1.5 ? .85 : vK.x < 2.5 ? .7 : vK.x < 3.5 ? .32 : .25;', metal: 'metalnessFactor = step(3.5, vK.x);', direct: RAMP, seen: SOFTSH,
    end: `vec3 Vd = normalize(vViewPosition); float ndv = saturate(dot(normal, Vd)); vec3 upV = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
      if (vK.x > 1.5 && vK.x < 2.5) { float rg = dot(normal, normalize(Vd + upV * 1.15)); float an = atan(vO.x, vO.z) * 9.; float j = .012 * sin(an * 1.7) + .008 * sin(an * 4.3); float band = smoothstep(.945 + j, .965 + j, rg) * step(uH.w - uH.y * .2, vO.y); outgoingLight += (diffuseColor.rgb * 1.1 + .10) * band * .55; }
      outgoingLight += (diffuseColor.rgb * .75 + .05) * smoothstep(.62, .92, 1. - ndv) * .34 * (.35 + .65 * saturate(dot(normal, upV) * .5 + .5)); outgoingLight += vec3(glow) * .35;` });
  return { m, u };
}
const LINE = (() => { const w = { value: .0032 }; const m = patch(new THREE.MeshBasicMaterial({ side: THREE.BackSide }), 'kwline', { uW: w }, { v: 'attribute vec4 aC; varying vec3 vC; uniform float uW;\n', vm: 'vC = aC.rgb * aC.rgb;', f: 'varying vec3 vC;\n', color: 'diffuseColor.rgb = vC * vC * .30 + vec3(.012, .006, .008);', seen: s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '{ vec4 c0 = modelViewMatrix * vec4(transformed, 1.); vec3 n0 = normalize(objectNormal); transformed += n0 * uW * clamp(-c0.z * .22, .55, 2.6) * (abs(aC.a * 8. - 2.) < .5 ? .5 : 1.) * smoothstep(.012, .05, position.y); }\n#include <project_vertex>'); } }); return m; })();

/* ---------- the pieces of one look ---------- */
const soft = (h, k) => { const c = lin(h); return c.multiplyScalar(k || .92).addScalar(.012); };
const WHITE = new THREE.Color(.92, .90, .87), CREAM = new THREE.Color(.86, .79, .68), GOLD = new THREE.Color(.95, .68, .22), METAL = new THREE.Color(.72, .75, .80), PATN = { plain: 0, stripes: 1, dots: 2, checks: 3, stars: 4 };
const STRAW = new THREE.Color(.80, .62, .34), LEAF = new THREE.Color(.16, .42, .16);
function parts(L, opt) {
  const P = [], hij = L.hat === 'hijab' || L.hat === 'shayla', onep = ONEP.includes(L.top), fem = sexG(L) === 'f', J = (n, f) => P.push([n, f]), one = (x, k) => ({ c: x, k: k == null ? 1 : k }), gold = one(GOLD, 4), metal = one(METAL, 4);
  const c = soft(L.tc), pat = L.top === 'jersey' ? 6 : L.top === 'stripes' ? 1 : PATN[L.pat] || 0, dk = c.clone().multiplyScalar(.72), lt = c.clone().lerp(WHITE, .82), b = soft(L.bc), xc = soft(L.xc);
  J('body', () => one(soft(L.skin, 1), 0));
  const hc = lin(L.hc).multiplyScalar(1.05).addScalar(.022), H = { c: hc, k: 2 };
  if (!hij && L.hair !== 'bald') J('hair_' + L.hair, m => m === 'Tie' ? one(soft(L.hatc)) : H);
  if (L.beard === 'full' && !fem) J('beard_full', () => H);
  const trim = { dress: lt, blouse: lt, summer: lt, jersey: WHITE, stripes: WHITE, hoodie: dk }[L.top] || dk;
  const M = { Cloth: { c: L.top === 'suit' ? c.clone().multiplyScalar(.7) : c, c2: lt, k: 1, p: L.top === 'suit' ? 0 : pat }, White: one(WHITE), Trim: one(L.top === 'overalls' ? b.clone().multiplyScalar(.8) : trim), Gold: one(GOLD.clone().multiplyScalar(.85)), Denim: one(b), Tie: one(L.extra === 'tie' || L.extra === 'bowtie' ? xc : c.clone().multiplyScalar(.4)), Lapel: one(c.clone().multiplyScalar(.55)), Btn: metal, Metal: L.top === 'jacket' ? metal : gold, Pocket: one(c.clone().multiplyScalar(.86)), Cape: one(L.top === 'burnous' ? c.clone().multiplyScalar(.80) : c) };
  J('top_' + (TEES.includes(L.top) ? 'tee' : L.top), m => M[m]);
  if (!onep) J('bot_' + L.bottom, m => m === 'Turn' ? one(b.clone().lerp(WHITE, .45)) : one(b));
  const s1 = one(soft(L.shoes), 3); J('shoe_' + L.shoe, m => m === 'Sock' ? one(WHITE) : m === 'Sole' || m === 'Trim' ? one(CREAM) : m === 'Metal' ? gold : s1);
  if (L.hat !== 'none' && !opt.crown) { const h = soft(L.hatc), hd = h.clone().multiplyScalar(.74), HM = { Cloth: one(h), White: one(WHITE), Gold: one(GOLD), Straw: one(STRAW), Leaf: one(LEAF), Tie: one(new THREE.Color(.03, .03, .05)), Trim: one(L.hat === 'flowers' ? h.clone().lerp(WHITE, .55) : hd) }; J('hat_' + L.hat, m => HM[m]); }
  if (opt.crown) J('hat_crown', m => m === 'Gem' ? one(soft('#E63946'), 3) : gold);
  if (L.glasses !== 'none') { const g = one(lin({ round: '#C98A3A', square: '#2F3E66', sun: '#241C28', cat: '#B5179E' }[L.glasses]), 3); J('glasses_' + L.glasses, m => m === 'Lens' ? one(new THREE.Color(.035, .03, .05), 3) : g); }
  if (opt.apron) J('x_apron', m => one(m === 'Trim' ? soft(opt.apron).multiplyScalar(.8) : m === 'Pocket' ? soft(opt.apron).lerp(WHITE, .25) : soft(opt.apron)));
  if (L.extra !== 'none' && !(L.extra === 'earrings' && hij) && !(L.extra === 'tie' && L.top === 'suit')) { const X = { Cloth: L.extra === 'necklace' || L.extra === 'earrings' || L.extra === 'watch' ? one(xc, 3) : one(xc), Trim: one(xc.clone().multiplyScalar(.70)), Fringe: one(xc.clone().lerp(WHITE, .35)), White: one(WHITE), Metal: gold, Strap: one(new THREE.Color(.05, .07, .16)) }; J('x_' + L.extra, m => X[m]); }
  return P;
}

/* ---------- a person ---------- */
export const PPL = new Set();
const T1 = V(), T2 = V(), T3 = V(), T4 = V(), QA = Q(), QB = Q(), QC = Q(), E = new THREE.Euler(), DN = V(0, -1, 0), M1 = new THREE.Matrix4();
export class Person {
  constructor(o, look, opt) { this.o = o; this.L = look; this.opt = opt || {}; this.still = !!this.opt.still; this.seed = this.still ? 1.3 : (hsh(look) % 997) / 997 * 60 + Math.random() * 9; this.t = this.seed; this.ok = false; this.dead = false; this.st = 'idle'; PPL.add(this); if (DATA.ok) this.make(); else DATA.p.then(() => { if (DATA.ok) this.make(); }); }
  make() {
    if (this.dead || this.ok) return;
    try {
      const L = this.L, S = this.shape = shapeOf(L), hd = hides(L), F = RIG.face[S], J = RIG.joints[S], bones = RIG.bones.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; }); this.B = {}; this.J = {}; RIG.bones.forEach(([n, p], i) => { const j = J[i]; this.B[n] = bones[i]; this.J[n] = V(...j); if (p >= 0) { bones[p].add(bones[i]); const q = J[p]; bones[i].position.set(j[0] - q[0], j[1] - q[1], j[2] - q[2]); } else bones[i].position.set(...j); });
      const sk = this.sk = new THREE.Skeleton(bones, J.map(j => new THREE.Matrix4().makeTranslation(-j[0], -j[1], -j[2]))), root = this.root = new THREE.Group(); root.name = 'KW_Person'; root.scale.setScalar(K * (L.age === 'teen' ? .94 : 1)); root.add(bones[0]);
      const cut = CAPS[L.hat] && !this.opt.crown ? F[3] + F[1] * CAPS[L.hat] : 0, g = this.g = merged(JSON.stringify([L, this.opt.apron || '', !!this.opt.crown, S]), parts(L, this.opt).map(([n, f]) => [piece(n), f]), S, hd, cut, !ONEP.includes(L.top) && (L.bottom === 'skirt' || L.bottom === 'maxi') ? J[RI.spine][1] - .035 : 0, hd.has(5) ? .115 : 0), pt = paint(L, S), I4 = new THREE.Matrix4(); this.pu = pt.u; this.mat = pt.m;
      const me = new THREE.SkinnedMesh(g, pt.m), ln = new THREE.SkinnedMesh(g, LINE); for (const m of [me, ln]) { m.bind(sk, I4); m.userData.real = 1; root.add(m); } me.castShadow = LOOK3.shadow; me.receiveShadow = true; ln.visible = LOOK3.line; this.me = [me, ln];
      if (this.opt.badge && L.hat === 'cap') { const q = this.badge = new THREE.Mesh(new THREE.CircleGeometry(.052, 24), new THREE.MeshBasicMaterial({ map: this.opt.badge, transparent: true })); q.material.userData.keep = true; q.position.set(0, F[3] + F[1] * .60 - this.J.head.y, F[2] * .78 + .040 - this.J.head.z); q.rotation.x = -.62; this.B.head.add(q); }
      const s = root.scale.y; this.size = [F[3] * s, F[1] * s, RIG.h[S] * s]; this.rest(); this.o.add(root); this.ok = true; this.reset(); this.update(0, true);
    } catch (e) { console.warn('kawaii: person', e); this.fail = true; }
  }
  rest() { const J = this.J, d = (a, b) => J[b].clone().sub(J[a]); this.R = {}; for (const s of 'LR') { this.R[s] = { u: d('uarm' + s, 'farm' + s), f: d('farm' + s, 'hand' + s), t: d('thigh' + s, 'shin' + s), c: d('shin' + s, 'foot' + s) }; const r = this.R[s]; r.lu = r.u.length(); r.lf = r.f.length(); r.lt = r.t.length(); r.lc = r.c.length(); r.u.normalize(); r.f.normalize(); r.t.normalize(); r.c.normalize(); r.ax = d('ixA' + s, 'fgA' + s).normalize(); }
    this.ank = J.footL.y; this.hipH = J.thighL.y; this.hipD = J.hips.y - J.thighL.y; this.hw = Math.abs(J.thighL.x) * .92; this.hand = {}; this.W = {}; this.sp = { hair: { x: 0, z: 0, vx: 0, vz: 0 }, sk: { x: 0, z: 0, vx: 0, vz: 0 } }; this.ex = { blink: 0, smile: 0, open: 0, browUp: 0, browDown: 0 }; this.nb = 1; this.s = { a: [[0, 0, 0], [0, 0, 0]], sit: 0, jump: 0, look: [0, 0], cw: 0, carry: [0, 0], lean: 0, bank: 0, v: 0 }; this.look = [0, 0]; this.lookT = 0; }
  reset() { const m = this.root; this.o.updateWorldMatrix(true, true); this.pw = m.getWorldPosition(V()); this.yaw = this.wyaw(); this.gs = m.getWorldScale(T1).y; this.ph = 0; this.vel = V(); this.vs = 0; this.F = [0, 1].map(i => ({ p: this.restFoot(i, V()), a: V(), b: V(), t: 1, h: 0, pit: 0, yaw: this.yaw, ya: this.yaw })); this.acc = 0; this.yr = 0; }
  /* the game may turn somebody at once: the body follows with a limited, soft turn */
  turn(dt, first) { const w = this.o.getWorldDirection(T4), ty = Math.atan2(w.x, w.z), sitting = this.s.sit > .5; if (this.ty == null || first || this.hid) { this.ty = ty; this.tv = 0; } else { let d = ty - this.ty; d = Math.atan2(Math.sin(d), Math.cos(d)); const h = Math.min(dt, .033), mx = sitting ? 14 : 6.5; this.tv += (d * 90 - this.tv * 17) * h; this.tv = clamp(this.tv, -mx, mx); this.ty += this.tv * h; } let r = this.ty - ty; this.root.rotation.y = Math.atan2(Math.sin(r), Math.cos(r)); }
  wyaw() { this.root.getWorldDirection(T4); return Math.atan2(T4.x, T4.z); }
  restFoot(i, out) { const w = (i ? 1 : -1) * this.hw * this.gs; return out.set(this.pw.x + Math.cos(this.yaw) * w, 0, this.pw.z - Math.sin(this.yaw) * w); }
  dispose() { if (this.dead) return; this.dead = true; PPL.delete(this); if (!this.ok) return; this.sk.dispose(); this.mat.dispose(); freeGeo(this.g); if (this.badge) { this.badge.geometry.dispose(); this.badge.material.map.dispose(); this.badge.material.dispose(); } }
  update(dt, first) {
    if (!this.ok) return; const o = this.o, U = o.userData, B = this.B, s = this.s; let up = o, shown = o.visible; while (up.parent) { up = up.parent; if (!up.visible) shown = false; } if (!shown && !first) { this.hid = true; return; } o.updateWorldMatrix(true, false); this.turn(dt, first); this.root.updateWorldMatrix(true, false);
    const pw = this.root.getWorldPosition(T1.clone()), gs = this.gs = this.root.getWorldScale(T2).y, yaw = this.wyaw(); this.t += dt; const t = this.t;
    if (this.hid || pw.distanceTo(this.pw) > 1.2) { this.hid = false; this.reset(); }
    const D = Math.max(dt, 1e-3), mv = pw.clone().sub(this.pw); mv.y = 0; let dy = yaw - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const k8 = 1 - Math.exp(-D * 9);
    const v1 = mv.length() / D; this.vel.lerp(mv.multiplyScalar(1 / D), first ? 1 : k8); const vo = this.vs; this.vs = lerp(this.vs, v1, k8); this.acc = lerp(this.acc, (this.vs - vo) / D, k8 * .5); this.yr = lerp(this.yr, dy / D, k8 * .6); this.pw.copy(pw); this.yaw = yaw;
    const v = this.vs / gs, walk = sm(.12, .35, v), A = U.arms, H = U.head, Bd = U.body;
    /* what the game asks: sitting, raised arms, carrying, looking, jumping */
    const lr = U.legs.map(l => l.rotation.x), sitQ = lr[0] < -1 && lr[1] < -1 ? 1 : 0; s.sit = first ? sitQ : lerp(s.sit, sitQ, 1 - Math.exp(-D * 7)); const sit = s.sit; s.jump = lerp(s.jump, Math.max(0, Bd.position.y - .07) / gs, 1 - Math.exp(-D * 30));
    this.st = sit > .5 ? 'sit' : s.jump > .02 ? 'jump' : walk > .5 ? 'walk' : Math.abs(this.yr) > .6 ? 'turn' : 'idle';
    /* legs: the feet stay where they stand until they are lifted */
    const F = this.F, cy = Math.cos(yaw), sy = Math.sin(yaw), leg = (this.R.L.lt + this.R.L.lc) * gs, fr = v / Math.sqrt(9.8 * leg / gs), rn = this.rn = lerp(this.rn || 0, sm(.40, .62, fr), k8), stride = leg * (.46 + .92 * fr), duty = lerp(.62, .37, rn); let bob = 0, sway = 0;
    if (sit < .5 && walk > .3) { if (!this.wk) { this.wk = 1; const l = F.map(f => (f.p.x - pw.x) * sy + (f.p.z - pw.z) * cy); this.ph = l[0] <= l[1] ? duty : duty + .5; }
      this.ph = (this.ph + this.vs * D / (2 * stride)) % 1; const cyc = 2 * stride / Math.max(.05, this.vs);
      F.forEach((f, i) => { const p = (this.ph + i * .5) % 1; if (p < duty) { if (f.sw) { f.sw = false; f.p.y = 0; } const p0 = p / duty; f.pit = p0 < .16 ? -.30 * (1 - rn) * (1 - p0 / .16) : p0 > .62 ? sm(.62, 1, p0) * .95 : 0; this.restFoot(i, T3); if (f.p.distanceTo(T3) > leg * .95) f.p.copy(T3); }
        else { if (!f.sw) { f.sw = true; f.a.copy(f.p); f.ya = f.yaw; } const q = (p - duty) / (1 - duty), e = q * q * (3 - 2 * q); this.restFoot(i, f.b); const rem = (1 - q) * (1 - duty) * cyc; f.b.addScaledVector(this.vel, rem + duty * cyc * .5); f.p.lerpVectors(f.a, f.b, e); f.p.y = Math.sin(Math.PI * Math.pow(q, lerp(.8, .62, rn))) * lerp(.05, .17, rn) * leg * 1.25; f.pit = lerp(lerp(.95, 1.25, rn), -.30 * (1 - rn), sm(lerp(0, .12, rn), lerp(.75, .92, rn), q)); f.yaw = f.ya + Math.atan2(Math.sin(yaw - f.ya), Math.cos(yaw - f.ya)) * e; } });
      bob = lerp(-Math.cos(this.ph * Math.PI * 4 + .9) * .014, -Math.cos((this.ph - duty * .5) * Math.PI * 4) * .034 - .012, rn) * walk; sway = Math.sin(this.ph * Math.PI * 2 + .6) * .018 * walk * (1 - rn * .6);
    } else { this.wk = 0; F.forEach((f, i) => { const r = this.restFoot(i, T3), oth = F[1 - i]; if (f.sw) { f.sw = false; f.t = 0; f.a.copy(f.p); f.ya = f.yaw; f.h = f.p.y; } const dyw = Math.atan2(Math.sin(yaw - f.yaw), Math.cos(yaw - f.yaw));      // standing: small steps when the body has moved or turned away from the feet
        if (f.t >= 1 && (f.p.distanceTo(r) > .1 * gs || Math.abs(dyw) > .45) && oth.t >= 1) { f.t = 0; f.a.copy(f.p); f.ya = f.yaw; f.h = 0; }
        if (f.t < 1) { f.t = Math.min(1, f.t + D / .3); const e = sm(0, 1, f.t); f.p.lerpVectors(f.a, r, e); f.p.y = f.h * (1 - e) + Math.sin(Math.PI * f.t) * .035 * gs; f.yaw = f.ya + Math.atan2(Math.sin(yaw - f.ya), Math.cos(yaw - f.ya)) * e; } f.pit = lerp(f.pit, 0, k8); }); }
    /* the pelvis: shifts its weight, stays low enough for both legs to reach the floor */
    const idle = (1 - walk) * (1 - sit), wsh = Math.sin(t * .37 + this.seed) * .6 + Math.sin(t * .23 + 2) * .4, ws = Math.tanh(wsh * 2.4) * idle; const inv = M1.copy(this.root.matrixWorld).invert(), hx = (sway + ws * .026) , fl = F.map(f => { T3.copy(f.p).y += pw.y; return T3.applyMatrix4(inv).clone(); }); let hy = this.hipH + this.hipD - .012 + bob + s.jump - Math.abs(ws) * .004, hz = clamp(this.acc * .012, -.03, .03);
    const footL = this.J.toeL.z - this.J.footL.z + .03; const ank = F.map((f, i) => { const pt = f.pit, r = fl[i].clone(); r.y += this.ank + (pt > 0 ? Math.sin(pt) * footL : -Math.sin(pt) * .05); const fy = f.yaw - yaw, back = pt > 0 ? (1 - Math.cos(pt)) * footL : 0; r.x += Math.sin(fy) * back; r.z += Math.cos(fy) * back; if (s.jump > .001) r.y += s.jump; return r; });
    if (sit > .001) { U.legs[0].getWorldPosition(T3).applyMatrix4(inv); const sy2 = T3.y + .055; hy = lerp(hy, sy2 + this.hipD, sit); const floor = -this.pw.y / gs; ank.forEach((a, i) => { const k = hy - this.hipD; T4.set((i ? 1 : -1) * (this.hw + .02), Math.max(floor + this.ank, k - this.R.L.lc * .985), this.R.L.lt * .93 + (floor + this.ank > k - this.R.L.lc ? .06 : .02)); a.lerp(T4, sit); }); hz = lerp(hz, 0, sit); }
    else { let m = 9; ank.forEach((a, i) => { if (rn > .3 && F[i].sw) return; const dx = a.x - (hx + (i ? 1 : -1) * Math.abs(this.J.thighL.x)), dz = a.z - this.J.thighL.z - hz, l = (this.R.L.lt + this.R.L.lc) * .992; m = Math.min(m, a.y + Math.sqrt(Math.max(.01, l * l - dx * dx - dz * dz))); }); hy = Math.max(Math.min(hy, m + this.hipD), this.hipH * .885 + this.hipD); }
    s.hy = first ? hy : lerp(s.hy == null ? hy : s.hy, hy, 1 - Math.exp(-D * 22)); hy = Math.min(hy, s.hy);
    const br = Math.sin(t * 1.55 + this.seed), ts = Math.sin(this.ph * Math.PI * 2), drop = Math.sin(this.ph * Math.PI * 2 + .9) * .045 * walk, W = this.W; s.lean = lerp(s.lean, clamp(this.acc * .035, -.1, .12) + walk * .035 * v + rn * .11, k8); s.bank = lerp(s.bank, clamp(-this.yr * v * .06, -.17, .17), k8);
    const gr = this.L.age === 'grand' ? .09 : 0, setW = (n, x, y, z) => { W[n] = (W[n] || Q()).setFromEuler(E.set(x, y, z, 'YXZ')); };
    B.hips.position.set(hx, hy, this.J.hips.z + hz - gr * .1); setW('hips', s.lean * .4 - sit * .06, ts * .09 * walk, drop + ws * -.05 + s.bank * .4);
    const by = Bd.rotation.y || 0, bz = Bd.rotation.z || 0, bx = (Bd.rotation.x || 0) * (gr ? 0 : 1);
    setW('spine', s.lean * .7 + gr * .8 + sit * .02 + bx * .4, by * .5 - ts * .02 * walk, -drop * .3 + ws * .025 + s.bank * .8 + bz * .5); setW('chest', s.lean + gr * 1.5 + br * .012 + bx, by - ts * .085 * walk, -drop * .35 + ws * .035 + s.bank + bz);
    /* head: follows what the game says, else looks around a little; the eyes get there first */
    if (!this.still && t > this.lookT) { const calm = Math.random() < .45; this.look = calm ? [0, 0] : [(Math.random() - .5) * .8, (Math.random() - .55) * .22]; this.lookT = t + 1.4 + Math.random() * 3.4; this.eyeK = 1; } if (this.at) { T3.copy(this.at).applyMatrix4(inv).sub(T4.copy(this.J.eyeL).setX(0)); this.look = [clamp(Math.atan2(T3.x, T3.z), -1.1, 1.1), clamp(-Math.atan2(T3.y, Math.hypot(T3.x, T3.z)), -.4, .5)]; }
    const gx = H.rotation.x, gy = H.rotation.y, own = 1 - sm(.02, .12, Math.abs(gx) + Math.abs(gy)), lx = (this.at ? 1 : own * (1 - walk * .6)), ty = clamp(gy + this.look[0] * lx, -1.2, 1.2), tx = clamp(gx + this.look[1] * lx, -.6, .7), kh = 1 - Math.exp(-D * 4.5); s.look[0] = lerp(s.look[0], ty, kh); s.look[1] = lerp(s.look[1], tx, kh); const hz2 = (H.rotation.z || 0) - ws * .03 - s.bank * .6;
    setW('neck', s.look[1] * .4 + gr * 1.1 + s.lean * .3, by + s.look[0] * .42, hz2 * .4); setW('head', s.look[1] + gr * .25 + Math.sin(t * .9) * .008, by + s.look[0], hz2); const ey = clamp(ty - s.look[0], -.45, .45) + Math.sin(Math.floor(t * 2.7) * 12.9) * .035, ex = clamp(tx - s.look[1], -.3, .3) + Math.sin(Math.floor(t * 2.1) * 7.7) * .02;
    const loc = (n, p) => B[n].quaternion.copy(QA.copy(W[p]).invert()).multiply(W[n]); B.hips.quaternion.copy(W.hips); loc('spine', 'hips'); loc('chest', 'spine'); loc('neck', 'chest'); loc('head', 'neck'); [B.eyeL, B.eyeR].forEach(b => b.quaternion.setFromEuler(E.set(ex, ey, 0))); B.jaw.quaternion.setFromEuler(E.set(0, 0, 0)); const bs = 1 + br * .006; B.chest.scale.set(bs, 1, 1 + br * .011);
    /* arms */
    for (let i = 0; i < 2; i++) { const S = i ? 'L' : 'R', sg = i ? 1 : -1, a = A[i], r = this.R[S], q = s.a[i]; let rx = a.rotation.x, rz = a.rotation.z * sg; const load = a.children.some(c => c.visible), wk = Math.max(sm(.42, .75, Math.abs(rz)), sm(walk > .3 && !load ? .55 : .3, .85, Math.abs(rx))) * (load && rz < .5 && rx > -1 ? 0 : 1), kk = 1 - Math.exp(-D * 11);
      q[0] = lerp(q[0], rx * wk, kk); q[1] = lerp(q[1], rz * wk, kk); q[2] = lerp(q[2], wk, kk); s.carry[i] = lerp(s.carry[i], load ? 1 : 0, kk); const cr = s.carry[i], w1 = q[2], ph = (this.ph + (i ? 0 : .5)) * Math.PI * 2, amp = lerp(Math.min(.5, .34 * v + .12), .78, rn) * walk * (1 - cr * .75), sw = -Math.sin(ph + .35) * amp;
      /* own movement */ const uX = sw + .05 - sit * .42 + br * .008 - cr * .12, uZ = .25 + rn * .12 + (this.shape === 'heavy' ? .1 : 0) + ws * sg * .02, fX = uX - .18 - Math.max(0, -sw) * .7 - walk * .16 - cr * .85 - sit * .95 - rn * 1.05 * (1 - cr), fZ = uZ - .07 - sit * .22;
      const hi = sm(1.1, 2.2, q[1]), up1 = lerp(uZ, q[1] * lerp(.95, .66, hi), w1), ux = lerp(uX, q[0] * .72 - hi * .12, w1), ff = lerp(fX, q[0] * 1.08 - .3 - hi * .15, w1), fz = lerp(fZ, q[1] * lerp(.9, 1.12, hi), w1);
      T3.copy(DN).applyEuler(E.set(ux, 0, sg * up1, 'XYZ')); T4.copy(DN).applyEuler(E.set(ff, 0, sg * fz, 'XYZ')); QC.setFromEuler(E.set(0, by - ts * .06 * walk, bz)); T3.applyQuaternion(QC); T4.applyQuaternion(QC);
      const wc = W['clav' + S] = W['clav' + S] || Q(), wu = W['uarm' + S] = W['uarm' + S] || Q(), wf = W['farm' + S] = W['farm' + S] || Q(); wc.copy(W.chest).multiply(QA.setFromEuler(E.set(0, 0, sg * (sm(.8, 2.4, up1) * .42 + .02 + br * .008)))); loc('clav' + S, 'chest'); wu.setFromUnitVectors(r.u, T3); wf.setFromUnitVectors(r.f, T4); loc('uarm' + S, 'clav' + S); loc('farm' + S, 'uarm' + S);
      const up = this.L.pose === 'thumbs' && i === 1 && w1 > .5, curl = up ? 1.75 : .3 + cr * 1.05 + w1 * -.08 + Math.sin(t * .6 + i) * .04; B['hand' + S].quaternion.setFromEuler(E.set(w1 * hi * Math.sin(t * 9) * .12 - cr * .1, 0, sg * .04)); ['ixA', 'ixB', 'fgA', 'fgB'].forEach((n, j) => B[n + S].quaternion.setFromAxisAngle(r.ax, sg * curl * (j % 2 ? 1.25 : .9) * (j > 1 ? 1.15 : 1))); B['thA' + S].quaternion.setFromAxisAngle(r.ax, sg * (up ? -.5 : curl * .25)); }
    /* legs: two bones that end at the ankle */
    F.forEach((f, i) => { const S = i ? 'L' : 'R', r = this.R[S], h = T1.copy(this.J['thigh' + S]).sub(this.J.hips).applyQuaternion(W.hips).add(B.hips.position), a = ank[i], d = T2.copy(a).sub(h); let l = d.length(); const mx = (r.lt + r.lc) * .9985; if (l > mx) { d.multiplyScalar(mx / l); l = mx; } const n = d.clone().normalize(), ca = clamp((r.lt * r.lt + l * l - r.lc * r.lc) / (2 * r.lt * l), -1, 1), fy = f.yaw - yaw, kd = T3.set(Math.sin(fy) * .6 + (i ? 1 : -1) * (.1 + sit * .06), 0, Math.cos(fy)); kd.addScaledVector(n, -kd.dot(n)).normalize(); const kn = T4.copy(n).multiplyScalar(ca).addScaledVector(kd, Math.sqrt(1 - ca * ca)), wt = W['thigh' + S] = W['thigh' + S] || Q(), wc = W['shin' + S] = W['shin' + S] || Q(), wf = W['foot' + S] = W['foot' + S] || Q();
      const sd = d.clone().addScaledVector(kn, -r.lt).normalize(); wt.setFromUnitVectors(r.t, kn); wc.setFromUnitVectors(r.c, sd); f.kx = Math.atan2(kn.z, -kn.y); loc('thigh' + S, 'hips'); loc('shin' + S, 'thigh' + S); wf.setFromEuler(E.set(f.pit * (1 - sit), fy + (i ? .1 : -.1) * (1 - walk), 0, 'YXZ')); loc('foot' + S, 'shin' + S); B['toe' + S].quaternion.setFromEuler(E.set(f.pit > .15 ? -(f.pit - .15) * .85 : 0, 0, 0)); });
    /* cloth and hair: little springs pushed by the way the body speeds up and turns, and by the legs */
    const spr = (q, tx2, tz2, kf, c) => { const h = Math.min(D, .033); q.vx += ((tx2 - q.x) * kf - q.vx * c) * h; q.vz += ((tz2 - q.z) * kf - q.vz * c) * h; q.x = clamp(q.x + q.vx * h, -.9, .9); q.z = clamp(q.z + q.vz * h, -.7, .7); }, fa = this.acc / gs; spr(this.sp.hair, clamp(v * .1 + fa * .05, -.35, .4) - s.look[1] * .75, clamp(this.yr * .06, -.35, .35) - hz2, 70, 7); spr(this.sp.sk, clamp(v * .07 + fa * .03, -.2, .25), clamp(this.yr * .03, -.2, .2) + sway * 2, 45, 5);
    const hr = this.sp.hair, k0 = this.sp.sk; B.hairA.quaternion.setFromEuler(E.set(hr.x * .6, 0, hr.z * .6)); B.hairB.quaternion.setFromEuler(E.set(hr.x * .7, 0, hr.z * .8));
    const kf = -Math.max(F[0].kx, F[1].kx), kb = -Math.min(F[0].kx, F[1].kx), wh = QB.copy(W.hips).invert(), sb = (n, x, z, x2, z2) => { B[n].quaternion.copy(wh).multiply(QA.setFromEuler(E.set(x, 0, z))); B[n + '2'].quaternion.setFromEuler(E.set(x2, 0, z2)); }, sit2 = sit * 1.42; sb('skF', Math.min(kf * .92, .04 + k0.x * .4), k0.z, lerp(k0.x * .5 + Math.max(0, -kf) * .5, sit2, sit), k0.z * .5); sb('skB', lerp(Math.max(kb * .8, 0) + k0.x, kb * .85, sit), k0.z, lerp(k0.x * .7, sit2 * .9, sit), k0.z * .5);
    for (const [n, i, g2] of [['skL', 1, 1], ['skR', 0, -1]]) sb(n, -F[i].kx * lerp(.75, .95, sit) + k0.x * .4, k0.z + g2 * .03, lerp(k0.x * .5 + Math.max(0, F[i].kx) * .3, sit2, sit), k0.z * .5);
    /* face */
    const X = this.ex, L = this.L; if (!this.still) this.nb -= D; if (this.nb < -.17) this.nb = 1.8 + Math.random() * 4; const bl = this.nb < 0 ? Math.sin(clamp(-this.nb / .17, 0, 1) * Math.PI) : 0, joy = Math.max(s.a[1][2] * sm(1, 2, s.a[1][1]), s.jump > .02 ? 1 : 0), slow = .5 + .5 * Math.sin(t * .21 + this.seed);
    X.blink = Math.max(bl, U.eyes && U.eyes.scale.y < .5 && this.nb > .2 && L.eyes !== 'wink' ? 0 : 0, L.eyes === 'sleepy' ? .32 : L.eyes === 'happy' ? .14 : 0); X.smile = lerp(X.smile, { smile: .85, grin: 1.15, open: .7, tongue: .7, calm: .35 }[L.mouth] * (.75 + slow * .3) + joy * .4 + (L.eyes === 'happy' ? .15 : 0), k8 * .4); X.open = lerp(X.open, { open: .3, grin: .16, tongue: .22 }[L.mouth] * (.5 + slow * .5) || 0 + joy * .25, k8 * .4); X.browUp = lerp(X.browUp, (L.brows === 'raised' ? .5 : L.eyes === 'big' ? .3 : .06) + Math.max(0, Math.sin(t * .7 + this.seed)) * .12 + joy * .3, k8 * .4); X.browDown = 0;
    const pu = this.pu; pu.uE.value.set(X.blink, X.smile, X.open, joy > .5 || L.eyes === 'happy' ? 1 : .35); pu.uG.value.set(ey * .11, -ex * .12); pu.uB.value.x = X.browUp; pu.uB.value.w = X.browDown;
    B.hips.updateMatrixWorld(true); this.sockets(M1.copy(this.root.matrixWorld).invert());
  }
  /* things the game puts in a hand or on the head sit on the drawn hand and head, and turn with the head */
  sockets(inv) { const U = this.o.userData;
    for (let i = 0; i < 2; i++) { const a = U.arms[i]; if (!a.children.length) continue; const h = this.B['fgA' + (i ? 'L' : 'R')].getWorldPosition(T1); a.updateWorldMatrix(true, false); a.worldToLocal(h); for (const c of a.children) { if (!c.userData.o0) c.userData.o0 = c.position.clone().sub(T2.set(0, -.45, .01)); c.position.copy(h).addScaledVector(c.userData.o0, .35); } }
    const H = U.head, f = RIG.face[this.shape], p = T1.set(0, f[3] - this.J.head.y, 0).applyQuaternion(this.W.head).add(this.B.head.getWorldPosition(T2).applyMatrix4(inv)); this.root.localToWorld(p); H.parent.worldToLocal(p); H.position.copy(p);
    if (H.children.length) { H.updateWorldMatrix(true, false); const q = this.root.getWorldQuaternion(QA).multiply(this.W.head).premultiply(H.getWorldQuaternion(QB).invert()), k = f[1] * this.root.getWorldScale(T3).y / (.35 * H.getWorldScale(T4).y); for (const c of H.children) { if (!c.userData.h0) c.userData.h0 = [c.position.clone(), c.quaternion.clone(), c.scale.clone()]; const h = c.userData.h0; c.position.copy(h[0]).multiplyScalar(k).applyQuaternion(q); c.quaternion.copy(q).multiply(h[1]); c.scale.copy(h[2]).multiplyScalar(k); } } }
  /* far away the thin line is not drawn */
  lod(d) { const far = d > 16 || !LOOK3.line; if (this.lf === far) return; this.lf = far; this.me[1].visible = !far; }
}
export function people(dt, cam) { const c = cam && cam.getWorldPosition(T3).clone(); for (const p of PPL) { if (p.dead || !p.ok) continue; let r = p.o; while (r.parent) r = r.parent; if (!r.isScene) { if (!p.keep) { p.gone = (p.gone || 0) + dt; if (p.gone > 5) p.dispose(); } continue; } p.gone = 0; if (c) p.lod(p.pw.distanceTo(c)); p.update(dt); } }
